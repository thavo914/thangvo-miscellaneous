// Request-scoped text client shared by Node and Workers. No credentials/state in the browser.
const groqModel = 'openai/gpt-oss-20b';
const cleanKey = value => typeof value === 'string' ? value.trim() : '';
export const textModels = [
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash-Lite', role: 'Quick feedback' },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', role: 'Detailed review' }
];
export const resolveTextModel = (value, fallback = textModels[0].id) =>
  textModels.some(model => model.id === value) ? value : fallback;

// Grading is a separate cost boundary: never pass the paid key to this client.
export function createGradingAI(env = {}, options) {
  return createTextAI({
    GEMINI_FREE_API_KEY: env.GEMINI_FREE_API_KEY,
    GROQ_API_KEY: env.GROQ_API_KEY
  }, options);
}

export function textProviderStatus(env = {}) {
  const free = cleanKey(env.GEMINI_FREE_API_KEY);
  const legacy = cleanKey(env.GEMINI_API_KEY);
  const groq = cleanKey(env.GROQ_API_KEY);
  return {
    available: Boolean(free || legacy || groq),
    providers: [
      ...(legacy ? [{ id: 'gemini-paid', name: 'Gemini Pay (project tier)', provider: 'gemini', credential: 'paid' }] : []),
      ...(free ? [{ id: 'gemini-free', name: 'Gemini Free project', provider: 'gemini', credential: 'free' }] : []),
      ...(groq ? [{ id: 'groq', name: 'Groq', model: groqModel }] : [])
    ],
    notice: 'Gemini Pay → Gemini Free → Groq khi hết quota hoặc lỗi tài khoản/dịch vụ. Nội dung có thể được gửi sang Groq. ' +
      'Free Tier do tài khoản/project quyết định; tên khóa không bảo đảm miễn phí.',
    liveAvailable: Boolean(legacy)
  };
}

const errorHints = {
  API_KEY_INVALID: 'API key không hợp lệ; kiểm tra đúng key của nhà cung cấp',
  API_KEY_EXPIRED: 'API key đã hết hạn',
  API_KEY_SERVICE_BLOCKED: 'key bị giới hạn quyền gọi API',
  API_KEY_HTTP_REFERRER_BLOCKED: 'giới hạn referrer của key không phù hợp với backend',
  API_KEY_IP_ADDRESS_BLOCKED: 'địa chỉ IP backend không được key cho phép',
  SERVICE_DISABLED: 'API chưa được bật cho project',
  ACCESS_NOT_CONFIGURED: 'API chưa được bật cho project',
  CONSUMER_INVALID: 'project API không hợp lệ',
  CONSUMER_SUSPENDED: 'project API đang bị đình chỉ',
  BILLING_DISABLED: 'project chưa đáp ứng điều kiện billing/Free Tier',
  FAILED_PRECONDITION: 'project chưa đáp ứng điều kiện sử dụng; kiểm tra Account inactive/xác minh',
  AUTHENTICATION: 'xác thực thất bại; kiểm tra key đúng nhà cung cấp',
  PERMISSION_DENIED: 'key/project không có quyền sử dụng',
  PAYMENT_REQUIRED: 'hết credit',
  MODEL_NOT_FOUND: 'model không tồn tại hoặc project không được truy cập',
  BAD_REQUEST: 'tham số gọi API không được nhà cung cấp chấp nhận',
  QUOTA_EXCEEDED: 'đã chạm hạn mức',
  TEMPORARY_ERROR: 'dịch vụ đang lỗi tạm thời',
  NETWORK_ERROR: 'không kết nối được nhà cung cấp',
  OUTPUT_TRUNCATED: 'kết quả vượt giới hạn độ dài; thử phần ngắn hơn',
  INVALID_RESPONSE: 'nhà cung cấp trả kết quả không hợp lệ',
  CONTENT_BLOCKED: 'nhà cung cấp từ chối nội dung; không chuyển dự phòng'
};
const codeForStatus = status => ({
  400: 'BAD_REQUEST', 401: 'AUTHENTICATION', 402: 'PAYMENT_REQUIRED', 403: 'PERMISSION_DENIED',
  404: 'MODEL_NOT_FOUND', 429: 'QUOTA_EXCEEDED'
})[status] || 'TEMPORARY_ERROR';
// Only allow known machine codes out of upstream responses. Never forward raw messages,
// which can echo prompts, key values, headers or internal project identifiers.
function upstreamCode(payload, status) {
  const error = payload?.error;
  const candidates = [
    ...(Array.isArray(error?.details) ? error.details.map(detail => detail?.reason) : []),
    error?.status, error?.code
  ];
  for (const value of candidates) {
    const code = typeof value === 'string' ? value.toUpperCase() : '';
    if (Object.hasOwn(errorHints, code)) return code;
    if (['SAFETY', 'RECITATION', 'PROHIBITED_CONTENT', 'CONTENT_FILTER', 'CONTENT_POLICY_VIOLATION'].includes(code)) {
      return 'CONTENT_BLOCKED';
    }
  }
  return codeForStatus(status);
}

