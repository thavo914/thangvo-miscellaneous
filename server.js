import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import { study } from './study.js';
import { buildStudyDeck } from './study-deck.js';
import { analyzeDoc, renderMarkdown } from './markdown.js';
import { WebSocketServer } from 'ws';
import { GoogleGenAI } from '@google/genai';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { chat, connectVoice, geminiStatus, transcriptLesson } from './gemini.js';
import { createTextAI } from './ai-provider.js';
import { reviewPractice } from './practice-review.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.get('/card-validation.js', (req, res) => res.sendFile(path.join(__dirname, 'card-validation.js')));

// Determine port:
// In the AI Studio development environment, an internal nginx proxy
// routes traffic exclusively to port 3000 (DEFAULT_APP_PORT).
// In deployed Cloud Run production, Cloud Run sets NODE_ENV=production and requires listening on process.env.PORT (typically 8080).
const isProduction = process.env.NODE_ENV === 'production';
const isDevSandbox = !isProduction && Boolean(process.env.DEFAULT_APP_PORT || process.env.CONTROL_PLANE_PORT || process.env.NGINX_PORT);
const PORT = (!isDevSandbox && process.env.PORT) ? parseInt(process.env.PORT, 10) : 3000;

// Healthcheck endpoints for container probes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Lazy initialization of Gemini client to prevent startup failure if key is pending
let aiClient = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Set GEMINI_API_KEY in .env and restart the server, or copy your prompt to the Gemini app.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

function textAIFor(res) {
  const controller = new AbortController();
  res.once('close', () => { if (!res.writableEnded) controller.abort(); });
  return createTextAI(process.env, { signal: controller.signal });
}

let studyDb;
app.get('/api/study/deck', (req, res) => res.json(buildStudyDeck(__dirname)));
app.get('/api/study', serveStudy);
app.post('/api/study/:action', serveStudy);
async function serveStudy(req, res) {
  try {
    if (!studyDb) {
      studyDb = new DatabaseSync(process.env.STUDY_DB || path.join(__dirname, 'study.sqlite'));
      studyDb.exec(fs.readFileSync(path.join(__dirname, 'migrations/0002_study.sql'), 'utf8'));
      studyDb.exec(fs.readFileSync(path.join(__dirname, 'migrations/0003_learning.sql'), 'utf8'));
    }
    const action = req.params.action || 'list';
    const result = await study((sql, ...args) => studyDb.prepare(sql).all(...args),
      'personal', action, req.body || {}, action === 'analyze' ? textAIFor(res) : null);
    res.status(result.status).set(Object.fromEntries(result.headers)).send(await result.text());
  } catch (err) {
    console.error('Study request failed', err.name);
    res.status(500).json({ error: 'Không thể mở dữ liệu ôn tập.' });
  }
}

// Function to scan directory recursively for markdown files
function scanMarkdownFiles(dir, baseDir = '') {
  let list = [];
  if (!fs.existsSync(dir)) return list;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      list = list.concat(scanMarkdownFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      list.push(analyzeDoc(rel, fs.readFileSync(full, 'utf8')));
    }
  }
  return list;
}

// Get all documents cached or loaded on demand
function getAllDocuments() {
  const english = scanMarkdownFiles(path.join(__dirname, 'english'), 'english');
  const running = scanMarkdownFiles(path.join(__dirname, 'running'), 'running');
  const all = [...english, ...running];
  all.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
  return all;
}

