// Remember only a public lesson address in this tab. Never copy guest answers
// or an attempt identifier into a different learner's session.
const key = 'mew-login-lesson-v1';
const ttl = 30 * 60 * 1000;

export function lessonTarget(hash) {
  if (typeof hash !== 'string' || hash.length > 240 || !hash.startsWith('#')) return '';
  if (/^#today\/(toeic|aptis|hsk|jlpt|chess)(\/(book|stats|run))?$/.test(hash))
    return hash.replace(/\/run$/, '');
  if (/^#today\/(toeic|aptis|hsk|jlpt|chess)\/book\/[^/]+$/.test(hash))
    return hash.split('/').slice(0, 3).join('/');
  if (/^#exams\/mistakes(\/(?:reading|listening|[1-7]))?$/.test(hash)) return hash;
  if (/^#exams\/(?:toeic|parts|run|result\/[a-z0-9-]+|history(?:\/\d+)?)$/.test(hash))
    return '#exams/toeic';
  if (/^#compare(?:\/(?:[a-z]{4,8}-\d{1,3}|[ws][1-4]-\d\d-[1-5]))?$/.test(hash)) return hash;
  if (/^#dictionary(?:\/(?:toeic|hsk|jlpt|aptis))?$/.test(hash)) return hash;
  if (
    /^#(?:keys|unit|lesson|sprint|courses|hsk|chess|plan|learn|curriculum|skill)(?:\/[a-z0-9-]{1,40}){0,3}$/.test(
      hash,
    )
  )
    return hash;
  if (['#vocab', '#skills', '#studio', '#board'].includes(hash)) return hash;
  return '';
}
export function rememberLesson(hash, now = Date.now()) {
  const target = lessonTarget(hash);
  try {
    if (target) sessionStorage.setItem(key, JSON.stringify({ target, at: now }));
    else sessionStorage.removeItem(key);
  } catch {
    /* Login stays usable if storage is disabled. */
  }
}
export function pendingLesson(consume = false, now = Date.now()) {
  try {
    const raw = sessionStorage.getItem(key);
    if (consume) sessionStorage.removeItem(key);
    const saved = JSON.parse(raw);
    if (Number.isSafeInteger(saved?.at) && saved.at <= now && now - saved.at < ttl)
      return lessonTarget(saved.target);
  } catch {
    /* Ignore stale or unavailable storage. */
  }
  return '';
}
export function afterLogin(signedIn, hash, search) {
  if (
    !signedIn ||
    !['#account', '#login'].includes(hash) ||
    ['error', 'suspended'].includes(new URLSearchParams(search).get('auth'))
  )
    return '';
  return pendingLesson(true);
}
