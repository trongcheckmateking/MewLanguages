// Local study files are ephemeral. Never pass file bytes or private drafts to a server.
import { byTopic } from './catalog.mjs';
const acceptMap = {
  txt: 'text/plain',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  webm: 'audio/webm',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};
export const allowedTypes = Object.keys(acceptMap)
  .map((x) => '.' + x)
  .join(',');
export function fileSlot(name) {
  const m = /^([sw][1-4]-\d{2})-(\d|tip|prompt|img[12])\.([a-z0-9]+)$/i.exec(name);
  if (!m) return null;
  const [, id, slot, ext] = m.map((s) => s.toLowerCase()),
    topic = byTopic.get(id);
  if (!topic || !Object.hasOwn(acceptMap, ext)) return null;
  const mime = acceptMap[ext],
    type = mime.split('/')[0];
  if (slot.startsWith('img')) {
    if (type !== 'image' || !(topic.k === 2 || (topic.k === 1 && slot === 'img1'))) return null;
  } else if (slot === 'tip' || slot === 'prompt') {
    if (type !== 'text') return null;
  } else if (type === 'image' || Number(slot) < 1 || Number(slot) > topic.fields.length)
    return null;
  return { id, slot, mime, type, key: [id, slot, type].join('/') };
}
export async function prepareFiles(files, previous) {
  if (!files.length || files.length > 1800) throw Error('Chọn từ 1 đến 1.800 tệp mỗi lần.');
  const incoming = new Map();
  let bytes = 0;
  for (const file of files) {
    const meta = fileSlot(file.name);
    if (!meta) throw Error('Tên tệp hoặc loại tệp chưa hợp lệ · ' + file.name);
    if (incoming.has(meta.key)) throw Error('Trùng vị trí trong cùng lần mở · ' + file.name);
    if (previous.has(meta.key))
      throw Error('Đã có tài liệu ở vị trí này. Gỡ tài liệu đã mở trước khi đổi · ' + file.name);
    if (
      !file.size ||
      file.size > (meta.type === 'text' ? 64000 : meta.type === 'image' ? 6000000 : 20000000)
    )
      throw Error('Tệp trống hoặc quá lớn · ' + file.name);
    bytes += file.size;
    if (bytes > 512000000) throw Error('Tối đa 512 MB mỗi lần mở.');
    incoming.set(meta.key, { ...meta, file });
  }
  const data = new Map();
  for (const [key, m] of incoming) {
    if (m.type === 'text') {
      const text = await m.file.text();
      if (!text.trim() || /[\0\uFFFD]/.test(text))
        throw Error('Cần văn bản UTF-8 có nội dung · ' + m.file.name);
      data.set(key, text);
    } else data.set(key, m.file.slice(0, m.file.size, m.mime));
  }
  return data;
}
export const audioTypes = Object.entries(acceptMap)
  .filter(([, mime]) => mime.startsWith('audio/'))
  .map(([ext]) => '.' + ext)
  .join(',');

// Keep an attached answer isolated from the built-in material, including its spoken track.
export function slotFor(materials, topic, index) {
  const get = (slot, type = 'text') => materials.get([topic.id, slot, type].join('/'));
  const answer = get(index + 1),
    audio = get(index + 1, 'audio'),
    tip = get('tip'),
    prompt = get('prompt');
  return { answer, audio, tip, prompt, active: !!(answer || audio || tip || prompt) };
}
export async function updateSlot(
  materials,
  topic,
  index,
  { answer, prompt, tip, file, removeAudio },
) {
  if (!byTopic.has(topic.id) || !Number.isInteger(index) || !topic.fields[index])
    throw Error('Chưa chọn đúng ô đáp án.');
  const next = new Map(materials);
  for (const [name, value] of [
    ['prompt', prompt],
    ['tip', tip],
    [index + 1, answer],
  ]) {
    const key = topic.id + '/' + name + '/text';
    if (!value?.trim()) {
      next.delete(key);
      continue;
    }
    if (/[\0\uFFFD]/.test(value) || new Blob([value]).size > 64000)
      throw Error('Văn bản cần ở dạng UTF-8 và dưới 64 KB mỗi ô.');
    next.set(key, value);
  }
  const key = topic.id + '/' + (index + 1) + '/audio';
  if (removeAudio) next.delete(key);
  if (file) {
    const ext = file.name.split('.').at(-1).toLowerCase();
    if (!Object.hasOwn(acceptMap, ext) || !acceptMap[ext].startsWith('audio/'))
      throw Error('Chọn MP3, M4A, WAV, OGG hoặc WebM.');
    if (!file.size || file.size > 20000000) throw Error('Âm thanh trống hoặc vượt quá 20 MB.');
    next.set(key, file.slice(0, file.size, acceptMap[ext]));
  }
  return next;
}
