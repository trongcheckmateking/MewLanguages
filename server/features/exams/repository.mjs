import { readStored } from '../../../dist/client/features/exams/exam-storage.mjs';
import { examMetadata } from '../../../dist/client/features/account/transfer-model.mjs';

const kind = 'exams';
const marker = 'exam-rows-2';
const encoder = new TextEncoder();
const maxChunk = 200_000;

export function readExamRows(content, attempts) {
  const value = readStored(kind, content);
  if (!Array.isArray(value) || value[0] !== marker) return value;
  return { ...value[1], history: attempts };
}

function parseRows(rows, preview) {
  const attempts = rows
    .filter((row) => row.position !== null)
    .sort((a, b) => a.position - b.position)
    .map((row) => JSON.parse(row.content));
  return Object.fromEntries(
    rows
      .filter((row) => row.position === null)
      .map((row) => [
        row.kind,
        {
          revision: row.revision,
          data:
            row.kind === kind
              ? readExamRows(row.content, attempts)
              : readStored(row.kind, row.content),
          ...(preview && row.kind === kind && JSON.parse(row.content)?.[0] === marker
            ? { historyIncomplete: true }
            : {}),
        },
      ]),
  );
}

// One SQL statement reads the revision and the matching attempts consistently.
export async function loadProgress(db, learner, selected = null, preview = false) {
  let results;
  try {
    ({ results } = await db
      .prepare(
        `
      SELECT kind, revision, content, NULL AS position FROM progress
        WHERE learner_id=? AND (? IS NULL OR kind=?)
      UNION ALL SELECT 'exams', NULL, content, position FROM exam_attempts
        WHERE learner_id=? AND (? IS NULL OR ?='exams') AND (?=0 OR position=0)
    `,
      )
      .bind(learner, selected, selected, learner, selected, selected, Number(preview))
      .all());
  } catch (error) {
    if (!/no such table:\s*exam_attempts\b/i.test(String(error?.message))) throw error;
    // An old deployment schema can still serve its legacy documents. Do not
    // manufacture an empty history if a row marker exists without its table.
    ({ results } = await db
      .prepare(
        `
      SELECT kind, revision, content, NULL AS position FROM progress
      WHERE learner_id=? AND (? IS NULL OR kind=?)
    `,
      )
      .bind(learner, selected, selected)
      .all());
    if (results.some((row) => row.kind === kind && JSON.parse(row.content)?.[0] === marker))
      throw error;
  }
  return parseRows(results, preview);
}

export async function examHistoryPage(db, learner, revision, offset) {
  const size = 32;
  const { results } = await db
    .prepare(
      `
    WITH current AS (
      SELECT revision FROM progress
      WHERE learner_id=? AND kind='exams' AND revision=? AND json_extract(content,'$[0]')=?
    )
    SELECT NULL AS position,NULL AS content FROM current
    UNION ALL SELECT position,content FROM exam_attempts,current
      WHERE learner_id=? AND position BETWEEN ? AND ?
  `,
    )
    .bind(learner, revision, marker, learner, offset, offset + size)
    .all();
  if (!results.some((row) => row.position === null)) return null;
  const rows = results
    .filter((row) => row.position !== null)
    .sort((a, b) => a.position - b.position);
  return {
    items: rows.slice(0, size).map((row) => JSON.parse(row.content)),
    next: rows.length > size ? offset + size : null,
  };
}

export const examMarker = (value, token) => JSON.stringify([marker, examMetadata(value), token]);

function attemptChunks(history) {
  let chunk = [],
    length = 2;
  const chunks = [];
  history.forEach((a, position) => {
    const row = JSON.stringify([a.id, position, a]);
    const bytes = encoder.encode(row).length + 1;
    if (chunk.length && length + bytes > maxChunk) {
      chunks.push('[' + chunk.join(',') + ']');
      chunk = [];
      length = 2;
    }
    chunk.push(row);
    length += bytes;
  });
  if (chunk.length) chunks.push('[' + chunk.join(',') + ']');
  return chunks;
}

