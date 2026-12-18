import { voiceStore } from './voice-store.mjs';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { mkdirSync, createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './sqlite.mjs';
import { createGrader } from './ai.mjs';
import { handleApi } from '../dist/server/index.js';

const flags = process.argv.slice(2);
const option = (name) => (flags.includes(name) ? flags[flags.indexOf(name) + 1] : undefined);
const port = Number(option('--port') || process.env.PORT || 8000);
const host = option('--host') || process.env.HOST_BIND || '127.0.0.1';
const root = fileURLToPath(new URL('../dist/client', import.meta.url));
const publicOrigin = process.env.PUBLIC_ORIGIN;
const origin = new URL(publicOrigin || 'http://localhost:' + port).origin;
const types = {
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.txt': 'text/plain',
};
mkdirSync('.local', { recursive: true, mode: 0o700 });
const { binding, db } = openDatabase('.local/study.sqlite');
let auth;
if (publicOrigin || process.env.SUPABASE_URL || process.env.SUPABASE_PUBLISHABLE_KEY) {
  if (!publicOrigin || !process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
    throw Error('Configure PUBLIC_ORIGIN, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY together.');
  }
  const { createAuth } = await import('./supabase.mjs');
  auth = createAuth(db, origin, process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    google: process.env.MEW_GOOGLE_AUTH !== '0',
  });
}

const env = auth
  ? { ...process.env, selfHostedSessions: true, MEW_VOICE_BUCKET: voiceStore(process.env) }
  : {};
const ai = auth && createGrader(db, origin, process.env);

function asset(req, res, path) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
  const type = types[extname(file)];
  if (!file.startsWith(root + sep) || !type) return res.writeHead(404).end();
  const stat = statSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile()) return res.writeHead(404).end();
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-cache');
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const start = range ? Number(range[1]) : 0;
  const end = Math.min(stat.size - 1, range?.[2] ? Number(range[2]) : stat.size - 1);
  if (start > end) return res.writeHead(416).end();
  if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Length', end - start + 1);
  res.writeHead(range ? 206 : 200);
  if (req.method === 'HEAD') return res.end();
  createReadStream(file, { start, end })
    .on('error', () => res.destroy())
    .pipe(res);
}

const server = createServer(async (req, res) => {
  if (process.env.MEW_METRICS === '1') {
    const start = performance.now();
    res.once('finish', () => {
      const durationMs = Math.round(performance.now() - start);
      const alert = res.statusCode >= 500 || durationMs >= 1500;
      console.log(
        JSON.stringify({
          event: alert ? 'http_alert' : 'http',
          status: res.statusCode,
          durationMs,
        }),
      );
    });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  try {
    // Managed preview and local development can use different loopback names.
    const loopback = /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(
      req.headers.origin || '',
    );
    const requestOrigin = !publicOrigin && loopback ? req.headers.origin : origin;
    const url = new URL(requestOrigin + req.url);
    const path = url.pathname;
    if (path === '/healthz') {
      res.setHeader('Cache-Control', 'no-store');
      if (!['HEAD', 'GET'].includes(req.method)) return res.writeHead(405).end();
      try {
        db.prepare('SELECT 1 FROM access_events LIMIT 1').get();
        return res.writeHead(200).end('ok');
      } catch {
        return res.writeHead(503).end('unavailable');
      }
    }
    if (path.startsWith('/auth/') && auth) return await auth.route(req, res, url);
    if (!path.startsWith('/api/')) return asset(req, res, path);
    const principal = auth?.identity(req);
    if (path === '/api/grade/ai')
      return ai ? await ai(req, res, principal) : res.writeHead(503).end();
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      ...(!['GET', 'HEAD'].includes(req.method) && { body: Readable.toWeb(req), duplex: 'half' }),
    });
    const result = await handleApi(request, binding, principal, env);
    res.writeHead(result.status, Object.fromEntries(result.headers));
    if (path === '/api/me' && result.ok) {
      return res.end(
        JSON.stringify({
          ...(await result.json()),
          provider: auth ? 'supabase' : 'local',
          google: !!auth && process.env.MEW_GOOGLE_AUTH !== '0',
          ai: Boolean(ai && principal),
        }),
      );
    }
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    if (!res.headersSent) res.writeHead(500, { 'cache-control': 'no-store' });
    res.end('Request failed');
  }
}).listen(port, host, () => console.log(`Mew Languages · http://${host}:${port}/`));
process.once('SIGTERM', () => server.close(() => db.close()));
