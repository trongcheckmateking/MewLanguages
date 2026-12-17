import { levels, shuffled, normalize } from './hsk-model.mjs';

export const modules = ['Từ vựng', 'Đọc điền từ', 'Nghe hiểu', 'Xếp câu'];
export const length = 12;
export function trackWriting(current = {}, ch, mistakes) {
  const [times, best] = current[ch] || [0, 9999];
  return { ...current, [ch]: [Math.min(99999, times + 1), Math.min(best, mistakes)] };
}
// Keep version 1 repeatable so the same paper can be resumed and reviewed.
// Store the seed and choices, never duplicate the learning content per user.
function rng(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function newPaper(seed) {
  return { version: 1, seed, position: 0, answers: Array(length).fill('') };
}
export function createQuestions({ words, scenes, patterns }, seed) {
  const random = rng(seed);
  const mix = (arr) => shuffled(arr, random);
  const unique = (options, key) => {
    const seen = new Set();
    return options.filter((x) => {
      const k = key(x);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  const list = unique(mix(words), (w) => w[1]);
  const items = [];
  function option(kind, i, answer, choices) {
    const options = mix([
      answer,
      ...unique(choices, (x) => normalize(x))
        .filter((t) => normalize(t) !== normalize(answer))
        .slice(0, 3),
    ]);
    items.push({ kind, i, options, key: String(options.indexOf(answer)) });
  }
  for (const [j, w] of list.slice(0, 6).entries()) {
    const field = j < 3 ? 3 : 1;
    const others = mix(list.slice(6)).filter((x) => x[3] !== w[3] && x[2] !== w[2]);
    option(
      j < 3 ? 'vocab' : 'gap',
      words.indexOf(w),
      w[field],
      others.map((x) => x[field]),
    );
  }
  const lines = unique(mix(scenes), (row) => normalize(row[0]));
  for (const line of lines.slice(0, 3)) {
    const nearby = mix(lines.slice(3)).sort(
      (a, b) =>
        Number(b[3] === line[3]) - Number(a[3] === line[3]) ||
        Math.abs(a[0].length - line[0].length) - Math.abs(b[0].length - line[0].length),
    );
    option(
      'listen',
      scenes.indexOf(line),
      line[0],
      nearby.map((row) => row[0]),
    );
  }
  for (const pattern of mix(patterns).slice(0, 3)) {
    const offset = Math.floor(random() * 2),
      i = patterns.indexOf(pattern) * 2 + offset;
    const chunks = pattern.lines[offset][0],
      options = mix(chunks);
    if (options.join('') === chunks.join('')) options.push(options.shift());
    items.push({ kind: 'order', i, options, key: chunks.map((s) => options.indexOf(s)).join('') });
  }
  return items;
}
export function answered(q, answer) {
  return (
    typeof answer === 'string' &&
    answer.length === q.key.length &&
    new Set(answer).size === answer.length &&
    [...answer].every((s) => /^\d$/.test(s) && +s < q.options.length)
  );
}
export function result(questions, answers) {
  const groups = modules.map(() => ({ total: 0, score: 0 })),
    missed = [];
  questions.forEach(({ key, kind }, i) => {
    const index = ['vocab', 'gap', 'listen', 'order'].indexOf(kind);
    const group = groups[index];
    group.total++;
    if (key === answers[i]) group.score++;
    else missed.push(i);
  });
  return { groups, missed, score: questions.length - missed.length };
}
const obj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const only = (o, keys) => obj(o) && Object.keys(o).every((k) => keys.includes(k));
const count = (n, hi) => Number.isInteger(n) && n >= 0 && n <= hi;
function validPaper(o, submitted) {
  if (
    !only(
      o,
      submitted
        ? ['version', 'seed', 'answers', 'date', 'score']
        : ['version', 'seed', 'answers', 'position'],
    ) ||
    o.version !== 1 ||
    !count(o.seed, 4294967295) ||
    !Array.isArray(o.answers) ||
    o.answers.length !== length
  )
    return false;
  if (
    submitted
      ? !count(o.date, 9999999999) || !count(o.score, length)
      : !count(o.position, length - 1)
  )
    return false;
  return o.answers.every(
    (a, i) =>
      typeof a === 'string' &&
      ((a === '' && !submitted) ||
        (i < 9
          ? /^[0-3]$/.test(a)
          : /^[0-6]{1,7}$/.test(a) &&
            a.length === new Set(a).size &&
            (!submitted || a.length >= 2))),
  );
}
export function validLab(value, characters) {
  if (!only(value, ['written', 'pending', 'history'])) return false;
  if (
    'written' in value &&
    (!obj(value.written) ||
      !Object.entries(value.written).every(
        ([ch, row]) =>
          characters.has(ch) &&
          Array.isArray(row) &&
          row.length === 2 &&
          count(row[0], 99999) &&
          row[0] > 0 &&
          count(row[1], 9999),
      ))
  )
    return false;
  if (
    'pending' in value &&
    (!only(value.pending, levels) ||
      !Object.values(value.pending).every((p) => validPaper(p, false)))
  )
    return false;
  if (
    'history' in value &&
    (!only(value.history, levels) ||
      !Object.values(value.history).every(
        (rows) => Array.isArray(rows) && rows.length <= 5 && rows.every((p) => validPaper(p, true)),
      ))
  )
    return false;
  return true;
}
