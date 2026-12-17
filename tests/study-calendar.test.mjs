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
