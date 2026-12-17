import { answerSnapshot } from '../dist/client/features/exams/scoring.mjs';
import { readStored } from '../dist/client/features/exams/exam-storage.mjs';
import {
  storeContent,
  validDocument,
  transferLimit,
} from '../dist/client/features/account/transfer-model.mjs';
import { examMarker, readExamRows, replaceAttempts } from './features/exams/repository.mjs';
import { summarize } from '../dist/client/features/exams/exam-engine.mjs';
import { limits } from '../dist/client/progress-schema.mjs';

const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const exact = (v, keys) =>
  record(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const uuid = (s) =>
  typeof s === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);
const stale = `NOT EXISTS (
 SELECT 1 FROM progress_snapshots s LEFT JOIN progress p
 ON s.learner_id=p.learner_id AND s.kind=p.kind
 WHERE s.learner_id=progress_transfers.learner_id
 AND (p.revision IS NULL OR p.revision<>s.after_revision)
)`;

// Each learner owns one restore point. A fresh server-only token gates every
// statement after the first. Nothing can write if a revision check fails.
export async function handleTransfers({
  request,
  db,
  id,
  url,
  json,
  fail,
  parseBody,
  hanzi,
  bank,
}) {
  const account = await db
    .prepare('SELECT namespace FROM learners WHERE learner_id=?')
    .bind(id)
    .first();
  if (!account || account.namespace !== request.headers.get('x-mochi-learner'))
    return fail('account_changed', 403);
  const undo = url.pathname.endsWith('/undo');
  if (request.method === 'GET' && !undo) {
    const download = url.searchParams.get('backup');
    if (download !== null) {
      const { results } = await db
        .prepare(
          `
       SELECT s.kind,s.previous_content AS content,NULL AS position
       FROM progress_snapshots s JOIN progress_transfers t USING(learner_id)
       WHERE s.learner_id=? AND t.transfer_id=?
       UNION ALL SELECT 'exams',s.content,s.position
       FROM exam_attempt_snapshots s JOIN progress_transfers t USING(learner_id)
       WHERE s.learner_id=? AND t.transfer_id=?
     `,
        )
        .bind(id, download, id, download)
        .all();
      const rows = results.filter((r) => r.position === null);
      if (!rows.length) return fail('not_found', 404);
      const attempts = results
        .filter((r) => r.position !== null)
        .sort((a, b) => a.position - b.position)
        .map((r) => JSON.parse(r.content));
      const docs = Object.fromEntries(
        rows
          .map((r) => [
            r.kind,
            r.kind === 'exams' ? readExamRows(r.content, attempts) : readStored(r.kind, r.content),
          ])
          .filter(([, v]) => v !== null),
      );
      return json({ docs });
    }
    const { results } = await db
      .prepare(
        `SELECT t.transfer_id,t.created_at,s.kind,s.after_revision,p.revision,(s.previous_content<>'null') AS has_data
      FROM progress_transfers t JOIN progress_snapshots s ON s.learner_id=t.learner_id
      LEFT JOIN progress p ON p.learner_id=t.learner_id AND p.kind=s.kind
      WHERE t.learner_id=? ORDER BY s.kind`,
      )
      .bind(id)
      .all();
    const first = results[0];
    return json({
      backup: first
        ? {
            id: first.transfer_id,
            created: first.created_at,
            kinds: results.map((r) => r.kind),
            hasData: results.some((r) => r.has_data === 1),
            canUndo: results.every((r) => r.revision === r.after_revision),
          }
        : null,
    });
  }
  if (request.method !== 'POST') return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return fail('origin', 403);
  const body = await parseBody(request, undo ? 256 : transferLimit);
  const token = crypto.randomUUID();
  const gate = 'EXISTS(SELECT 1 FROM progress_transfers WHERE learner_id=? AND transfer_id=?)';
  if (undo) {
    if (!exact(body, ['id']) || !uuid(body.id)) return fail('payload', 400);
    // A JSON null stands for a previously absent document. Keep the new
    // revision, so a stale tab still cannot write with an old version.
    const writes = await db.batch([
      db
        .prepare(
          `UPDATE progress_transfers SET transfer_id=? WHERE learner_id=? AND transfer_id=? AND ${stale}`,
        )
        .bind(token, id, body.id),
      db
        .prepare(
          `UPDATE progress SET content=(SELECT s.previous_content FROM progress_snapshots s
       WHERE s.learner_id=progress.learner_id AND s.kind=progress.kind),
       revision=revision+1,updated_at=unixepoch() WHERE learner_id=? AND ${gate}
       AND kind IN(SELECT kind FROM progress_snapshots WHERE learner_id=?)`,
        )
        .bind(id, id, token, id),
      db
        .prepare(
          `DELETE FROM exam_attempts WHERE learner_id=? AND ${gate}
       AND EXISTS(SELECT 1 FROM progress_snapshots WHERE learner_id=? AND kind='exams')`,
        )
        .bind(id, id, token, id),
      db
        .prepare(
          `INSERT INTO exam_attempts (learner_id,attempt_id,position,content)
       SELECT learner_id,attempt_id,position,content FROM exam_attempt_snapshots
       WHERE learner_id=? AND ${gate}`,
        )
        .bind(id, id, token),
      db
        .prepare('DELETE FROM progress_transfers WHERE learner_id=? AND transfer_id=?')
        .bind(id, token),
    ]);
    return writes[0].meta.changes === 1 ? json({ restored: true }) : fail('changed', 409);
  }
  if (
    !exact(body, ['previous', 'changes']) ||
    !(body.previous === null || uuid(body.previous)) ||
    !record(body.changes) ||
    !Object.keys(body.changes).length
  )
    return fail('payload', 400);
  const checks = [],
    params = [],
    entries = [];
  for (const [kind, row] of Object.entries(body.changes)) {
    if (
      !Object.hasOwn(limits, kind) ||
      !exact(row, ['revision', 'data']) ||
      !Number.isSafeInteger(row.revision) ||
      row.revision < 0 ||
      !validDocument(kind, row.data, { hanzi, bank })
    )
      return fail('payload', 400);
    checks.push('COALESCE((SELECT revision FROM progress WHERE learner_id=? AND kind=?),0)=?');
    params.push(id, kind, row.revision);
    // Backups are editable. Keep historical scores, but only verify them when
    // the answer key and score can be independently confirmed by this server.
    if (kind === 'exams') {
      for (const attempt of row.data.history) {
        const key = answerSnapshot(attempt.ids, bank);
        const historical =
          attempt.answerKey && !attempt.answerKey.every((value, i) => value === key[i]);
        const score = summarize({ ...attempt, answerKey: undefined }, bank).correct;
        if (attempt.score === undefined)
          attempt.score = historical ? summarize(attempt, bank).correct : score;
        attempt.verified = !historical && attempt.score === score;
      }
      for (const draft of [row.data.active, ...(row.data.drafts ?? [])].filter(Boolean)) {
        delete draft.verified;
        delete draft.score;
      }
      if (!validDocument(kind, row.data, { hanzi, bank })) return fail('payload', 400);
    }
    entries.push([
      kind,
      row.revision,
      kind === 'exams' ? examMarker(row.data, token) : storeContent(kind, row.data, bank),
    ]);
  }
  // D1 and SQLite evaluate the guard and all snapshots/writes in one batch.
  // Checking the previous backup also prevents two disjoint imports racing.
  const statements = [
    db
      .prepare(
        `INSERT INTO progress_transfers (learner_id,transfer_id)
      SELECT ?,? WHERE (SELECT transfer_id FROM progress_transfers WHERE learner_id=?) IS ?
      AND ${checks.join(' AND ')}
      ON CONFLICT(learner_id) DO UPDATE SET transfer_id=excluded.transfer_id,created_at=unixepoch()`,
      )
      .bind(id, token, id, body.previous, ...params),
    db.prepare(`DELETE FROM progress_snapshots WHERE learner_id=? AND ${gate}`).bind(id, id, token),
    db
      .prepare(`DELETE FROM exam_attempt_snapshots WHERE learner_id=? AND ${gate}`)
      .bind(id, id, token),
  ];
  if (Object.hasOwn(body.changes, 'exams')) {
    statements.push(
      db
        .prepare(
          `INSERT INTO exam_attempt_snapshots (learner_id,attempt_id,position,content)
      SELECT learner_id,attempt_id,position,content FROM exam_attempts
      WHERE learner_id=? AND ${gate}`,
        )
        .bind(id, id, token),
    );
  }

  for (const [kind, revision, content] of entries) {
    statements.push(
      db
        .prepare(
          `INSERT INTO progress_snapshots (learner_id,kind,after_revision,previous_content)
       SELECT ?,?,?,COALESCE((SELECT content FROM progress WHERE learner_id=? AND kind=?),'null')
       WHERE ${gate}`,
        )
        .bind(id, kind, revision + 1, id, kind, id, token),
      db
        .prepare(
          `INSERT INTO progress (learner_id,kind,revision,content)
       SELECT ?,?,?,? WHERE ${gate} ON CONFLICT(learner_id,kind) DO UPDATE
       SET revision=excluded.revision,content=excluded.content,updated_at=unixepoch()`,
        )
        .bind(id, kind, revision + 1, content, id, token),
    );
    if (kind === 'exams')
      statements.push(
        ...replaceAttempts(db, id, body.changes.exams.data.history, gate, [id, token]),
      );
  }
  const writes = await db.batch(statements);
  return writes[0].meta.changes === 1
    ? json({ id: token, count: entries.length }, 201)
    : fail('changed', 409);
}
