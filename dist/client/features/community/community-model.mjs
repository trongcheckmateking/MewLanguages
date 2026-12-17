export const subjects = {
  toeic: 'TOEIC',
  aptis: 'Aptis',
  hsk: 'HSK',
  jlpt: 'JLPT',
  chess: 'Cờ vua',
};
export const sizes = { pair: 2, group: 8 };
export const MAX_CLUBS = 5;
export const codeAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const normalizeCode = (value) =>
  typeof value === 'string' ? value.toUpperCase().replace(/[\s-]/g, '') : '';
export function validCode(value) {
  const normalized = normalizeCode(value);
  return normalized.length === 16 && Array.from(normalized).every((c) => codeAlphabet.includes(c));
}
export const prettyCode = (value) =>
  normalizeCode(value)
    .match(/.{1,4}/g)
    ?.join('-') || '';
// Keep links, contact details, markup and invisible delimiters out of display names.
export function label(value, size = 18) {
  if (typeof value !== 'string') return null;
  const s = value.normalize('NFKC').trim().replace(/ +/g, ' ');
  if (
    s.length < 2 ||
    s.length > size ||
    !/^\p{L}[\p{L}\p{M}\p{N} -]+$/u.test(s) ||
    (s.match(/\p{N}/gu) || []).length > 3
  )
    return null;
  return s;
}
// The weekly goal is shared across time zones, using Vietnam's Monday to Sunday.
export function week(now = Date.now()) {
  const vn = new Date(now + 7 * 3600000),
    day = vn.toISOString().slice(0, 10);
  vn.setUTCDate(vn.getUTCDate() - ((vn.getUTCDay() + 6) % 7));
  const monday = vn.toISOString().slice(0, 10);
  vn.setUTCDate(vn.getUTCDate() + 6);
  return { day, monday, sunday: vn.toISOString().slice(0, 10) };
}
export function standings(members, goal) {
  const board = [...members].sort((a, b) => b.days - a.days || a.nick.localeCompare(b.nick, 'vi'));
  const points = board.reduce((n, m) => n + Math.min(goal, m.days), 0);
  return {
    board: board.map((m) => ({ ...m, rank: board.findIndex((v) => v.days === m.days) + 1 })),
    points,
    needed: goal * board.length,
    today: board.filter((m) => m.today).length,
  };
}
export const focusMinutes = { study: 25, rest: 5 };
export const readyClock = (mode = 'study') => ({
  mode,
  remaining: focusMinutes[mode] * 60000,
  end: 0,
});
export function validClock(s) {
  return (
    s &&
    Object.hasOwn(focusMinutes, s.mode) &&
    Number.isSafeInteger(s.remaining) &&
    s.remaining > 0 &&
    s.remaining <= focusMinutes[s.mode] * 60000 &&
    Number.isSafeInteger(s.end) &&
    s.end >= 0
  );
}
export const remaining = (s, now = Date.now()) =>
  s.end ? Math.min(s.remaining, Math.max(0, s.end - now)) : s.remaining;
export function changeClock(s, event, now = Date.now()) {
  const left = remaining(s, now);
  if (event === 'reset') return readyClock(s.mode);
  if (!left) return readyClock(s.mode === 'study' ? 'rest' : 'study');
  if (event === 'start' && !s.end) return { ...s, end: now + left };
  if (event === 'pause' && s.end) return { ...s, remaining: left, end: 0 };
  return s;
}
export function clockText(ms) {
  const sec = Math.ceil(ms / 1000);
  return [Math.floor(sec / 60), sec % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
