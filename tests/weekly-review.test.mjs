import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { indexBank } from '../dist/client/features/exams/exam-engine.mjs';
import {
  mistakesFor,
  examWeeks,
  reviewHeader,
  reviewScope,
} from '../dist/client/features/exams/review.mjs';
import { extraLinks } from '../dist/client/features/daily/views.js';
import {
  afterLogin,
  lessonTarget,
  rememberLesson,
  pendingLesson,
} from '../dist/client/features/account/login-return.mjs';

const bank = indexBank(
  JSON.parse(readFileSync(new URL('../dist/client/data/exam.json', import.meta.url))),
);
const ids = [...bank.keys()];
const allMistakes = Object.fromEntries(ids.map((id, i) => [id, { last: 100 + i, answer: 2 }]));
test('TOEIC daily review and exam mistakes have unambiguous labels, even with an empty history', () => {
  const scope = extraLinks('toeic', { exams: { mistakes: {} } });
  assert.match(scope, /Câu sai trong đề TOEIC/);
  assert.doesNotMatch(scope, /· 0|Sổ câu sai TOEIC/);
  assert.match(
    extraLinks('toeic', { exams: { mistakes: allMistakes } }),
    /Câu sai trong đề TOEIC · 200/,
  );
  assert.doesNotMatch(extraLinks('aptis', {}), /exams\/mistakes/);
});
test('mistake scope is reflected in totals, cards, and newest 20 retry questions on every Part', () => {
  const missed = { ...allMistakes, removed: { last: 999 } };
  const selection = mistakesFor(missed, bank, 'all');
  assert.equal(selection.counts.all, 200);
  assert.equal(selection.counts.listening, 100);
  assert.equal(selection.counts.reading, 100);
  for (const key of ['all', 'listening', 'reading', '1', '2', '3', '4', '5', '6', '7']) {
    const { ids: rows, counts, retry } = mistakesFor(missed, bank, key);
    const expected = ids
      .filter((id) => {
        const part = bank.get(id).g.part;
        return (
          key === 'all' ||
          String(part) === key ||
          (key === 'listening' && part < 5) ||
          (key === 'reading' && part >= 5)
        );
      })
      .reverse();
    assert.equal(counts[key], expected.length);
    assert.deepEqual(rows, expected);
    assert.deepEqual(retry, expected.slice(0, 20));
    const html = reviewHeader(mistakesFor(missed, bank, key), examWeeks([], bank, key));
    assert.equal(html.match(/aria-current="page"/g)?.length, 1);
    assert.match(html, /Chưa có bài đã nộp/);
  }
  for (const key of [undefined, '0', '8', '__proto__', '<img>', 'part-1'])
    assert.equal(reviewScope(key), 'all');
});

test('comparison uses two local calendar weeks, stored answers, blank questions, and distinct submissions across New Year', () => {
  const now = new Date(2027, 0, 2, 12);
  const listen = ids[0],
    read = ids.at(-1);
  const attempt = (delta, hour = 0) => ({
    ids: [listen, read],
    end: +new Date(2027, 0, 2 + delta, hour),
    answers: { [listen]: 0 },
    answerKey: [0, 1],
  });
  const history = [
    attempt(0),
    attempt(-6),
    attempt(-7, 23),
    attempt(-13),
    attempt(-14, 23),
    attempt(1),
    { ...attempt(0), end: 0 },
  ];
  history[1].answerKey = [1, 0];
  const [recent, previous] = examWeeks(history, bank, 'all', now);
  assert.deepEqual(recent, {
    dates: '27/12 – 2/1',
    correct: 1,
    wrong: 1,
    blank: 2,
    total: 4,
    legacy: 0,
  });
  assert.deepEqual(previous, {
    dates: '20/12 – 26/12',
    correct: 2,
    wrong: 0,
    blank: 2,
    total: 4,
    legacy: 0,
  });
  assert.equal(examWeeks(history, bank, 'listening', now)[0].wrong, 1);
  assert.equal(examWeeks(history, bank, 'reading', now)[0].blank, 2);
  assert.equal(examWeeks(history, bank, '5', now)[0].total, 0);
  const legacy = examWeeks([{ ...attempt(0), answerKey: undefined }], bank, 'reading', now);
  assert.match(reviewHeader(mistakesFor({}, bank, 'reading'), legacy), /đáp án hiện tại/);
});
test('after sign-in a tab returns to the same public lesson once, without copying a guest attempt', () => {
  const data = new Map();
  const old = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  try {
    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      value: {
        setItem: (k, v) => data.set(k, v),
        removeItem: (k) => data.delete(k),
        getItem: (k) => data.get(k),
      },
    });
    for (const route of [
      '#compare/w3-40-3',
      '#exams/mistakes/7',
      '#today/jlpt/book',
      '#today/aptis/stats',
      '#dictionary/hsk',
      '#keys/read',
      '#chess/book',
    ]) {
      rememberLesson(route);
      assert.equal(afterLogin(false, '#login', ''), '');
      assert.equal(afterLogin(true, '#account', '?auth=error'), '');
      assert.equal(afterLogin(true, '#account', ''), route);
      assert.equal(afterLogin(true, '#login', ''), '');
    }
    rememberLesson('#today/toeic/run');
    assert.equal(pendingLesson(), '#today/toeic');
    rememberLesson('#exams/result/guest-id');
    assert.equal(pendingLesson(), '#exams/toeic');
    rememberLesson('#today/toeic', 123);
    assert.equal(pendingLesson(true, 123 + 1800000), '');
    assert.equal(data.size, 0);
    for (const value of [
      'https://example.org',
      '//example.org',
      '#login',
      '#account',
      '#users',
      '#exams/mistakes/%22',
      '#today/hsk?code=private',
      '#keys/../../login',
    ]) {
      assert.equal(lessonTarget(value), '');
    }
    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      get() {
        throw Error('unavailable');
      },
    });
    rememberLesson('#today/hsk');
    assert.equal(afterLogin(true, '#account', ''), '');
  } finally {
    if (old) Object.defineProperty(globalThis, 'sessionStorage', old);
    else delete globalThis.sessionStorage;
  }
});