function providerError(status, provider, retryAfterMs = 0, code = codeForStatus(status)) {
  const error = new Error(`${provider}: HTTP ${status}`);
  return Object.assign(error, { status, provider, code, retryAfterMs, aiProviderError: true });
}

export function aiFailure(error) {
  const limited = error?.status === 429 || error?.status === 402;
  const status = error?.code === 'CONTENT_BLOCKED' ? 422 : limited ? 429 : 503;
  const retryAfter = Math.ceil((error?.retryAfterMs || 0) / 1000);
  const diagnostics = [...new Map((error?.diagnostics || [error]).filter(item =>
    ['gemini', 'groq'].includes(item?.provider) && Number.isInteger(item.status) &&
    Object.hasOwn(errorHints, item.code)).map(({ provider, status, code, credential }) => {
    const tier = ['paid', 'free'].includes(credential) ? credential : undefined;
    return [`${provider}:${tier}:${status}:${code}`, { provider, status, code, ...(tier ? { credential: tier } : {}) }];
  })).values()];
  const details = diagnostics.map(item =>
    `${item.provider === 'groq' ? 'Groq' : `Gemini${item.credential === 'paid' ? ' Pay' : item.credential === 'free' ? ' Free' : ''}`}: HTTP ${item.status} · ${item.code} (${errorHints[item.code]})`).join(' | ');
  const message = status === 422 ? 'AI đã từ chối nội dung.' : limited
    ? 'AI đã hết quota/credit sau các lần thử có giới hạn.'
    : 'AI chưa xử lý được yêu cầu.';
  return Response.json({
    success: false,
    error: `${message}${details ? ` ${details}.` : ''} Dữ liệu đã lưu không thay đổi.`,
    diagnostics,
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

export function createTextAI(env = {}, {
  signal, fetcher = fetch, sleep = pause, now = Date.now, random = Math.random,
  logger = entry => console.warn(JSON.stringify(entry))
} = {}) {
  const paidKey = cleanKey(env.GEMINI_API_KEY);
  const freeKey = cleanKey(env.GEMINI_FREE_API_KEY);
  const groqKey = cleanKey(env.GROQ_API_KEY);
  if (!paidKey && !freeKey && !groqKey) return null;
  // Explicit user preference: paid project first, then the independent Free project.
  // Do not burn retries twice when both settings accidentally contain the same key.
  const providers = [
    ...(paidKey ? [{ id: 'gemini', credential: 'paid', key: paidKey }] : []),
    ...(freeKey && freeKey !== paidKey ? [{ id: 'gemini', credential: 'free', key: freeKey }] : []),
    ...(groqKey ? [{ id: 'groq', key: groqKey }] : [])
  ];
  const blocked = new Map();
  const diagnostics = [];
  function note(error) {
    const entry = { provider: error.provider, status: error.status, code: error.code,
      ...(error.credential ? { credential: error.credential } : {}) };
    diagnostics.push(entry);
    error.diagnostics = diagnostics;
    logger({ event: 'ai_provider_failure', ...entry });
    return error;
  }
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
      const route = `${provider.id}:${provider.credential || ''}`;
      const failure = (status, delay = 0, code = codeForStatus(status)) =>
        note(Object.assign(providerError(status, provider.id, delay, code), { credential: provider.credential }));
      if (blocked.has(route)) { last = blocked.get(route); continue; }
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
        const outputLimit = Number.isInteger(config.maxOutputTokens)
          ? Math.max(128, Math.min(config.maxOutputTokens, 8192)) : 8192;
        const body = provider.id === 'gemini' ? {
          contents: input,
          ...(config.systemInstruction ? { systemInstruction: { parts: [{ text: config.systemInstruction }] } } : {}),
          generationConfig: {
            ...(config.temperature !== undefined ? { temperature: config.temperature } : {}),
            ...(config.responseMimeType ? { responseMimeType: config.responseMimeType } : {}),
            ...(config.responseJsonSchema ? { responseJsonSchema: config.responseJsonSchema } : {}),
            maxOutputTokens: outputLimit
          }
        } : {
          model: id,
          messages: [
            ...(config.systemInstruction ? [{ role: 'system', content: config.systemInstruction }] : []),
            ...input.map(m => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts.map(p => p.text).join('\n') }))
          ],
          reasoning_effort: 'low',
          include_reasoning: false,
          max_completion_tokens: Math.min(outputLimit, 4096),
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
            last = failure(response.status, delay, upstreamCode(payload, response.status));
            if (last.code === 'CONTENT_BLOCKED') throw last;
            const retryable = response.status === 429 || [500, 502, 503, 504].includes(response.status);
            const wait = Math.max(delay, 1000 * 2 ** attempt + Math.floor(random() * 250));
            const attemptsLeft = attempt < (provider.id === 'gemini' ? 2 : 1);
            if (retryable && attemptsLeft && !dailyLimit(payload) &&
                wait <= 10000 && now() - started + wait + 1000 < 90000) {
              await sleep(wait, signal);
              continue;
            }
            // Generic bad parameters are not quota errors. Known account/key failures
            // (including Gemini HTTP 400 FAILED_PRECONDITION) may use the backup.
            const accountFailure = ['API_KEY_INVALID', 'API_KEY_EXPIRED', 'API_KEY_SERVICE_BLOCKED',
              'API_KEY_HTTP_REFERRER_BLOCKED', 'API_KEY_IP_ADDRESS_BLOCKED', 'SERVICE_DISABLED',
              'ACCESS_NOT_CONFIGURED', 'CONSUMER_INVALID', 'CONSUMER_SUSPENDED', 'BILLING_DISABLED',
              'FAILED_PRECONDITION'].includes(last.code);
            if (response.status === 400 && !accountFailure) throw last;
            blocked.set(route, last);
            break;
          }
          const candidate = payload.candidates?.[0];
          const choice = payload.choices?.[0];
          if ((provider.id === 'gemini' && payload.promptFeedback?.blockReason) ||
              ['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'RECITATION'].includes(candidate?.finishReason) ||
              choice?.message?.refusal || choice?.finish_reason === 'content_filter') {
            // Do not route content refusals around another provider.
            throw failure(400, 0, 'CONTENT_BLOCKED');
          }
          if (candidate?.finishReason === 'MAX_TOKENS' || choice?.finish_reason === 'length') {
            throw failure(502, 0, 'OUTPUT_TRUNCATED');
          }
          let text = provider.id === 'gemini'
            ? candidate?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('')
            : choice?.message?.content;
          if (typeof text !== 'string' || !text.trim()) throw failure(502, 0, 'INVALID_RESPONSE');
          if (provider.id === 'groq' && wrapped) {
            try { text = JSON.stringify(JSON.parse(text).items); }
            catch { throw failure(502, 0, 'INVALID_RESPONSE'); }
          }
          return { text, model: id, provider: provider.id, credential: provider.credential, attempts: calls,
            fallback: provider !== providers[0] };
        } catch (error) {
          signal?.throwIfAborted();
          if (error.aiProviderError) throw error;
          // Network/timeouts are not quota errors; move on without a retry storm.
          last = failure(503, 0, 'NETWORK_ERROR');
          blocked.set(route, last);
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
          model: result.model, provider: result.provider, credential: result.credential,
          attempts: result.attempts, fallback: result.fallback
        });
      }
    }
  };
}
