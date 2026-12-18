import { membership } from './memberships.mjs';
const max = 4 * 1024 * 1024;
export function voiceEnabled(env) {
  return ['get', 'put', 'delete'].every((k) => typeof env.MEW_VOICE_BUCKET?.[k] === 'function');
}
const formats = {
  'audio/webm': (s) => s.startsWith('\x1a\x45\xdf\xa3'),
  'audio/mp4': (s) => s.slice(4, 8) === 'ftyp',
  'audio/ogg': (s) => s.startsWith('OggS'),
};
async function read(body) {
  if (!body) return null;
  const reader = body.getReader(),
    chunks = [];
  let n = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  if (n < 16) return null;
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}
const valid = (type, bytes) =>
  Object.hasOwn(formats, type) && formats[type](String.fromCharCode(...bytes.subarray(0, 12)));
export async function handleVoice({ request, url, id, db, env, json, fail }) {
  const slot = url.pathname.match(/^\/api\/account\/voice\/([123])$/)?.[1];
  if (!voiceEnabled(env) || !slot || url.search) return fail('disabled', 404);
  const bucket = env.MEW_VOICE_BUCKET;
  const key = `voice/${id}/${slot}`;
  const { method, headers } = request;
  if (!['PUT', 'DELETE', 'GET'].includes(method)) return fail('method', 405);
  if (
    method !== 'GET' &&
    (headers.get('origin') !== url.origin || headers.get('x-mew-voice') !== 'confirmed')
  )
    return fail('origin', 403);
  try {
    // Reading and removal stay available when a grant expires.
    if (method === 'GET') {
      const item = await bucket.get(key);
      if (!item) return fail('missing', 404);
      const type = item.httpMetadata?.contentType;
      const bytes = await read(item.body);
      if (!bytes || !valid(type, bytes)) return fail('invalid_clip', 502);
      return new Response(bytes, {
        headers: {
          'content-type': type,
          'cache-control': 'private, no-store',
          'x-content-type-options': 'nosniff',
          'cross-origin-resource-policy': 'same-origin',
          'content-security-policy': "default-src 'none'; sandbox",
        },
      });
    }
    if (method === 'DELETE') {
      await bucket.delete(key);
      return json({ removed: true });
    }
    if (!(await membership(db, id, env)).plus) return fail('plus', 403);
    const type = (headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!Object.hasOwn(formats, type)) return fail('format', 415);
    if (Number(headers.get('content-length')) > max) return fail('size', 413);
    const bytes = await read(request.body);
    if (!bytes) return fail('size', 413);
    if (!valid(type, bytes)) return fail('format', 415);
    await bucket.put(key, bytes, { httpMetadata: { contentType: type } });
    return json({ stored: true, bytes: bytes.length });
  } catch {
    return fail('storage', 503);
  }
}
