// IDs in this module are stable across sessions. The levels of the listening
// corpus are independent from the vocabulary syllabus.
export const levels = ['1', '2', '3', '4', '5', '6', '7-9'];
export const levelName = (l) => 'HSK ' + (l === '7-9' ? '7–9' : l);
export const wordCounts = [300, 200, 500, 1000, 1600, 1800, 5600];
export const listenCounts = [281, 538, 727, 801, 965, 1042, 5577];
export const topics = {
  greetings: 'Chào hỏi',
  identity: 'Giới thiệu',
  family: 'Gia đình',
  food: 'Ăn uống',
  school_work: 'Học tập và công việc',
  weather_state: 'Thời tiết',
  shopping: 'Mua sắm',
  location: 'Địa điểm',
  transport: 'Đi lại',
  time: 'Thời gian',
  daily_actions: 'Sinh hoạt',
  sports_leisure: 'Thể thao và giải trí',
  culture: 'Văn hóa',
  society: 'Xã hội',
  nature: 'Thiên nhiên',
  objects_misc: 'Đồ vật',
  feelings: 'Cảm xúc',
  economy: 'Kinh tế',
  health_body: 'Sức khỏe',
  questions: 'Hỏi đáp',
  numbers: 'Số đếm',
  science: 'Khoa học',
  misc: 'Tình huống khác',
};
export const groupSize = 20;
export const wordLevel = (id) =>
  levels.find((l, i) => id <= wordCounts.slice(0, i + 1).reduce((a, n) => a + n, 0));
export const stageDelay = [10 * 60, 86400, 259200, 604800, 1209600, 2592000, 5184000];
export function rate(previous, known, now = Date.now()) {
  const stage = known ? Math.min((previous?.[0] || 0) + 1, stageDelay.length - 1) : 0;
  return [stage, Math.floor(now / 1000) + stageDelay[stage]];
}
export const due = (row, now = Date.now()) => !!row && row[1] * 1000 <= now;
export const normalize = (s) =>
  String(s)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, '');
export const foldSearch = (s) =>
  normalize(s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/gu, 'd'));
export const matchReading = (answer, sentence) =>
  !!normalize(answer) && normalize(answer) === normalize(sentence);
export function sceneCode(code) {
  const book = Math.floor(code / 10000),
    i = code % 10000;
  return book >= 1 && book <= 7 && i >= 1 && i <= listenCounts[book - 1]
    ? { book, index: i - 1, id: 'hsk' + book + '-' + String(i).padStart(4, '0') }
    : null;
}
export function shuffled(list, random = Math.random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function choices(word, words, random = Math.random) {
  const values = new Set([word[3]]);
  for (const row of shuffled(words, random)) {
    if (row[1] !== word[1]) values.add(row[3]);
    if (values.size === 4) break;
  }
  return shuffled([...values], random);
}
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const mapOk = (o, k, v) => obj(o) && Object.entries(o).every(([x, y]) => k(x) && v(y));
const id = (k) => /^[1-9]\d{0,4}$/.test(k) && Number(k) <= 11000;
const validators = {
  cards: (o) =>
    mapOk(
      o,
      id,
      (v) => Array.isArray(v) && v.length === 2 && int(v[0], 0, 6) && int(v[1], 0, 9999999999),
    ),
  pins: (o) => mapOk(o, id, (v) => v === true),
  sentences: (o) => mapOk(o, id, (v) => typeof v === 'string' && v.length <= 240),
  heard: (o) =>
    mapOk(
      o,
      (k) => /^[1-7]\d{4}$/.test(k) && sceneCode(Number(k)),
      (v) => v === true,
    ),
  grammar: (o) =>
    mapOk(
      o,
      (k) => /^(?:[0-9]|[1-9]\d|10\d|11[01])$/.test(k),
      (v) => v === true,
    ),
  goal: (v) => [5, 10, 20, 30, 50].includes(v),
  daily: (v) =>
    obj(v) &&
    Object.keys(v).length === 2 &&
    typeof v.date === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(v.date) &&
    int(v.count, 0, 11000),
  cursor: (o) =>
    obj(o) &&
    Object.entries(o).every(
      ([l, v]) => levels.includes(l) && int(v, 0, wordCounts[levels.indexOf(l)] - 1),
    ),
};
export function validHsk(v) {
  return obj(v) && Object.keys(v).every((k) => Object.hasOwn(validators, k) && validators[k](v[k]));
}
