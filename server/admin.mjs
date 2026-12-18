import { roles } from './features/access/memberships.mjs';
import {
  checkEditorial,
  editorialTransition,
  exact,
  inCourse,
  normalized,
  stageText,
} from '../dist/client/features/editorial/admin-model.mjs';
import { validTrack } from '../dist/client/goals-model.mjs';

const uuid = (x) =>
  typeof x === 'string' &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(x);
const validVersion = (x) => Number.isSafeInteger(x) && x > 0;
const fields =
  'id,track,level,version,status,live_version AS liveVersion,updated_at AS updatedAt,body';
const unpack = ({ body, ...row }) => ({ ...row, question: JSON.parse(body) });
const params = (url, allowed) =>
  [...url.searchParams.keys()].every(
    (k) => allowed.includes(k) && url.searchParams.getAll(k).length === 1,
  );
const offset = (url) => url.searchParams.get('offset') ?? '0';
const validOffset = (n) => /^(0|[1-9]\d{0,6})$/.test(n);
const page = (list, size, start) => ({
  items: list.slice(0, size),
  nextOffset: list.length > size ? Number(start) + size : null,
});

// Use an explicit projection from the published revision. A newer draft,
// editorial notes, actor identifiers and other operational fields stay private.
export async function handlePublished({ request, db, url, json, fail }) {
  if (url.pathname !== '/api/content') return fail('route', 404);
  if (request.method !== 'GET') return fail('method', 405);
  const q = url.searchParams,
    track = q.get('track'),
    level = q.get('level'),
    start = offset(url);
  if (!params(url, ['track', 'level', 'offset']) || !inCourse(track, level) || !validOffset(start))
    return fail('filter', 400);
  const { results } = await db
    .prepare(
      `SELECT q.id,v.version,v.content
   FROM admin_questions q JOIN admin_question_versions v
   ON v.item_id=q.id AND v.version=q.live_version AND v.status='published'
   WHERE q.track=? AND q.level=? AND q.live_version IS NOT NULL
   ORDER BY q.id LIMIT 21 OFFSET ?`,
    )
    .bind(track, level, Number(start))
    .all();
  return json(
    page(
      results.map(({ id, version, content }) => {
        const { prompt, choices, answer, explanation } = JSON.parse(content);
        return { id, version, track, level, prompt, choices, answer, explanation };
      }),
      20,
      start,
    ),
  );
}

async function readAdmin({ db, url, json, fail, account, env }) {
  const rights = roles(env, account.namespace);
  const q = url.searchParams,
    start = offset(url);
  if (!validOffset(start)) return fail('filter', 400);
  if (q.has('id')) {
    const id = q.get('id');
    if (!params(url, ['id', 'offset']) || !uuid(id)) return fail('filter', 400);
    const head = await db
      .prepare('SELECT ' + fields + ' FROM admin_questions WHERE id=?')
      .bind(id)
      .first();
    if (!head) return fail('not_found', 404);
    const { results } = await db
      .prepare(
        `SELECT version,status,action,changed_at AS changedAt,content AS body
     FROM admin_question_versions WHERE item_id=? AND version<=? ORDER BY version DESC LIMIT 11 OFFSET ?`,
      )
      .bind(id, head.version, Number(start))
      .all();
    return json({ rights, current: unpack(head), ...page(results.map(unpack), 10, start) });
  }
  const track = q.get('track'),
    level = q.get('level'),
    status = q.get('status');
  if (
    !params(url, ['track', 'level', 'status', 'offset']) ||
    (track !== null && !validTrack(track)) ||
    (level !== null && !inCourse(track, level)) ||
    (status !== null && !Object.hasOwn(stageText, status))
  )
    return fail('filter', 400);
  const filters = [
    ['track', track],
    ['level', level],
    ['status', status],
  ].filter(([, v]) => v !== null);
  const where = filters.length ? ' WHERE ' + filters.map(([k]) => k + '=?').join(' AND ') : '';
  const { results } = await db
    .prepare(
      'SELECT ' +
        fields +
        ' FROM admin_questions' +
        where +
        ' ORDER BY updated_at DESC,id LIMIT 13 OFFSET ?',
    )
    .bind(...filters.map(([, v]) => v), Number(start))
    .all();
  const metrics = await db
    .prepare(
      `SELECT
    (SELECT count(*) FROM admin_questions WHERE status='draft') AS drafts,
    (SELECT count(*) FROM admin_questions WHERE status='review') AS waiting,
    (SELECT count(*) FROM admin_questions WHERE status='review' AND updated_at<unixepoch()-7*86400) AS overdue,
    (SELECT count(*) FROM admin_questions WHERE live_version IS NOT NULL) AS visible,
    (SELECT count(*) FROM learner_reports WHERE category='lesson' AND status<>'resolved') AS issues,
    (SELECT coalesce(sum(calls),0) FROM ai_usage WHERE day=date('now')) AS calls,
    (SELECT coalesce(sum(calls),0) FROM ai_usage WHERE day=date('now') AND owner='!failed') AS failed`,
    )
    .bind()
    .first();
  const coverage = await db
    .prepare(
      `SELECT track,level,count(*) AS total FROM admin_questions
    WHERE live_version IS NOT NULL GROUP BY track,level ORDER BY track,level`,
    )
    .bind()
    .all();
  return json({
    rights,
    metrics,
    coverage: coverage.results,
    ...page(results.map(unpack), 12, start),
  });
}

