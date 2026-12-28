import { analyzeTranscript } from './transcript-lesson.js';
import { aiFailure, textProviderStatus, textModels as models, resolveTextModel } from './ai-provider.js';

const liveModel = 'gemini-3.8-live';

export function transcriptLesson(ai, body) {
  // Prefer the detailed reviewer for meaning-preserving rewrites, then Flash-Lite.
  const selected = resolveTextModel(body?.model, models[1].id);
  return analyzeTranscript(ai, body, [...models].sort((a, b) => Number(b.id === selected) - Number(a.id === selected)));
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function transcribeAudio(ai, buffer, mimeType = 'audio/webm') {
  const bytes = new Uint8Array(buffer);
  if (!bytes.length) {
    return Response.json({ success: false, error: 'Đoạn ghi âm trống.' }, { status: 400 });
  }
  const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  const base64 = bytesToBase64(bytes);
  const prompt = 'Transcribe the spoken audio verbatim into clean text with natural punctuation (preserve the exact language spoken, whether English or Vietnamese). Keep the speaker\'s exact words (do NOT fix grammar mistakes and do NOT add any notes or labels). If there is no clear speech, reply with an empty string.';
  const contents = [{
    role: 'user',
    parts: [
      { inlineData: { mimeType: cleanMime, data: base64 } },
      { text: prompt }
    ]
  }];

  let lastStatus;
  for (const m of [models[0], models[1]]) {
    try {
      const result = await ai.models.generateContent({
        model: m.id,
        contents,
        config: { temperature: 0, httpOptions: { timeout: 30000 } }
      });
      const text = (result.text || '').trim();
      return Response.json({ success: true, text, model: m.id });
    } catch (err) {
      lastStatus = err?.status;
      console.warn(JSON.stringify({ event: 'gemini_transcribe_failure', model: m.id, status: lastStatus }));
    }
  }
  const error = lastStatus === 429
    ? 'Gemini đã chạm giới hạn lượt gọi. Hãy thử lại sau ít phút.'
    : `Không thể chuyển giọng nói thành văn bản (${lastStatus || 'lỗi mạng'}).`;
  return Response.json({ success: false, error }, { status: lastStatus === 429 ? 429 : 502 });
}

export function geminiStatus(env) {
  if (typeof env === 'string') env = { GEMINI_API_KEY: env };
  return {
    success: true, ...textProviderStatus(env),
    defaultModel: models[0].id, liveModel, supportedModels: models,
    fallbackModel: 'openai/gpt-oss-20b'
  };
}

export async function chat(ai, { messages, model, systemInstruction }, streaming) {
  if (!Array.isArray(messages) || !messages.length || messages.some(m => typeof m?.content !== 'string')) {
    return Response.json({ success: false, error: 'Messages array is required.' }, { status: 400 });
  }
  const contents = messages.map(m => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const config = { httpOptions: { timeout: 30000 } };
  if (typeof systemInstruction === 'string') config.systemInstruction = systemInstruction.trim();
  const candidates = models.map(m => m.id).sort((a, b) => Number(b === model) - Number(a === model));
  let status, last;
  for (const id of candidates) {
    try {
      const options = { model: id, contents, config };
      if (streaming) {
        const chunks = await ai.models.generateContentStream(options);
        return streamResponse(chunks, chunks.model || id, chunks);
      }
      const result = await ai.models.generateContent(options);
      if (result.text) return Response.json({ success: true, text: result.text, model: result.model || id,
        provider: result.provider || 'gemini', credential: result.credential, attempts: result.attempts, fallback: result.fallback });
    } catch (err) {
      status = err.status;
      last = err;
      console.warn('Gemini request failed', id, status);
      if (ai.managedFallback && ![404, 502].includes(status)) break;
    }
  }
  if (last?.aiProviderError) return aiFailure(last);
  const error = status === 429 ? 'Gemini quota exceeded. Try again later.' : 'Gemini is unavailable. Check the API key and quota.';
  return Response.json({ success: false, error }, { status: status === 429 ? 429 : 502 });
}

function streamResponse(chunks, model, { provider = 'gemini', credential, attempts, fallback } = {}) {
  const encoder = new TextEncoder();
  const iterator = chunks[Symbol.asyncIterator]();
  let empty = true;
  const event = data => encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(event({ activeModel: model, provider, credential, attempts, fallback }));
    },
    async pull(controller) {
      try {
        for (;;) {
          const { value, done } = await iterator.next();
          if (done) {
            controller.enqueue(event({ done: true, model, provider, credential, empty }));
            controller.close();
            return;
          }
          if (value.text) {
            empty = false;
            controller.enqueue(event({ text: value.text }));
            return;
          }
        }
      } catch {
        controller.enqueue(event({ error: 'AI stream interrupted.', done: true }));
        controller.close();
      }
    },
    cancel() { return iterator.return?.(); }
  });
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' } });
}

// Both Node's ws and a Worker WebSocketPair support the WebSocket event API.
export async function connectVoice(ai, socket, url) {
  const voice = url.searchParams.get('voice') || 'Zephyr';
  const systemInstruction = url.searchParams.get('instruction') ||
    'Help a data engineer practice spoken English, IELTS, performance reviews and salary negotiations. Keep each reply clear and natural, in one to three sentences.';
  const send = data => {
    if (socket.readyState === 1) socket.send(JSON.stringify(data));
  };
  const fail = () => {
    send({ type: 'error', error: 'Gemini Live is unavailable. Check the API key and quota.' });
    if (socket.readyState === 1) socket.close(1011, 'Live session failed');
  };
  let session;
  socket.addEventListener('close', () => session?.close());
  socket.addEventListener('error', () => session?.close());
  try {
    session = await ai.live.connect({
      model: liveModel,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        systemInstruction, outputAudioTranscription: {}, inputAudioTranscription: {}
      },
      callbacks: {
        onmessage({ serverContent: content }) {
          if (!content) return;
          for (const part of content.modelTurn?.parts || []) {
            if (part.inlineData?.data) send({ type: 'audio', audio: part.inlineData.data });
          }
          const output = content.outputTranscription?.text || content.outputAudioTranscription?.text;
          const input = content.inputTranscription?.text || content.inputAudioTranscription?.text;
          if (output) send({ type: 'outputTranscription', text: output });
          if (input) send({ type: 'inputTranscription', text: input });
          if (content.interrupted) send({ type: 'interrupted' });
          if (content.turnComplete) send({ type: 'turnComplete' });
        },
        onerror: fail,
        onclose() {
          send({ type: 'closed' });
          if (socket.readyState === 1) socket.close();
        }
      }
    });
    if (socket.readyState !== 1) return session.close();
    socket.addEventListener('message', ({ data }) => {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'audio' && typeof msg.audio === 'string') {
          session.sendRealtimeInput({ audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' } });
        } else if (msg.type === 'text' && typeof msg.text === 'string') {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch {
        send({ type: 'error', error: 'Invalid voice message.' });
      }
    });
    send({ type: 'ready', model: liveModel, voice });
  } catch {
    fail();
  }
}