// Gate all writes on the revision/transfer update in the same atomic batch.
// Chunk bind values so the old single-row storage maximum does not reappear.
export function replaceAttempts(db, learner, history, gate, gateArgs) {
  return [
    db
      .prepare(
        `DELETE FROM exam_attempts WHERE learner_id=? AND ${gate}
      AND attempt_id NOT IN (SELECT value FROM json_each(?))`,
      )
      .bind(learner, ...gateArgs, JSON.stringify(history.map((attempt) => attempt.id))),
    ...attemptChunks(history).map((chunk) =>
      db
        .prepare(
          `
      INSERT INTO exam_attempts (learner_id, attempt_id, position, content)
      SELECT ?, json_extract(value,'$[0]'), json_extract(value,'$[1]'), value->'$[2]'
      FROM json_each(?) WHERE ${gate}
      ON CONFLICT(learner_id,attempt_id) DO UPDATE SET
        position=excluded.position,content=excluded.content
      WHERE position<>excluded.position OR content<>excluded.content
    `,
        )
        .bind(learner, chunk, ...gateArgs),
    ),
  ];
}

export async function writeExamDocument(db, learner, revision, data) {
  const token = crypto.randomUUID();
  const content = examMarker(data, token);
  const gate =
    "EXISTS(SELECT 1 FROM progress WHERE learner_id=? AND kind='exams' AND json_extract(content,'$[2]')=?)";
  const ret = await db.batch([
    revision === 0
      ? db
          .prepare(
            "INSERT OR IGNORE INTO progress (learner_id,kind,revision,content) VALUES (?,'exams',1,?)",
          )
          .bind(learner, content)
      : db
          .prepare(
            "UPDATE progress SET revision=revision+1,content=?,updated_at=unixepoch() WHERE learner_id=? AND kind='exams' AND revision=?",
          )
          .bind(content, learner, revision),
    ...replaceAttempts(db, learner, data.history, gate, [learner, token]),
  ]);
  return ret[0].meta.changes === 1;
}
// PATCH prepends new submissions and updates the draft without retransmitting prior attempts.
// The random gate isolates overlapping batches. The separate digest detects a lost HTTP reply.
export async function prependAttempts(db, learner, revision, data, digest) {
  const nonce = crypto.randomUUID();
  const payload = JSON.stringify([marker, examMetadata(data), nonce, digest]);
  const ids = [...data.history, ...(data.drafts ?? []), ...(data.active ? [data.active] : [])].map(
    (a) => a.id,
  );
  const gate =
    "EXISTS (SELECT 1 FROM progress WHERE learner_id=? AND kind='exams' AND json_extract(content,'$[2]')=?)";
  const writes = [
    db
      .prepare(
        `UPDATE progress SET revision=revision+1, content=?,updated_at=unixepoch()
   WHERE learner_id=? AND kind='exams' AND revision=? AND json_extract(content,'$[0]')=?
   AND NOT EXISTS (SELECT 1 FROM exam_attempts WHERE learner_id=? AND position>=?)
   AND NOT EXISTS (SELECT 1 FROM json_each(?) j JOIN exam_attempts e ON e.learner_id=? AND e.attempt_id=j.value)`,
      )
      .bind(
        payload,
        learner,
        revision,
        marker,
        learner,
        100000 - data.history.length,
        JSON.stringify(ids),
        learner,
      ),
  ];
  if (data.history.length) {
    writes.push(
      db
        .prepare(`UPDATE exam_attempts SET position=position+? WHERE learner_id=? AND ${gate}`)
        .bind(data.history.length, learner, learner, nonce),
    );
    for (const chunk of attemptChunks(data.history)) {
      writes.push(
        db
          .prepare(
            `INSERT INTO exam_attempts(learner_id,attempt_id,position,content)
      SELECT ?, json_extract(value,'$[0]'), json_extract(value,'$[1]'), value->'$[2]'
      FROM json_each(?) WHERE ${gate}`,
          )
          .bind(learner, chunk, learner, nonce),
      );
    }
  }
  const [written] = await db.batch(writes);
  if (written.meta.changes === 1) return true;
  const replay = await db
    .prepare(
      `SELECT 1 AS ok FROM progress WHERE learner_id=? AND kind='exams' AND revision=?
   AND json_extract(content,'$[3]')=?`,
    )
    .bind(learner, revision + 1, digest)
    .first();
  return !!replay;
}
