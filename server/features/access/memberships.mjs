export const enabled = (env) => env.MEW_MEMBERSHIPS === '1';
export function roles(env, ns) {
  const owner = !!ns && env.MEW_ADMIN_NAMESPACE === ns;
  const editor = !!ns && env.MEW_EDITOR_NAMESPACE === ns;
  const reviewer = !!ns && env.MEW_REVIEWER_NAMESPACE === ns;
  // Separate publication is opt-in for older deployments. Overlapping assignments fail closed.
  const split = !!env.MEW_REVIEWER_NAMESPACE;
  return {
    owner,
    edit: owner || editor,
    publish: split ? reviewer && !editor && !owner : owner,
    split,
  };
}
const free = { plus: false, revision: 0, expiresAt: null };
export async function membership(db, id, env) {
  if (!enabled(env)) return free;
  const row = await db
    .prepare(
      'SELECT revision, expires_at AS expiresAt,expires_at>unixepoch() AS active FROM memberships WHERE learner_id=?',
    )
    .bind(id)
    .first();
  return row
    ? { plus: !!row.active, revision: row.revision, expiresAt: row.expiresAt || null }
    : free;
}
export async function handleMembership({
  request,
  url,
  account,
  id,
  env,
  db,
  json,
  fail,
  parseBody,
}) {
  if (!enabled(env)) return fail('disabled', 404);
  if (!roles(env, account.namespace).owner) return fail('forbidden', 403);
  if (request.method !== 'POST' || url.search) return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return fail('origin', 403);
  const body = await parseBody(request, 800);
  if (
    !body ||
    typeof body.namespace !== 'string' ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(body.namespace)
  )
    return fail('payload', 400);
  const { namespace, revision, action, days } = body;
  if (
    !['lookup', 'grant', 'revoke'].includes(action) ||
    Object.keys(body).length !== { lookup: 2, grant: 4, revoke: 3 }[action] ||
    (action !== 'lookup' && (!Number.isSafeInteger(revision) || revision < 0)) ||
    (action === 'grant' && (!Number.isInteger(days) || days < 1 || days > 365))
  )
    return fail('payload', 400);
  const user = await db
    .prepare('SELECT learner_id AS target FROM learners WHERE namespace=?')
    .bind(namespace)
    .first();
  if (!user) return fail('not_found', 404);
  const target = user.target;
  const state = await membership(db, target, env);
  if (action === 'lookup') return json(state);
  if (state.revision !== revision || (action === 'grant') === state.plus)
    return fail('conflict', 409);
  const change = crypto.randomUUID();
  const ttl = action === 'grant' ? days * 86400 : 0;
  const update = !revision
    ? db
        .prepare(
          'INSERT OR IGNORE INTO memberships(learner_id,revision,expires_at,change_id) VALUES(?,1,unixepoch()+?,?)',
        )
        .bind(target, ttl, change)
    : db
        .prepare(
          'UPDATE memberships SET revision=revision+1,expires_at=CASE WHEN ?=0 THEN 0 ELSE unixepoch()+? END,change_id=? WHERE learner_id=? AND revision=?',
        )
        .bind(ttl, ttl, change, target, revision);
  const record = db
    .prepare(
      `INSERT INTO membership_events(learner_id,revision,actor,action,expires_at)
  SELECT learner_id,revision,?,?,expires_at FROM memberships WHERE learner_id=? AND change_id=?`,
    )
    .bind(id, action, target, change);
  const [r] = await db.batch([update, record]);
  if (r.meta.changes !== 1) return fail('conflict', 409);
  return json(await membership(db, target, env));
}
