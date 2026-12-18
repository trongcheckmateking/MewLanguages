import { roles, enabled } from './memberships.mjs';

// Never persist the mailbox or display name. Namespace is the stable support identifier.
export function emailHint(value) {
  if (
    typeof value !== 'string' ||
    value.length > 254 ||
    !/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]+$/i.test(value)
  )
    return null;
  const [user, domain] = value.toLowerCase().split('@');
  return user[0] + '•••@' + domain[0] + '•••.' + domain.split('.').at(-1);
}
export async function touchAccount(db, id, account, identity) {
  if (!identity && !account?.stale) return;
  const provider = identity?.provider || null;
  const hint = emailHint(identity?.email);
  if (
    !account?.stale &&
    (!provider || provider === account.provider) &&
    (!hint || hint === account.hint)
  )
    return;
  await db
    .prepare(
      `INSERT INTO account_access(learner_id,provider,email_hint,last_seen) VALUES (?,?,?,unixepoch())
 ON CONFLICT(learner_id) DO UPDATE SET last_seen=unixepoch(),provider=coalesce(excluded.provider,provider),
 email_hint=coalesce(excluded.email_hint,email_hint) WHERE suspended=0`,
    )
    .bind(id, provider, hint)
    .run();
}
export function accountLookup(db, id) {
  return db
    .prepare(
      `SELECT l.namespace, a.suspended, a.provider, a.email_hint AS hint,
 coalesce(a.last_seen,0)<unixepoch()-900 AS stale FROM learners l LEFT JOIN account_access a USING(learner_id)
 WHERE l.learner_id=?`,
    )
    .bind(id)
    .first();
}
const size = 20;
const base = ` FROM learners l LEFT JOIN account_access a USING(learner_id) LEFT JOIN memberships m USING(learner_id) `;
const fields = `SELECT l.namespace AS code,l.created_at AS createdAt,a.provider,a.email_hint AS hint,a.last_seen AS seen,
 coalesce(a.suspended,0) AS suspended,coalesce(a.revision,0) AS revision,
 coalesce(m.revision,0) AS planRevision,coalesce(m.expires_at,0) AS expiresAt,coalesce(m.expires_at>unixepoch(),0) AS plus `;
const filters = {
  all: '1',
  active: 'coalesce(a.suspended,0)=0',
  suspended: 'a.suspended=1',
  plus: 'm.expires_at>unixepoch()',
};
function present(row, env) {
  const { owner, edit, publish } = roles(env, row.code);
  return {
    ...row,
    suspended: !!row.suspended,
    plus: enabled(env) && !!row.plus,
    role: owner ? 'owner' : edit ? 'editor' : publish ? 'reviewer' : 'learner',
  };
}
const codePattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const exact = (v, keys) =>
  Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
export async function handleUsers({ request, url, account, id, env, db, json, fail, parseBody }) {
  if (!roles(env, account.namespace).owner) return fail('forbidden', 403);
  if (request.method !== 'POST' || url.search) return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return fail('origin', 403);
  const body = await parseBody(request, 1024);
  if (!body || typeof body.action !== 'string') return fail('payload', 400);
  if (body.action === 'list') {
    const { q, filter, offset } = body;
    if (
      !exact(body, ['action', 'q', 'filter', 'offset']) ||
      typeof q !== 'string' ||
      !/^[a-f0-9-]{0,36}$/i.test(q) ||
      typeof filter !== 'string' ||
      !Object.hasOwn(filters, filter) ||
      (!enabled(env) && filter === 'plus') ||
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 1000000 ||
      offset % size !== 0
    )
      return fail('payload', 400);
    const where = base + ' WHERE ' + filters[filter] + (q ? ' AND l.namespace GLOB ?' : '');
    const args = q ? [q.toLowerCase() + '*'] : [];
    const [totals, result] = await Promise.all([
      db
        .prepare(
          `SELECT count(*) AS total,coalesce(sum(a.suspended),0) AS suspended,
     coalesce(sum(a.last_seen>=unixepoch()-604800),0) AS recent` + base,
        )
        .bind()
        .first(),
      db
        .prepare(fields + where + ' ORDER BY l.created_at DESC,l.namespace LIMIT ? OFFSET ?')
        .bind(...args, size + 1, offset)
        .all(),
    ]);
    return json({
      totals,
      plans: enabled(env),
      items: result.results.slice(0, size).map((row) => present(row, env)),
      next: result.results.length > size ? offset + size : null,
      offset,
    });
  }
  const { action, code, revision, reason } = body;
  if (typeof code !== 'string' || !codePattern.test(code)) return fail('payload', 400);
  const row = await db
    .prepare(fields + ',l.learner_id AS target' + base + ' WHERE l.namespace=?')
    .bind(code)
    .first();
  if (!row) return fail('missing', 404);
  const { target, ...entry } = row;
  const user = present(entry, env);
  if (action === 'detail' && exact(body, ['action', 'code'])) {
    const stats = await db
      .prepare(
        `SELECT count(*) AS groups,max(updated_at) AS updated,
  (SELECT count(*) FROM exam_attempts WHERE learner_id=?) AS attempts,
  (SELECT coalesce(sum(calls),0) FROM ai_usage WHERE owner=? AND day=date('now')) AS calls
  FROM progress WHERE learner_id=? AND content<>'null'`,
      )
      .bind(target, target, target)
      .first();
    const events = await db
      .prepare(
        `SELECT action,reason,created_at AS at,revision FROM access_events WHERE learner_id=?
  UNION ALL SELECT action,NULL,created_at,revision FROM membership_events WHERE learner_id=? ORDER BY at DESC,revision DESC LIMIT 12`,
      )
      .bind(target, target)
      .all();
    return json({ user, stats, events: events.results, plans: enabled(env) });
  }
  if (
    !['suspend', 'resume'].includes(action) ||
    !exact(body, ['action', 'code', 'revision', 'reason']) ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    (action === 'suspend'
      ? !['security', 'request', 'abuse'].includes(reason)
      : reason !== 'resolved')
  )
    return fail('payload', 400);
  if (id === target || user.role !== 'learner') return fail('protected', 403);
  const suspend = action === 'suspend' ? 1 : 0;
  if (row.suspended === suspend || row.revision !== revision) return fail('conflict', 409);
  const nonce = crypto.randomUUID();
  const statements = [
    db.prepare('INSERT OR IGNORE INTO account_access(learner_id) VALUES(?)').bind(target),
    db
      .prepare(
        `UPDATE account_access SET suspended=?,revision=revision+1,change_id=? WHERE learner_id=? AND revision=? AND suspended<>?`,
      )
      .bind(suspend, nonce, target, revision, suspend),
    db
      .prepare(
        `INSERT INTO access_events(learner_id,revision,actor,action,reason)
 SELECT learner_id,revision,?,?,? FROM account_access WHERE learner_id=? AND change_id=?`,
      )
      .bind(id, action, reason, target, nonce),
  ];
  // Local sessions are part of the same SQLite transaction. Hosted sign-in is owned by Sites.
  if (suspend && env.selfHostedSessions === true)
    statements.push(
      db
        .prepare(
          `DELETE FROM auth_sessions WHERE learner_id=?
 AND EXISTS(SELECT 1 FROM account_access WHERE learner_id=? AND change_id=?)`,
        )
        .bind(target, target, nonce),
    );
  const [, write] = await db.batch(statements);
  if (write.meta.changes !== 1) return fail('conflict', 409);
  return json({ code, revision: revision + 1, suspended: !!suspend });
}
