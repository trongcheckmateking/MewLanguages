import test from 'node:test';
import assert from 'node:assert/strict';
import { hasStudyDay, activityTrack } from '../dist/client/features/study-progress/calendar.mjs';
import { rewardSummary, newRewards } from '../dist/client/features/rewards/rewards-model.mjs';
import { placement } from '../dist/client/placement.mjs';
import { diagnosticAdvice, scoreSet } from '../dist/client/goals-model.mjs';

test('learning calendar and XP recognize a completed curriculum round; other subjects and unrecorded events do not count', () => {
  const today = '2026-12-17';
  const events = { 'curriculum-toeic-t0': true, 'curriculum-review-toeic-t0': false };
  const rewards = rewardSummary({ [today]: events }, today, newRewards());
  assert.equal(rewards.todayXp, 10);
  assert.equal(rewards.streak, 1);
  assert.equal(rewards.total, 1);
  assert.ok(hasStudyDay(events, 'toeic'));
  assert.ok(!hasStudyDay(events, 'hsk'));
  assert.ok(!hasStudyDay({ 'curriculum-hsk-1': 'true' }, 'hsk'));
  assert.ok(!hasStudyDay({ 'curriculum-hsk-1': false }));
  assert.equal(
    rewardSummary({ [today]: { 'curriculum-hsk-1': 'true' } }, today, newRewards()).todayXp,
    0,
  );
  assert.equal(activityTrack('talk-7-9-lesson-1'), 'hsk');
  assert.equal(activityTrack('workshop-jlpt-n5'), 'jlpt');
  assert.equal(activityTrack('curriculum-review-chess-ch2'), 'chess');
});
test('wrong and explicitly skipped placement answers give the same score, recommendation and required confirmation', () => {
  for (const subject of ['toeic', 'aptis', 'hsk', 'jlpt']) {
    const qs = placement(subject, 0),
      initial = qs.map((q) => q.right);
    const wrong = [(initial[0] + 1) % 3, ...initial.slice(1)],
      skip = [-1, ...initial.slice(1)];
    const a = diagnosticAdvice(subject, qs, wrong),
      b = diagnosticAdvice(subject, qs, skip);
    assert.deepEqual(scoreSet(qs, wrong), scoreSet(qs, skip));
    assert.deepEqual({ ...a, skipped: true }, b);
    assert.ok(a.verify);
  }
});
test('recorded study events survive reload and count only in the intended calendar', async () => {
  const { modules } = await import('../dist/client/modules.mjs');
  const { packs } = await import('../dist/client/packs.mjs');
  const { optionsFor, questionsFor } = await import('../dist/client/drills.mjs');
  const samples = [
    ...Object.entries(packs).map(([id, pack]) => ['sprint:' + id + ':0', pack.track]),
    ...modules.flatMap((u) => [
      ['quiz:' + u.id, u.track],
      ['practice:' + u.id, u.track],
      ['coach:' + u.id + '.vocab.1', u.track],
      ...optionsFor(u.track)
        .filter((k) => questionsFor(u.id, k).length)
        .map((k) => ['drill:' + u.id + '.' + k, u.track]),
    ]),
    ['chart:ja:0', 'jlpt'],
    ['basics:en:word:0', 'toeic'],
    ['basics:zh:word:0', 'hsk'],
  ];
  for (const [id, track] of samples) {
    const restored = JSON.parse(JSON.stringify({ [id]: true }));
    assert.equal(activityTrack(id), track, id);
    assert.ok(hasStudyDay(restored, track), id);
    for (const other of ['toeic', 'aptis', 'jlpt', 'hsk', 'chess'].filter((t) => t !== track))
      assert.ok(!hasStudyDay(restored, other), id);
  }
  const day = Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['sprint:office:' + i, true]));
  assert.ok(hasStudyDay(day, 'toeic'));
  assert.equal(rewardSummary({ '2026-12-22': day }, '2026-12-22', newRewards()).todayXp, 50);
  for (const event of [
    'sprint:constructor:0',
    'quiz:bad',
    'sprint:office:bad',
    'chart:xx:0',
    'coach:bogus.writing',
  ])
    assert.equal(activityTrack(event), undefined);
});
