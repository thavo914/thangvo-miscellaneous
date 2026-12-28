// Request-scoped text client shared by Node and Workers. No credentials/state in the browser.
const groqModel = 'openai/gpt-oss-20b';
const cleanKey = value => typeof value === 'string' ? value.trim() : '';

export function textProviderStatus(env = {}) {
  const free = cleanKey(env.GEMINI_FREE_API_KEY);
  const legacy = cleanKey(env.GEMINI_API_KEY);
  const groq = cleanKey(env.GROQ_API_KEY);
  return {
    available: Boolean(free || legacy || groq),
    providers: [
      ...(free || legacy ? [{ id: 'gemini', name: free ? 'Gemini Free project' : 'Gemini (project tier)' }] : []),
      ...(groq ? [{ id: 'groq', name: 'Groq', model: groqModel }] : [])
    ],
    notice: 'Gemini → Groq khi hết quota hoặc tạm lỗi. Nội dung có thể được gửi sang Groq. ' +
      'Free Tier do tài khoản/project quyết định; tên khóa không bảo đảm miễn phí.',
    liveAvailable: Boolean(legacy)
  };
}

function providerError(status, provider, retryAfterMs = 0) {
  const error = new Error(`${provider}: HTTP ${status}`);
  return Object.assign(error, { status, provider, retryAfterMs, aiProviderError: true });
}

export function aiFailure(error) {
  const limited = error?.status === 429 || error?.status === 402;
  const status = limited ? 429 : 503;
  const retryAfter = Math.ceil((error?.retryAfterMs || 0) / 1000);
  return Response.json({
    success: false,
    error: limited
      ? 'AI đã hết quota/credit sau các lần thử có giới hạn. Các kết quả đã lưu vẫn được giữ; hãy thử lại sau.'
      : 'AI tạm không khả dụng. Kiểm tra cấu hình API hoặc thử lại sau; dữ liệu đã lưu không thay đổi.',
    ...(retryAfter ? { retryAfter } : {})
  }, { status, headers: { 'Cache-Control': 'no-store', ...(retryAfter ? { 'Retry-After': String(retryAfter) } : {}) } });
}

function retryDelay(response, payload, now) {
  const header = response.headers.get('Retry-After');
  const headerMs = header === null ? 0 : Number.isFinite(Number(header))
    ? Math.max(0, Number(header) * 1000) : Math.max(0, Date.parse(header) - now) || 0;
  const details = payload?.error?.details || [];
  const detailMs = details.reduce((max, detail) => {
    const delay = detail?.retryDelay;
    const ms = typeof delay === 'string' && /^\d+(?:\.\d+)?s$/.test(delay)
      ? parseFloat(delay) * 1000
      : typeof delay === 'object' ? Number(delay?.seconds || 0) * 1000 + Number(delay?.nanos || 0) / 1e6 : 0;
    return Math.max(max, Number.isFinite(ms) ? ms : 0);
  }, 0);
  return Math.max(headerMs, detailMs);
}

function dailyLimit(payload) {
  const details = payload?.error?.details || [];
  return details.some(detail => (detail?.violations || []).some(v =>
    /per.?day|daily/i.test(`${v.quotaId || ''} ${v.quotaMetric || ''}`) || String(v.quotaValue) === '0')) ||
    /per.?day|daily|requests per day|limit:\s*0\b/i.test(payload?.error?.message || '');
}

function pause(ms, signal) {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, ms);
    signal?.addEventListener('abort', abort, { once: true });
  });
}

// Groq strict schemas require closed objects; vocabulary's root array is wrapped for transport.
function strictSchema(schema) {
  if (!schema || typeof schema !== 'object') return schema;
  const copy = { ...schema };
  if (copy.properties) {
    copy.properties = Object.fromEntries(Object.entries(copy.properties).map(([key, value]) => [key, strictSchema(value)]));
    copy.additionalProperties = false;
    copy.required = Object.keys(copy.properties);
  }
  if (copy.items) copy.items = strictSchema(copy.items);
  return copy;
}

