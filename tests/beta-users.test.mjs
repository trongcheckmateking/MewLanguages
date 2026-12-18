import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { createAuth } from '../scripts/supabase.mjs';
import worker, { handleApi } from '../dist/server/index.js';
const origin = 'https://mew.example';
const query = { action: 'list', filter: 'all', offset: 0, q: '' };
async function setup(t) {
  const { binding, db } = openDatabase();
  t.after(() => db.close());
  const env = { MEW_MEMBERSHIPS: '1' };
  const codes = {};
  async function call(who, path = 'me', body, headers = {}) {
    return handleApi(
      new Request(origin + '/api/' + path, {
        method: body ? 'POST' : 'GET',
        headers: {
          origin,
          'content-type': 'application/json',
          'x-mochi-learner': codes[who] || '',
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      }),
      binding,
      who,
      env,
    );
  }
  const users = (body, who = 'owner', headers) => call(who, 'admin/users', body, headers);
  for (const who of ['owner', 'editor', 'user', 'peer'])
    codes[who] = (await (await call(who)).json()).namespace;
  env.MEW_ADMIN_NAMESPACE = codes.owner;
  env.MEW_EDITOR_NAMESPACE = codes.editor;
  const action = { action: 'suspend', code: codes.user, revision: 0, reason: 'security' };
  const learner = (who) =>
    db.prepare('SELECT learner_id FROM learners WHERE namespace=?').get(codes[who]).learner_id;
  return { users, call, env, codes, action, db, binding, learner };
}
test('user directory enforces owner, namespace and origin, with bounded stable pages', async (t) => {
  const { users, call, codes } = await setup(t);
  for (const who of ['editor', 'user', 'peer']) assert.equal((await users(query, who)).status, 403);
  assert.equal((await users(query, null)).status, 401);
  assert.equal((await users(query, 'owner', { 'x-mochi-learner': codes.editor })).status, 403);
  assert.equal((await users(query, 'owner', { origin: 'https://other.invalid' })).status, 403);
  for (const invalid of [
    { filter: '__proto__' },
    { filter: 'constructor' },
    { q: '%' },
    { q: '*' },
    { offset: -1 },
    { offset: 1 },
    { extra: 1 },
  ])
    assert.equal((await users({ ...query, ...invalid })).status, 400);
  for (let i = 0; i < 21; i++) await call('sample' + i);
  const page = await (await users(query)).json();
  assert.equal(page.items.length, 20);
  assert.equal(page.next, 20);
  assert.equal(page.totals.total, 25);
  const rest = await (await users({ ...query, offset: page.next })).json();
  assert.equal(rest.next, null);
  assert.equal(new Set([...page.items, ...rest.items].map((r) => r.code)).size, 25);
  const data = await (await users({ ...query, q: codes.peer.slice(0, 20).toUpperCase() })).json();
  assert.deepEqual(
    data.items.map((u) => u.code),
    [codes.peer],
  );
});
test('trusted identity is masked, account stats never expose private content, session or actor IDs', async (t) => {
  const { binding, db, users, codes, learner } = await setup(t);
  const mail = 'newperson@example.org';
  const r = await worker.fetch(
    new Request(origin + '/api/me', {
      headers: { 'oai-authenticated-user-id': 'user', 'oai-authenticated-user-email': mail },
    }),
    { DB: binding },
  );
  assert.equal((await r.json()).namespace, codes.user);
  db.prepare("INSERT INTO progress (learner_id,kind,revision,content) VALUES(?,'study',1,?)").run(
    learner('user'),
    JSON.stringify({ private: 'private-contents' }),
  );
  const detail = await (await users({ action: 'detail', code: codes.user })).json();
  assert.equal(detail.user.hint, 'n•••@e•••.org');
  assert.equal(detail.user.provider, 'chatgpt');
  assert.equal(detail.stats.groups, 1);
  assert.ok(!JSON.stringify(detail).includes(learner('user')));
  assert.doesNotMatch(JSON.stringify(detail), /example.org|newperson|private-contents/);
  assert.doesNotMatch(
    JSON.stringify(db.prepare('SELECT * FROM account_access').all()),
    /example.org|newperson/,
  );
});
test('suspending a learner revokes local sessions, blocks private routes and preserves progress on resume', async (t) => {
  const { users, call, db, codes, action, env, learner } = await setup(t);
  createAuth(db, origin, 'https://auth.example', 'sb_publishable_test');
  env.selfHostedSessions = true;
  for (const who of ['user', 'peer'])
    db.prepare(
      'INSERT INTO auth_sessions(hash,principal,expires,learner_id) VALUES(?,?,unixepoch()+600,?)',
    ).run('fake' + who, who, learner(who));
  db.prepare(
    "INSERT INTO progress (learner_id,kind,revision,content) VALUES(?,'study',1,'{}')",
  ).run(learner('user'));
  for (const who of ['editor', 'owner'])
    assert.equal((await users({ ...action, code: codes[who] })).status, 403);
  const pair = await Promise.all([users(action), users(action)]);
  assert.deepEqual(pair.map((r) => r.status).sort(), [200, 409]);
  assert.equal(db.prepare('SELECT count(*) AS n FROM access_events').get().n, 1);
  assert.deepEqual(
    db
      .prepare('SELECT principal FROM auth_sessions')
      .all()
      .map((r) => r.principal),
    ['peer'],
  );
  assert.deepEqual(await (await call('user')).json(), { signedIn: false, suspended: true });
  for (const path of [
    'account/overview',
    'reports',
    'mentor',
    'progress/exams',
    'transfers',
    'grade/ai',
    'community',
    'account/voice/1',
    'admin/users',
  ]) {
    const result = await call('user', path, {});
    assert.equal(result.status, 403);
    assert.equal((await result.json()).error, 'suspended');
  }
  assert.equal((await (await users({ ...query, filter: 'suspended' })).json()).items.length, 1);
  assert.equal(
    (await users({ ...action, action: 'resume', reason: 'resolved', revision: 1 })).status,
    200,
  );
  const detail = await (await users({ action: 'detail', code: codes.user })).json();
  assert.deepEqual(
    detail.events.map((e) => e.action),
    ['resume', 'suspend'],
  );
  assert.equal((await (await call('user')).json()).docs.study.revision, 1);
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n, 1);
});
test('failed audit rolls back suspension and access remains active', async (t) => {
  const { db, users, action, call } = await setup(t);
  db.exec(
    "CREATE TRIGGER deny_change BEFORE INSERT ON access_events BEGIN SELECT RAISE(ABORT,'deny'); END",
  );
  await assert.rejects(users(action), /deny/);
  assert.equal((await (await call('user')).json()).signedIn, true);
});
test('directory escapes display text, protects privileged records and shows only allowed controls', async (t) => {
  const { users, codes } = await setup(t);
  globalThis.document = {
    addEventListener() {},
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  globalThis.window = { addEventListener() {} };
  const { renderDirectory, renderDetails } = await import(
    '../dist/client/features/access/users.js'
  );
  const info = await (await users({ action: 'detail', code: codes.user })).json();
  info.user.hint = '<img onerror=bad>';
  assert.doesNotMatch(renderDirectory({ items: [info.user] }), /<img/);
  const screen = renderDetails(info);
  assert.match(screen, /data-change="suspend"/);
  assert.doesNotMatch(screen, /<img/);
  assert.doesNotMatch(
    renderDetails(await (await users({ action: 'detail', code: codes.owner })).json()),
    /data-change/,
  );
});
test('auth readiness checks never send mail and reject secret keys without making a request', async () => {
  const { checkAuth } = await import('../scripts/check-auth.mjs');
  const env = {
    PUBLIC_ORIGIN: 'https://mew.example',
    SUPABASE_URL: 'https://auth.example',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_dummy',
    MEW_ADMIN_NAMESPACE: crypto.randomUUID(),
  };
  let count = 0;
  const settings = async (url, options) => {
    count++;
    assert.equal(url, 'https://auth.example/auth/v1/settings');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.apikey, env.SUPABASE_PUBLISHABLE_KEY);
    return Response.json({
      external: { google: true, email: true },
      mailer_autoconfirm: false,
      disable_signup: false,
    });
  };
  assert.ok(
    (await checkAuth({ ...env, SUPABASE_PUBLISHABLE_KEY: 'sb_secret_no' }, settings)).issues.length,
  );
  assert.ok(
    (await checkAuth({ ...env, SUPABASE_URL: 'http://insecure.example' }, settings)).issues.length,
  );
  assert.equal(count, 0);
  const ready = await checkAuth(env, settings);
  assert.deepEqual(ready.issues, []);
  assert.equal(ready.googleCallback, 'https://auth.example/auth/v1/callback');
  assert.equal(ready.appCallback, 'https://mew.example/auth/callback');
  assert.equal(count, 1);
  assert.doesNotMatch(JSON.stringify(ready), /sb_publishable_dummy/);
});
