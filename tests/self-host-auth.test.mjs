import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { openDatabase } from '../scripts/sqlite.mjs';
import { createAuth } from '../scripts/supabase.mjs';

const origin = 'https://mochi.example';
function setup(t) {
  const { db } = openDatabase();
  t.after(() => db.close());
  const routes = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const endpoint = new URL(url);
    assert.equal(endpoint.hostname, 'auth.example');
    routes.push(endpoint.pathname);
    const body = JSON.parse(opts.body || '{}');
    if (endpoint.pathname === '/auth/v1/otp') return Response.json({});
    if (
      endpoint.pathname === '/auth/v1/token' &&
      endpoint.searchParams.get('grant_type') === 'pkce'
    )
      assert.ok(body.code_verifier);
    if (endpoint.pathname === '/auth/v1/user')
      return Response.json({ id: 'student', email_confirmed_at: '2026-01-01' });
    if (endpoint.pathname === '/auth/v1/logout') return Response.json({});
    if (endpoint.pathname === '/auth/v1/recover') return Response.json({});
    if (endpoint.pathname === '/auth/v1/verify' && body.token !== '123456')
      return Response.json({ message: 'Invalid code' }, { status: 400 });
    return Response.json({
      user: { id: 'student', email_confirmed_at: '2026-01-01' },
      access_token: 'fake-access',
      refresh_token: 'fake-refresh',
      expires_in: 3600,
      token_type: 'bearer',
    });
  });
  const auth = createAuth(db, origin, 'https://auth.example', 'sb_publishable_test');
  async function call(path, body = {}, cookie = '', headers = {}) {
    const req = Readable.from([JSON.stringify(body)]);
    req.method = path.startsWith('/auth/callback') ? 'GET' : 'POST';
    req.headers = { origin, 'content-type': 'application/json', cookie, ...headers };
    req.socket = { remoteAddress: '127.0.0.1' };
    const res = {
      setHeader(k, v) {
        this[k] = v;
      },
      writeHead(status, headers) {
        this.status = status;
        Object.assign(this, headers);
        return this;
      },
      end(payload) {
        this.body = payload;
      },
    };
    await auth.route(req, res, new URL(path, origin));
    return res;
  }
  return { auth, call, routes, db };
}

test('email OTP, authenticated cookie, invalid code and logout with simulated provider', async (t) => {
  const { auth, call, routes } = setup(t),
    email = 'student@example.com';
  assert.equal((await call('/auth/email', { email })).status, 200);
  assert.equal((await call('/auth/verify', { email, token: '111111' })).status, 401);
  const login = await call('/auth/verify', { email, token: '123456' });
  assert.equal(login.status, 200);
  const setCookie = login['Set-Cookie'][0];
  assert.match(setCookie, /HttpOnly; SameSite=Lax; Secure/);
  const cookie = setCookie.split(';')[0];
  assert.ok(auth.identity({ headers: { cookie } }));
  assert.ok(routes.includes('/auth/v1/verify'));
  await call('/auth/logout', {}, cookie);
  assert.equal(auth.identity({ headers: { cookie } }), undefined);
});

test('Google sign-in retains its PKCE verifier for one callback only', async (t) => {
  const { call, routes } = setup(t);
  const begin = await call('/auth/google');
  assert.equal(begin.status, 200);
  const provider = new URL(JSON.parse(begin.body).url);
  assert.equal(provider.searchParams.get('provider'), 'google');
  assert.ok(provider.searchParams.has('code_challenge'));
  const cookie = begin['Set-Cookie'].split(';')[0];
  const finish = await call('/auth/callback?code=test', {}, cookie);
  assert.equal(finish.Location, '/#account');
  assert.equal(
    (await call('/auth/callback?code=test', {}, cookie)).Location,
    '/?auth=error#account',
  );
  assert.deepEqual(routes, ['/auth/v1/token']);
});

test('email recovery requires a valid code, invalidates previous app sessions and allows password login', async (t) => {
  const { auth, call, routes } = setup(t),
    email = 'student@example.com',
    password = 'a-new-test-password';
  const first = await call('/auth/verify', { email, token: '123456' });
  const cookie = first['Set-Cookie'][0].split(';')[0];
  assert.ok(auth.identity({ headers: { cookie } }));
  assert.equal((await call('/auth/recover', { email })).status, 200);
  assert.equal((await call('/auth/reset', { email, token: '111111', password })).status, 401);
  assert.ok(auth.identity({ headers: { cookie } }));
  assert.equal((await call('/auth/reset', { email, token: '123456', password })).status, 200);
  assert.ok(routes.includes('/auth/v1/user'));
  assert.equal(auth.identity({ headers: { cookie } }), undefined);
  assert.equal((await call('/auth/password', { email, password })).status, 200);
});
test('Google callback rejects expired and ambiguous authorization codes before provider exchange', async (t) => {
  const { db, routes, call } = setup(t);
  const start = async () => (await call('/auth/google'))['Set-Cookie'].split(';')[0];
  const first = await start();
  db.exec('UPDATE oauth_requests SET expires=0');
  assert.equal((await call('/auth/callback?code=old', {}, first)).Location, '/?auth=error#account');
  assert.equal(
    (await call('/auth/callback?code=x&code=y', {}, await start())).Location,
    '/?auth=error#account',
  );
  assert.equal(
    (await call('/auth/callback?error=access_denied', {}, await start())).Location,
    '/?auth=error#account',
  );
  assert.deepEqual(routes, []);
});
test('recovery is bounded and never returns a code or password in the response', async (t) => {
  const { call, routes } = setup(t);
  const email = 'example@sample.org';
  assert.equal(
    (await call('/auth/recover', { email }, '', { origin: 'https://other.invalid' })).status,
    403,
  );
  for (let i = 0; i < 3; i++) assert.equal((await call('/auth/recover', { email })).body, '{}');
  assert.equal((await call('/auth/recover', { email })).status, 429);
  assert.deepEqual(routes, Array(3).fill('/auth/v1/recover'));
  assert.equal(
    (await call('/auth/reset', { email, token: '123456', password: 'short' })).status,
    400,
  );
});
test('global app signout requires matching namespace and suspension prevents new sessions', async (t) => {
  const { auth, call, db } = setup(t);
  const credentials = { email: 'user@example.org', password: 'example-long-pass' };
  const login = async () =>
    (await call('/auth/password', credentials))['Set-Cookie'][0].split(';')[0];
  const a = await login(),
    b = await login();
  const { namespace } = db.prepare('SELECT namespace FROM learners').get();
  assert.equal(
    (await call('/auth/logout-all', {}, a, { 'x-mochi-learner': crypto.randomUUID() })).status,
    403,
  );
  assert.ok(auth.identity({ headers: { cookie: b } }));
  assert.equal(
    (await call('/auth/logout-all', {}, a, { 'x-mochi-learner': namespace })).status,
    200,
  );
  for (const cookie of [a, b]) assert.equal(auth.identity({ headers: { cookie } }), undefined);
  db.exec('UPDATE account_access SET suspended=1');
  assert.equal((await call('/auth/password', credentials)).status, 403);
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n, 0);
});