async function readJson(response) {
  // Bound even unexpected upstream error pages, not just model output tokens.
  if (!response.body) return {};
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '', bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 2 * 1024 * 1024) throw new Error('AI response too large');
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    try { return JSON.parse(text); } catch { return {}; }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function createTextAI(env = {}, { signal, fetcher = fetch, sleep = pause, now = Date.now, random = Math.random } = {}) {
  const geminiKey = cleanKey(env.GEMINI_FREE_API_KEY) || cleanKey(env.GEMINI_API_KEY);
  const groqKey = cleanKey(env.GROQ_API_KEY);
  if (!geminiKey && !groqKey) return null;
  // Never fall back from the explicitly configured Free project to the legacy paid key.
  const providers = [
    ...(geminiKey ? [{ id: 'gemini', key: geminiKey }] : []),
    ...(groqKey ? [{ id: 'groq', key: groqKey }] : [])
  ];
  const blocked = new Map();
  const started = now();
  let calls = 0;

  async function generateContent({ model, contents, config = {} }) {
    signal?.throwIfAborted();
    const input = typeof contents === 'string' ? [{ role: 'user', parts: [{ text: contents }] }] : contents;
    if (!Array.isArray(input) || input.some(m => !Array.isArray(m.parts) || m.parts.some(p => typeof p.text !== 'string'))) {
      throw new Error('Text providers accept text only.');
    }
    let last;
    for (const provider of providers) {
      if (blocked.has(provider.id)) { last = blocked.get(provider.id); continue; }
      const id = provider.id === 'groq' ? groqModel : model;
      for (let attempt = 0; attempt < (provider.id === 'gemini' ? 3 : 2); attempt++) {
        signal?.throwIfAborted();
        const remaining = 90000 - (now() - started);
        if (remaining <= 0 || calls >= 8) throw last || providerError(503, provider.id);
        calls++;
        const timeout = AbortSignal.timeout(Math.max(1, Math.min(config.httpOptions?.timeout || 30000, 30000, remaining)));
        const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
        const wrapped = config.responseJsonSchema?.type === 'array';
        const jsonSchema = wrapped ? {
          type: 'object', properties: { items: config.responseJsonSchema }, required: ['items']
        } : config.responseJsonSchema;
        const body = provider.id === 'gemini' ? {
          contents: input,
          ...(config.systemInstruction ? { systemInstruction: { parts: [{ text: config.systemInstruction }] } } : {}),
          generationConfig: {
            ...(config.temperature !== undefined ? { temperature: config.temperature } : {}),
            ...(config.responseMimeType ? { responseMimeType: config.responseMimeType } : {}),
            ...(config.responseJsonSchema ? { responseJsonSchema: config.responseJsonSchema } : {}),
            maxOutputTokens: 8192
          }
        } : {
          model: id,
          messages: [
            ...(config.systemInstruction ? [{ role: 'system', content: config.systemInstruction }] : []),
            ...input.map(m => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts.map(p => p.text).join('\n') }))
          ],
          reasoning_effort: 'low',
          include_reasoning: false,
          max_completion_tokens: 4096,
          ...(config.temperature !== undefined ? { temperature: config.temperature } : {}),
          ...(jsonSchema ? { response_format: {
            type: 'json_schema', json_schema: { name: 'study_result', strict: true, schema: strictSchema(jsonSchema) }
          } } : {})
        };
        try {
          const response = await fetcher(provider.id === 'gemini'
            ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(id)}:generateContent`
            : 'https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST', signal: requestSignal,
            headers: { 'Content-Type': 'application/json', ...(provider.id === 'gemini'
              ? { 'x-goog-api-key': provider.key } : { Authorization: `Bearer ${provider.key}` }) },
            body: JSON.stringify(body)
          });
          const payload = await readJson(response);
          if (!response.ok) {
            const delay = retryDelay(response, payload, now());
            last = providerError(response.status, provider.id, delay);
            const retryable = response.status === 429 || [500, 502, 503, 504].includes(response.status);
            const wait = Math.max(delay, 1000 * 2 ** attempt + Math.floor(random() * 250));
            const attemptsLeft = attempt < (provider.id === 'gemini' ? 2 : 1);
            if (retryable && attemptsLeft && !dailyLimit(payload) &&
                wait <= 10000 && now() - started + wait + 1000 < 90000) {
              await sleep(wait, signal);
              continue;
            }
            // A bad request/model is not a quota failure. Let the caller try its other model.
            if (response.status === 400 || response.status === 404) throw last;
            blocked.set(provider.id, last);
            break;
          }
          const candidate = payload.candidates?.[0];
          const choice = payload.choices?.[0];
          if ((provider.id === 'gemini' && payload.promptFeedback?.blockReason) ||
              ['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'RECITATION'].includes(candidate?.finishReason) ||
              choice?.message?.refusal || choice?.finish_reason === 'content_filter') {
            // Do not route content refusals around another provider.
            throw providerError(400, provider.id);
          }
          if (candidate?.finishReason === 'MAX_TOKENS' || choice?.finish_reason === 'length') {
            throw providerError(502, provider.id);
          }
          let text = provider.id === 'gemini'
            ? candidate?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('')
            : choice?.message?.content;
          if (typeof text !== 'string' || !text.trim()) throw providerError(502, provider.id);
          if (provider.id === 'groq' && wrapped) {
            try { text = JSON.stringify(JSON.parse(text).items); }
            catch { throw providerError(502, provider.id); }
          }
          return { text, model: id, provider: provider.id, attempts: calls,
            fallback: provider.id !== providers[0].id };
        } catch (error) {
          signal?.throwIfAborted();
          if (error.aiProviderError) throw error;
          // Network/timeouts are not quota errors; move on without a retry storm.
          last = providerError(503, provider.id);
          blocked.set(provider.id, last);
          break;
        }
      }
    }
    throw last || providerError(503, 'AI');
  }
  return {
    managedFallback: true,
    models: {
      generateContent,
      // Buffer before emitting SSE so fallback cannot duplicate a partial assistant answer.
      async generateContentStream(options) {
        const result = await generateContent(options);
        return Object.assign((async function* () { yield result; })(), {
          model: result.model, provider: result.provider, attempts: result.attempts, fallback: result.fallback
        });
      }
    }
  };
}
