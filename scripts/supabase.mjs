import { createClient } from '@supabase/supabase-js';
import { emailHint } from '../server/features/access/users.mjs';
import { createHash, randomBytes, randomUUID } from 'node:crypto';

const digest = (value) => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('base64url');
const sessionSeconds = 12 * 60 * 60;

function client(url, key, values) {
  const storage = {
    getItem: (name) => values[name] ?? null,
    setItem: (name, value) => {
      values[name] = value;
    },
    removeItem: (name) => {
      delete values[name];
    },
  };
  return createClient(url, key, {
    global: {
      fetch: (input, options) => fetch(input, { ...options, signal: AbortSignal.timeout(12000) }),
    },
    auth: {
      storage,
      flowType: 'pkce',
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: true,
    },
  }).auth;
}

export function createAuth(db, origin, url, key, { google = true } = {}) {
  if (new URL(url).origin !== url.replace(/\/$/, '') || new URL(origin).origin !== origin || !key)
    throw Error('Check Auth origins and public key');
  const providerOrigin = new URL(url).origin;
  url = providerOrigin;
  const secure = origin.startsWith('https://');
  if (!secure && new URL(origin).hostname !== 'localhost')
    throw Error('PUBLIC_ORIGIN must use HTTPS or localhost');
  if (
    !url.startsWith('https://') ||
    !key.startsWith('sb_publishable_') ||
    key.includes('REPLACE_ME')
  )
    throw Error('Use a Supabase HTTPS URL and publishable key');
  const prefix = secure ? '__Host-mochi_' : 'mochi_';
  const cookie = (name, value, age) =>
    `${prefix}${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
  function cookieId(req, name) {
    const key = prefix + name + '=';
    const entry = req.headers.cookie
      ?.split(';')
      .map((x) => x.trim())
      .find((x) => x.startsWith(key));
    return digest(entry?.slice(key.length) || '');
  }

  db.exec(`CREATE TABLE IF NOT EXISTS auth_sessions (
    hash TEXT PRIMARY KEY, principal TEXT NOT NULL, expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS oauth_requests (
    hash TEXT PRIMARY KEY, verifier TEXT NOT NULL, expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS auth_limits (
    hash TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL
  );`);
  if (
    !db
      .prepare('PRAGMA table_info(auth_sessions)')
      .all()
      .some((c) => c.name === 'learner_id')
  ) {
    db.exec('ALTER TABLE auth_sessions ADD COLUMN learner_id TEXT');
  }
  // An upgrade can encounter sessions issued before per-account revocation.
  db.function('mew_principal_digest', digest);
  db.exec(`UPDATE auth_sessions SET learner_id=mew_principal_digest(principal) WHERE learner_id IS NULL;
  CREATE INDEX IF NOT EXISTS account_sessions ON auth_sessions(learner_id);
  CREATE INDEX IF NOT EXISTS auth_expiry ON auth_sessions(expires);
  CREATE INDEX IF NOT EXISTS limits_expiry ON auth_limits(expires);
  CREATE INDEX IF NOT EXISTS oauth_expiry ON oauth_requests(expires)`);
  const identity = (req) =>
    db
      .prepare('SELECT principal FROM auth_sessions WHERE hash=? AND expires>unixepoch()')
      .get(cookieId(req, 'session'))?.principal;

  function allowed(id, limit) {
    const { n } = db
      .prepare(
        `INSERT INTO auth_limits VALUES (?,1,unixepoch()+600)
      ON CONFLICT(hash) DO UPDATE SET n=n+1 RETURNING n`,
      )
      .get(digest(id));
    return n <= limit;
  }

  async function route(req, res, requestUrl) {
    const path = requestUrl.pathname;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const send = (status, value = {}) =>
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));
    const redirect = (dest) => res.writeHead(303, { Location: dest }).end();
    const callback = path === '/auth/callback';
    if (
      callback
        ? req.method !== 'GET'
        : req.method !== 'POST' ||
          req.headers.origin !== origin ||
          req.headers['content-type'] !== 'application/json'
    )
      return send(403);
    for (const table of ['auth_sessions', 'oauth_requests', 'auth_limits']) {
      db.prepare('DELETE FROM ' + table + ' WHERE expires<=unixepoch()').run();
    }
    const clear = () =>
      db.prepare('DELETE FROM auth_sessions WHERE hash=?').run(cookieId(req, 'session'));
    if (path === '/auth/logout-all') {
      const principal = identity(req);
      if (!principal) return send(401);
      if (
        db.prepare('SELECT namespace FROM learners WHERE learner_id=?').get(digest(principal))
          ?.namespace !== req.headers['x-mochi-learner']
      )
        return send(403);
      db.prepare('DELETE FROM auth_sessions WHERE learner_id=?').run(digest(principal));
      res.setHeader('Set-Cookie', [cookie('session', '', 0), cookie('oauth', '', 0)]);
      return send(200);
    }
    if (path === '/auth/logout') {
      clear();
      res.setHeader('Set-Cookie', cookie('session', '', 0));
      return send(200);
    }
    if (!allowed('ip:' + req.socket.remoteAddress, 100)) return send(429);
    let outcome;
    try {
      if (callback) {
        const flow = db
          .prepare('DELETE FROM oauth_requests WHERE hash=? RETURNING verifier')
          .get(cookieId(req, 'oauth'));
        const code = requestUrl.searchParams.get('code');
        res.setHeader('Set-Cookie', cookie('oauth', '', 0));
        if (
          !flow ||
          !code ||
          code.length > 1024 ||
          requestUrl.searchParams.getAll('code').length !== 1 ||
          requestUrl.searchParams.has('error')
        )
          return redirect('/?auth=error#account');
        const auth = client(url, key, JSON.parse(flow.verifier));
        outcome = await auth.exchangeCodeForSession(code);
      } else {
        const values = {};
        const auth = client(url, key, values);
        if (path === '/auth/google') {
          if (!google) return send(503);
          const { data, error } = await auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: origin + '/auth/callback',
              skipBrowserRedirect: true,
            },
          });
          if (error || !data?.url || new URL(data.url).origin !== providerOrigin) return send(503);
          const nonce = token();
          db.prepare('INSERT INTO oauth_requests VALUES (?,?,unixepoch()+600)').run(
            digest(nonce),
            JSON.stringify(values),
          );
          res.setHeader('Set-Cookie', cookie('oauth', nonce, 600));
          return send(200, { url: data.url });
        }
        if (
          ![
            '/auth/email',
            '/auth/verify',
            '/auth/password',
            '/auth/recover',
            '/auth/reset',
          ].includes(path)
        )
          return send(404);
        let body = '';
        req.setEncoding('utf8');
        for await (const part of req) {
          body += part;
          if (body.length > 1024) return send(413);
        }
        let form;
        try {
          form = JSON.parse(body);
        } catch {
          return send(400);
        }
        if (typeof form?.email !== 'string') return send(400);
        const email = form.email.trim().toLowerCase();
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(400);
        const sendMail = path === '/auth/email' || path === '/auth/recover';
        if (!allowed(path + ':' + email, sendMail ? 3 : 8)) return send(429);
        if (path === '/auth/recover') {
          const { error } = await auth.resetPasswordForEmail(email);
          // Keep the response generic for unknown accounts. Surface provider outages only.
          if (
            error &&
            (!error.status || error.status >= 500 || error.code === 'email_address_not_authorized')
          )
            return send(503);
          return send(200);
        }
        if (path === '/auth/email') {
          const { error } = await auth.signInWithOtp({ email });
          return send(error ? (error.status === 429 ? 429 : 503) : 200);
        }
        const password = form.password;
        const reset = path === '/auth/reset';
        if (reset || path === '/auth/password') {
          if (typeof password !== 'string' || password.length < 12 || password.length > 128)
            return send(400);
        }
        if (path === '/auth/password') {
          outcome = await auth.signInWithPassword({ email, password });
        } else {
          if (typeof form.token !== 'string' || !/^\d{6,10}$/.test(form.token)) return send(400);
          outcome = await auth.verifyOtp({
            email,
            token: form.token,
            type: reset ? 'recovery' : 'email',
          });
          if (reset) {
            if (outcome.error || !outcome.data?.session || !outcome.data.user?.email_confirmed_at)
              return send(401);
            const change = await auth.updateUser({ password });
            if (change.error) return send(422);
            const principal = 'supabase:' + new URL(url).origin + ':' + outcome.data.user.id;
            db.prepare('DELETE FROM auth_sessions WHERE principal=?').run(principal);
            // The password has already changed. Don't tell the user to reuse a consumed OTP.
            try {
              await auth.signOut({ scope: 'global' });
            } catch {
              /* MEW sessions were already invalidated locally. */
            }
            res.setHeader('Set-Cookie', cookie('session', '', 0));
            return send(200);
          }
        }
      }
      // The user is obtained only from a successful server-side code exchange.
      const user = outcome.data?.user;
      if (outcome.error || !outcome.data?.session || !user?.id || !user.email_confirmed_at) {
        return callback ? redirect('/?auth=error#account') : send(401);
      }
      const session = token(),
        principal = 'supabase:' + providerOrigin + ':' + user.id,
        learner = digest(principal);
      db.exec('BEGIN IMMEDIATE');
      try {
        if (
          db.prepare('SELECT suspended FROM account_access WHERE learner_id=?').get(learner)
            ?.suspended
        ) {
          db.exec('ROLLBACK');
          return callback ? redirect('/?auth=suspended#login') : send(403, { error: 'suspended' });
        }
        db.prepare('INSERT OR IGNORE INTO learners(learner_id,namespace) VALUES(?,?)').run(
          learner,
          randomUUID(),
        );
        db.prepare(
          `INSERT INTO account_access(learner_id,provider,email_hint,last_seen) VALUES(?,?,?,unixepoch())
         ON CONFLICT(learner_id) DO UPDATE SET provider=excluded.provider,email_hint=excluded.email_hint,last_seen=unixepoch()`,
        ).run(learner, callback ? 'google' : 'email', emailHint(user.email));
        clear();
        db.prepare(
          'INSERT INTO auth_sessions(hash,principal,expires,learner_id) VALUES (?,?,unixepoch()+?,?)',
        ).run(digest(session), principal, sessionSeconds, learner);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      res.setHeader('Set-Cookie', [
        cookie('session', session, sessionSeconds),
        cookie('oauth', '', 0),
      ]);
      return callback ? redirect('/#account') : send(200);
    } catch {
      return callback ? redirect('/?auth=error#account') : send(503);
    }
  }
  return { identity, route };
}