async function writeAdmin({ db, id: actor, request, json, fail, parseBody, env, account }) {
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    return fail('origin', 403);
  let over = false;
  const body = await parseBody(request, 16500, () => {
    over = true;
  });
  if (over) return fail('size', 413);
  const action = body?.action;
  const creating = action === 'create',
    saving = action === 'save';
  const fieldsNeeded = creating ? ['action', 'question'] : ['action', 'id', 'version'];
  if (saving) fieldsNeeded.push('question');
  if (action === 'review') fieldsNeeded.push('confirmed');
  if (
    !['create', 'save', 'review', 'publish', 'unpublish'].includes(action) ||
    !exact(body, fieldsNeeded) ||
    (!creating && (!uuid(body.id) || !validVersion(body.version))) ||
    (action === 'review' && body.confirmed !== true)
  )
    return fail('payload', 400);

  const rights = roles(env, account.namespace);
  if (
    action === 'publish'
      ? !rights.publish
      : action === 'unpublish'
        ? !(rights.owner || rights.publish)
        : !rights.edit
  )
    return fail('forbidden', 403);
  const id = creating ? crypto.randomUUID() : body.id;
  if (action === 'publish' && rights.split) {
    const prior = await db
      .prepare(
        "SELECT 1 AS same FROM admin_question_versions WHERE item_id=? AND actor_key=? AND action IN ('create','save','review') LIMIT 1",
      )
      .bind(id, actor)
      .first();
    if (prior) return fail('independent_review', 403);
  }
  const current = creating
    ? null
    : await db
        .prepare('SELECT ' + fields + ' FROM admin_questions WHERE id=?')
        .bind(id)
        .first();
  if (!creating && !current) return fail('not_found', 404);
  if (current && current.version !== body.version) return fail('conflict', 409);
  const transition = creating
    ? { status: 'draft', liveVersion: null }
    : editorialTransition(current, action);
  if (!transition) return fail('transition', 409);
  const { value: question } = checkEditorial(
    creating || saving ? body.question : JSON.parse(current.body),
  );
  if (
    !question ||
    (current && (question.track !== current.track || question.level !== current.level))
  )
    return fail('payload', 400);
  const encoded = JSON.stringify(question),
    promptKey = normalized(question.prompt);
  if (saving && encoded === current.body) return fail('unchanged', 409);
  const change = crypto.randomUUID(),
    version = creating ? 1 : current.version + 1;
  const { status, liveVersion } = transition;
  const write = creating
    ? db
        .prepare(
          `INSERT OR IGNORE INTO admin_questions
      (id,track,level,version,status,body,prompt_key,change_id) VALUES(?,?,?,1,'draft',?,?,?)`,
        )
        .bind(id, question.track, question.level, encoded, promptKey, change)
    : db
        .prepare(
          `UPDATE OR IGNORE admin_questions SET version=version+1,status=?,body=?,prompt_key=?,
      live_version=?,live_key=CASE WHEN ? IS NULL THEN NULL WHEN ?='published' THEN ? ELSE live_key END,
      updated_at=unixepoch(),change_id=? WHERE id=? AND version=?`,
        )
        .bind(
          status,
          encoded,
          promptKey,
          liveVersion,
          liveVersion,
          status,
          promptKey,
          change,
          id,
          current.version,
        );

  // The nonce ensures that a losing edit cannot leave an audit record.
  // SQLite and D1 commit these statements together, or roll them both back.
  const audit = db
    .prepare(
      `INSERT INTO admin_question_versions
      (item_id,version,action,status,actor_key,content,changed_at)
      SELECT id,version,?,status,?,body,updated_at FROM admin_questions WHERE change_id=?`,
    )
    .bind(action, actor, change);
  const [updated] = await db.batch([write, audit]);
  if (updated.meta.changes !== 1) {
    if (!creating) {
      const now = await db
        .prepare('SELECT version FROM admin_questions WHERE id=?')
        .bind(id)
        .first();
      if (now?.version !== current.version) return fail('conflict', 409);
    }
    return fail('duplicate', 409);
  }
  return json({ id, version, status, liveVersion }, creating ? 201 : 200);
}

export async function handleAdmin(ctx) {
  const { request, url, env, account, id, fail } = ctx;
  if (url.pathname !== '/api/admin/content') return fail('route', 404);
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail('origin', 403);
  if (
    !id ||
    !account?.namespace ||
    !(roles(env, account.namespace).edit || roles(env, account.namespace).publish) ||
    request.headers.get('x-mochi-learner') !== account.namespace
  )
    return fail('forbidden', 403);
  if (request.method === 'GET') return readAdmin(ctx);
  if (request.method !== 'POST') return fail('method', 405);
  if (url.search) return fail('filter', 400);
  return writeAdmin(ctx);
}
