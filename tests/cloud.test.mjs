import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, stat, appendFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { snapshot, restore } from '../scripts/backup.mjs';
import { openDatabase } from '../scripts/sqlite.mjs';
import { voiceStore } from '../scripts/voice-store.mjs';
import { withQuota } from '../server/tutor.mjs';
import { handleApi } from '../dist/server/index.js';
const origin = 'https://local.invalid';
async function setup(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const env = {
    MEW_MEMBERSHIPS: '1',
    MEW_AI_PER_DAY: '1',
    MEW_PLUS_AI_PER_DAY: '3',
    MEW_AI_TOTAL_PER_DAY: '4',
  };
  const users = {};
  for (const name of ['admin', 'student', 'peer']) {
    users[name] = (
      await (await handleApi(new Request(origin + '/api/me'), binding, name, env)).json()
    ).namespace;
  }
  env.MEW_ADMIN_NAMESPACE = users.admin;
  const call = (who, path, method = 'GET', body, headers = {}) =>
    handleApi(
      new Request(origin + '/api/' + path, {
        method,
        headers: {
          origin,
          'X-Mochi-Learner': users[who],
          'Content-Type': 'application/json',
          ...headers,
        },
        body,
      }),
      binding,
      who,
      env,
    );
  const change = (action, revision, days, who = 'admin', headers = {}) =>
    call(
      who,
      'admin/membership',
      'POST',
      JSON.stringify({ action, namespace: users.student, revision, days }),
      headers,
    );
  const status = async () => (await call('student', 'account/overview')).json();
  const id = (name) =>
    db.prepare('SELECT learner_id FROM learners WHERE namespace=?').get(users[name]).learner_id;
  return { db, binding, call, change, status, env, users, id };
}
test('manual access is opt-in, owner only, account-bound, versioned and auditable', async (t) => {
  const { db, change, status, env, users } = await setup(t);
  delete env.MEW_MEMBERSHIPS;
  assert.equal((await status()).membership, null);
  assert.equal((await change('lookup')).status, 404);
  env.MEW_MEMBERSHIPS = '1';
  assert.equal((await change('lookup', undefined, undefined, 'student')).status, 403);
  assert.equal(
    (await change('grant', 0, 30, 'admin', { origin: 'https://other.invalid' })).status,
    403,
  );
  assert.equal(
    (await change('grant', 0, 30, 'admin', { 'X-Mochi-Learner': users.peer })).status,
    403,
  );
  assert.equal((await change('grant', 0, 366)).status, 400);
  assert.equal((await change('grant', 0, -1)).status, 400);
  assert.equal((await change('grant', 0, 1, 'peer')).status, 403);
  assert.equal((await (await change('lookup')).json()).plus, false);
  const both = await Promise.all([change('grant', 0, 1), change('grant', 0, 1)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await status()).membership.code, users.student);
  assert.equal((await status()).membership.plus, true);
  assert.equal((await change('revoke', 0)).status, 409);
  assert.equal((await change('revoke', 1)).status, 200);
  assert.equal((await status()).membership.plus, false);
  assert.deepEqual(
    db
      .prepare('SELECT action FROM membership_events ORDER BY revision')
      .all()
      .map((r) => r.action),
    ['grant', 'revoke'],
  );
  db.exec(
    "CREATE TRIGGER block_log BEFORE INSERT ON membership_events BEGIN SELECT RAISE(ABORT,'audit'); END",
  );
  await assert.rejects(change('grant', 2, 30), /audit/);
  assert.equal((await status()).membership.revision, 2);
});
test('paid and free AI reservations use one global cap, no reset on plan change or expiry', async (t) => {
  const { db, change, env, binding, id, status } = await setup(t);
  const grade = async (name) => (await withQuota(env, binding, id(name), async () => true))[0];
  assert.equal(await grade('student'), 200);
  assert.equal(await grade('student'), 429);
  await change('grant', 0, 10);
  assert.equal((await status()).ai.limit, 3);
  assert.equal(await grade('student'), 200);
  assert.equal(await grade('student'), 200);
  assert.equal(await grade('student'), 429);
  assert.equal(await grade('peer'), 200);
  assert.equal(await grade('admin'), 429);
  db.exec('UPDATE memberships SET expires_at=unixepoch()-1');
  assert.equal((await status()).membership.plus, false);
  assert.equal((await status()).ai.limit, 1);
  assert.equal((await change('grant', 1, 3)).status, 200);
});
test('voice backups are explicit, bounded and isolated. Expired users can still read and delete', async (t) => {
  const { call, change, env, status, users } = await setup(t);
  const voice = (method, who = 'student', data, extra = {}, slot = 1) =>
    call(who, 'account/voice/' + slot, method, data, {
      'Content-Type': 'audio/webm;codecs=opus',
      'X-Mew-Voice': 'confirmed',
      ...extra,
    });
  assert.equal((await voice('GET')).status, 404);
  const objects = new Map();
  env.MEW_VOICE_BUCKET = {
    put(key, buf, meta) {
      objects.set(key, { buf, ...meta });
    },
    get(key) {
      const item = objects.get(key);
      return item && { ...item, body: new Response(item.buf).body };
    },
    delete(key) {
      objects.delete(key);
    },
  };
  const data = Buffer.concat([Buffer.from('1a45dfa3', 'hex'), Buffer.alloc(30, 240)]);
  assert.equal((await status()).voice, true);
  assert.equal((await voice('PUT', 'student', data)).status, 403);
  await change('grant', 0, 2);
  assert.equal((await voice('PUT', 'student', data, { 'X-Mew-Voice': '' })).status, 403);
  assert.equal(
    (await voice('PUT', 'student', data, { origin: 'https://other.invalid' })).status,
    403,
  );
  assert.equal((await voice('PUT', 'student', data, {}, 4)).status, 404);
  assert.equal((await voice('PUT', 'student', data, { 'Content-Type': 'text/html' })).status, 415);
  assert.equal((await voice('PUT', 'student', Buffer.alloc(30))).status, 415);
  assert.equal((await voice('PUT', 'student', Buffer.alloc(4194305))).status, 413);
  assert.equal(objects.size, 0);
  assert.equal((await voice('PUT', 'student', data)).status, 200);
  assert.match([...objects.keys()][0], /^voice\/[a-f0-9]{64}\/1$/);
  assert.equal((await voice('GET', 'peer')).status, 404);
  assert.equal(
    (await voice('GET', 'peer', undefined, { 'X-Mochi-Learner': users.student })).status,
    403,
  );
  await voice('DELETE', 'peer');
  await change('revoke', 1);
  assert.equal((await voice('PUT', 'student', data)).status, 403);
  const r = await voice('GET');
  assert.match(r.headers.get('cache-control'), /no-store/);
  assert.equal(r.headers.get('content-type'), 'audio/webm');
  assert.deepEqual(Buffer.from(await r.arrayBuffer()), data);
  assert.equal((await voice('DELETE')).status, 200);
  assert.equal(objects.size, 0);
});
test('R2 adapter limits requests to one private bucket, with no redirects', async () => {
  assert.equal(voiceStore({}), undefined);
  assert.throws(() => voiceStore({ MEW_R2_BUCKET: 'incomplete' }));
  const requests = [];
  const account = 'a'.repeat(32);
  const bucket = voiceStore(
    {
      MEW_R2_ACCOUNT: account,
      MEW_R2_BUCKET: 'staging',
      MEW_R2_KEY: 'example',
      MEW_R2_SECRET: 'example',
    },
    {
      async fetch(url, options) {
        requests.push([url, options]);
        return new Response(null, { status: options.method === 'GET' ? 404 : 204 });
      },
    },
  );
  const key = 'voice/' + 'f'.repeat(64) + '/2';
  await assert.rejects(bucket.get('../other'));
  assert.equal(await bucket.get(key), null);
  await bucket.put(key, new Uint8Array([1]), { httpMetadata: { contentType: 'audio/ogg' } });
  await bucket.delete(key);
  assert.deepEqual(
    requests.map((r) => r[1].method),
    ['GET', 'PUT', 'DELETE'],
  );
  for (const [url, options] of requests) {
    assert.equal(url, 'https://' + account + '.r2.cloudflarestorage.com/staging/' + key);
    assert.equal(options.redirect, 'error');
  }
});
test('SQLite online backup recovers only to a new DB, strips session data, rejects corruption', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'mew-recovery-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const path = join(folder, 'test.sqlite');
  const { db } = openDatabase(path);
  try {
    db.exec(`PRAGMA journal_mode=WAL;
 INSERT INTO learners(learner_id,namespace) VALUES ('test','example');
 INSERT INTO progress VALUES ('test','plan',3,'{"label":"Xin chào"}',100);
 CREATE TABLE auth_sessions(value text); INSERT INTO auth_sessions VALUES('temporary');`);
    const saved = await snapshot(path, folder);
    assert.equal(db.prepare('SELECT COUNT(*) n FROM auth_sessions').get().n, 1);
    db.exec('DELETE FROM learners');
    const copy = join(folder, 'recovered.sqlite');
    await restore(saved, copy);
    assert.equal((await stat(copy)).mode & 0o777, 0o600);
    const read = new DatabaseSync(copy, { readOnly: true });
    try {
      assert.equal(read.prepare('SELECT revision FROM progress').get().revision, 3);
      assert.equal(read.prepare('SELECT COUNT(*) n FROM auth_sessions').get().n, 0);
    } finally {
      read.close();
    }
    await assert.rejects(restore(saved, path), { code: 'EEXIST' });
    assert.equal(db.prepare('SELECT COUNT(*) n FROM progress').get().n, 0);
    await appendFile(join(saved, 'study.sqlite'), 'changed');
    await assert.rejects(restore(saved, join(folder, 'wrong.sqlite')), /Checksum/);
    await assert.rejects(snapshot(join(folder, 'missing.sqlite'), folder));
  } finally {
    db.close();
  }
});