// API Routes
app.get('/api/documents', (req, res) => {
  try {
    const docs = getAllDocuments();
    res.json({ success: true, count: docs.length, documents: docs });
  } catch (err) {
    console.error('Error fetching documents:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/document', async (req, res) => {
  try {
    const targetPath = req.query.path;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Query parameter "path" is required' });
    }

    // Path traversal defense
    const cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('running/')) {
      return res.status(403).json({ success: false, error: 'Access denied to paths outside english/ or running/' });
    }
    if (!cleanPath.endsWith('.md')) {
      return res.status(400).json({ success: false, error: 'Only Markdown (.md) files can be viewed' });
    }

    const fullPath = path.join(__dirname, cleanPath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    const rawMarkdown = fs.readFileSync(fullPath, 'utf-8');
    res.json(await renderMarkdown(rawMarkdown, cleanPath));
  } catch (err) {
    console.error('Error rendering document:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Save modified document content
app.post('/api/document/save', async (req, res) => {
  try {
    const { path: targetPath, content } = req.body;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Path is required' });
    }
    if (typeof content !== 'string') {
      return res.status(400).json({ success: false, error: 'Content must be a string' });
    }

    const cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('running/')) {
      return res.status(403).json({ success: false, error: 'Access denied to paths outside english/ or running/' });
    }
    if (!cleanPath.endsWith('.md')) {
      return res.status(400).json({ success: false, error: 'Only Markdown (.md) files can be edited' });
    }

    const fullPath = path.join(__dirname, cleanPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf-8');

    res.json({ ...await renderMarkdown(content, cleanPath), message: 'File saved successfully' });
  } catch (err) {
    console.error('Error saving document:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create new document
app.post('/api/document/create', async (req, res) => {
  try {
    const { path: targetPath, content } = req.body;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Target path is required' });
    }

    let cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.endsWith('.md')) {
      cleanPath += '.md';
    }
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('running/')) {
      return res.status(403).json({ success: false, error: 'Access denied: files must reside within english/ or running/' });
    }

    const fullPath = path.join(__dirname, cleanPath);
    if (fs.existsSync(fullPath)) {
      return res.status(409).json({ success: false, error: 'A file with this name already exists' });
    }

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    const docTitle = path.basename(cleanPath, '.md').replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const initialContent = typeof content === 'string' && content.trim() ? content : `# ${docTitle}\n\nWrite your content here...\n`;
    fs.writeFileSync(fullPath, initialContent, 'utf-8');

    res.json({ ...await renderMarkdown(initialContent, cleanPath), message: 'File created successfully' });
  } catch (err) {
    console.error('Error creating document:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Real-time markdown preview rendering
app.post('/api/document/preview', async (req, res) => {
  try {
    const { markdown } = req.body;
    const raw = typeof markdown === 'string' ? markdown : '';
    res.json(await renderMarkdown(raw));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const docs = getAllDocuments();
    const categories = {};
    docs.forEach(d => {
      categories[d.category] = (categories[d.category] || 0) + 1;
    });
    res.json({
      success: true,
      totalDocuments: docs.length,
      categories,
      hasQuartoReport: fs.existsSync(path.join(__dirname, 'running', 'README.html'))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/gemini/status', (req, res) => res.set('Cache-Control', 'no-store').json(geminiStatus(process.env)));

// Local dev audio storage (mirrors Cloudflare R2 with 30-day retention)
const AUDIO_CACHE_DIR = path.join(__dirname, '.audio-cache');
const AUDIO_RETENTION_DAYS = 90;
const AUDIO_RETENTION_MS = AUDIO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;
const AUDIO_CONTENT_TYPE = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|wav|webm|ogg)$/i;

function pruneLocalAudio() {
  if (!fs.existsSync(AUDIO_CACHE_DIR)) return;
  const cutoff = Date.now() - AUDIO_RETENTION_MS;
  for (const name of fs.readdirSync(AUDIO_CACHE_DIR)) {
    const full = path.join(AUDIO_CACHE_DIR, name);
    try {
      if (fs.statSync(full).mtimeMs < cutoff) fs.unlinkSync(full);
    } catch { /* ignore */ }
  }
}

app.get('/api/transcript/audio/:id', (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const file = path.join(AUDIO_CACHE_DIR, id);
  const metaFile = `${file}.json`;
  if (!fs.existsSync(file)) return res.status(404).json({ success: false, error: 'Audio not found.' });
  const stat = fs.statSync(file);
  if (Date.now() - stat.mtimeMs > AUDIO_RETENTION_MS) {
    try { fs.unlinkSync(file); if (fs.existsSync(metaFile)) fs.unlinkSync(metaFile); } catch { /* ignore */ }
    return res.status(404).json({ success: false, error: 'Audio expired.' });
  }
  const contentType = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')).contentType : 'audio/mpeg';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');
  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10) || 0;
    const end = endStr ? Math.min(parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    res.setHeader('Content-Length', end - start + 1);
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.setHeader('Content-Length', stat.size);
  fs.createReadStream(file).pipe(res);
});

app.put('/api/transcript/audio/:id', express.raw({ type: 'audio/*', limit: '15mb' }), (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const contentType = (req.headers['content-type'] || '').split(';')[0].trim();
  if (!AUDIO_CONTENT_TYPE.test(contentType)) {
    return res.status(415).json({ success: false, error: 'Chỉ hỗ trợ file âm thanh (MP3, M4A, WAV, OGG, WEBM).' });
  }
  if (!Buffer.isBuffer(req.body) || !req.body.length || req.body.length > AUDIO_MAX_BYTES) {
    return res.status(413).json({ success: false, error: 'File âm thanh tối đa 15 MB.' });
  }
  fs.mkdirSync(AUDIO_CACHE_DIR, { recursive: true });
  const file = path.join(AUDIO_CACHE_DIR, id);
  fs.writeFileSync(file, req.body);
  fs.writeFileSync(`${file}.json`, JSON.stringify({ contentType, uploadedAt: Date.now() }));
  pruneLocalAudio();
  res.json({ success: true, size: req.body.length, retentionDays: AUDIO_RETENTION_DAYS });
});

app.delete('/api/transcript/audio/:id', (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const file = path.join(AUDIO_CACHE_DIR, id);
  try { if (fs.existsSync(file)) fs.unlinkSync(file); if (fs.existsSync(`${file}.json`)) fs.unlinkSync(`${file}.json`); } catch { /* ignore */ }
  res.json({ success: true });
});

app.post(['/api/chat', '/api/chat/stream', '/api/transcript', '/api/practice/review'], async (req, res) => {
  try {
    if (req.path === '/api/practice/review') {
      const controller = new AbortController();
      res.once('close', () => { if (!res.writableEnded) controller.abort(); });
      const result = await reviewPractice(process.env, req.body, { signal: controller.signal });
      return res.status(result.status).set(Object.fromEntries(result.headers)).send(await result.text());
    }
    const ai = textAIFor(res);
    if (!ai) return res.status(503).json({ success: false, error: 'Cấu hình GEMINI_FREE_API_KEY hoặc GROQ_API_KEY để dùng AI.' });
    const result = req.path === '/api/transcript'
      ? await transcriptLesson(ai, req.body)
      : await chat(ai, req.body, req.path.endsWith('/stream'));
    res.status(result.status).set(Object.fromEntries(result.headers));
    await pipeline(Readable.fromWeb(result.body), res);
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ success: false, error: err.message });
  }
});

// Paths to static assets
const vocabAppPath = path.join(__dirname, 'english', 'vocabulary', 'review-app');
const runningPath = path.join(__dirname, 'running');
const distPath = path.join(__dirname, 'dist');

// Serve vocabAppPath first so changes reflect immediately, fallback to dist
if (fs.existsSync(vocabAppPath)) {
  app.use(express.static(vocabAppPath));
  app.use('/english/vocabulary/review-app', express.static(vocabAppPath));
}
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}
app.use('/running', express.static(runningPath, { index: 'README.html' }));
app.use('/english', express.static(path.join(__dirname, 'english')));

// Fallback to index.html
app.get('*', (req, res) => {
  const vocabIndex = path.join(vocabAppPath, 'index.html');
  const distIndex = path.join(distPath, 'index.html');
  if (fs.existsSync(vocabIndex)) {
    res.sendFile(vocabIndex);
  } else if (fs.existsSync(distIndex)) {
    res.sendFile(distIndex);
  } else {
    res.status(404).send('Not found');
  }
});

// Create HTTP server & WebSocket server for Live API
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (url.pathname === '/live' || url.pathname === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  } catch (e) {
    socket.destroy();
  }
});

wss.on('connection', (socket, request) => {
  if (!process.env.GEMINI_API_KEY) {
    socket.send(JSON.stringify({ type: 'error', error: 'Set GEMINI_API_KEY in .env and restart the server.' }));
    return socket.close();
  }
  return connectVoice(getAI(), socket, new URL(request.url, 'http://localhost'));
});

server.on('error', (err) => {
  console.error('Server error:', err);
});

const host = process.argv.includes('--local') && !isDevSandbox ? '127.0.0.1' : '0.0.0.0';
server.listen(PORT, host, () => {
  console.log(`Study & Training Hub server running at http://${host}:${PORT}`);
});
