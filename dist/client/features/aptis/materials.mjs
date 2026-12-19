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
