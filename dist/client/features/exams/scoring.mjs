// The canonical answer indices used to grade a submitted attempt. Never add
// these to a draft, where they would disclose the answers before submission.
export function answerSnapshot(ids, bank) {
  const key = ids.map((id) => bank.get(id)?.q.answer);
  return key.every(Number.isInteger) ? key : undefined;
}

export function answerFor(attempt, item, index) {
  const i = index ?? attempt?.ids.indexOf(item.id);
  return attempt?.answerKey?.[i] ?? item.q.answer;
}

export function recordedScore(attempt, current) {
  return Number.isInteger(attempt.score) ? attempt.score : current;
}
