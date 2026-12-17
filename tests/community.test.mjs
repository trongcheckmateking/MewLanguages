import test from 'node:test';
import assert from 'node:assert/strict';
import { handleApi } from '../server/api.mjs';
import { openDatabase } from '../scripts/sqlite.mjs';
import {
  week,
  standings,
  label,
  prettyCode,
  validCode,
  readyClock,
  validClock,
  changeClock,
  remaining,
  clockText,
} from '../dist/client/features/community/community-model.mjs';

const origin = 'https://me.test';
const create = {
  action: 'create',
  name: 'Hội mèo',
  goal: 3,
  track: 'aptis',
  kind: 'pair',
  nick: 'Mướp',
  consent: true,
};
const join = ({ club, code }, nick = 'Mun') => ({
  action: 'join',
  club,
  code,
  nick,
  consent: true,
});
async function setup(t) {
  const { db, binding } = openDatabase(),
    users = {};
  t.after(() => db.close());
  for (const u of ['one', 'two', 'three']) {
    const r = await handleApi(new Request(origin + '/api/me'), binding, u);
    users[u] = (await r.json()).namespace;
  }
  async function hit(user, body, status = 200, { club, headers, path, method } = {}) {
    const req = new Request(origin + (path ?? '/api/community' + (club ? '?club=' + club : '')), {
      method: method ?? (body ? 'POST' : 'GET'),
      headers: {
        Origin: origin,
        'X-Mochi-Learner': users[user] ?? '',
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const r = await handleApi(req, binding, user);
    const data = await r.json();
    assert.equal(r.status, status, JSON.stringify([user, body?.action, r.status, data]));
    assert.match(r.headers.get('cache-control'), /no-store/);
    return data;
  }
  return { hit, users, db };
}

test('community API requires account, origin, membership header, explicit consent and bounded fields', async (t) => {
  const { hit, users, db } = await setup(t);
  await hit(null, null, 401);
  await hit('one', create, 403, { headers: { Origin: 'https://other.test' } });
  await hit('one', create, 403, { headers: { 'Content-Type': 'text/plain' } });
  await hit('one', null, 403, { headers: { 'X-Mochi-Learner': users.two } });
  await hit('one', null, 405, { method: 'DELETE' });
  for (const bad of [
    { track: 'other' },
    { track: 'constructor' },
    { goal: 8 },
    { nick: '<script>' },
    { name: 'me@example.org' },
    { nick: 'Linh0901234567' },
    { kind: 'huge' },
    { consent: 1 },
    { consent: false },
    { learner: 'two' },
    { name: 'a'.repeat(1200) },
  ]) {
    await hit('one', { ...create, ...bad }, 400);
  }
  assert.equal(db.prepare('SELECT count(*) n FROM study_clubs').get().n, 0);
  assert.equal(label('  Tổ    Mèo  '), 'Tổ Mèo');
});

test('private preview, nickname uniqueness, consent, scoped IDs and pair capacity', async (t) => {
  const { hit, db, users } = await setup(t);
  const invite = await hit('one', create, 201);
  const { club, code } = invite;
  assert.ok(validCode(code));
  const row = db.prepare('SELECT invitation,valid_until-unixepoch() ttl FROM study_clubs').get();
  assert.match(row.invitation, /^[a-f0-9]{64}$/);
  assert.ok(row.ttl > 47 * 3600 && row.ttl <= 48 * 3600);
  assert.deepEqual((await hit('two')).clubs, []);
  await hit('two', null, 404, { club });
  const preview = await hit('two', { action: 'preview', code: prettyCode(code).toLowerCase() });
  assert.deepEqual(preview, {
    club,
    name: create.name,
    goal: 3,
    track: 'aptis',
    capacity: 2,
    size: 1,
  });
  await hit('two', { ...join(invite), consent: false }, 400);
  await hit('two', join(invite, 'MƯỚP'), 409);
  await hit('two', join(invite), 201);
  await hit('three', join(invite, 'Cam'), 409);
  const board = await hit('two', null, 200, { club });
  assert.equal(board.clubs[0].inviteUntil, 0);
  assert.equal(board.members.find((m) => m.me).nick, 'Mun');
  assert.equal(board.members.length, 2);
  const text = JSON.stringify(board);
  for (const secret of [
    code,
    row.invitation,
    ...Object.values(users),
    ...db
      .prepare('SELECT learner_id FROM learners')
      .all()
      .map((r) => r.learner_id),
  ]) {
    assert.equal(text.includes(secret), false);
  }
  for (const action of ['disband', 'revoke', 'rotate']) await hit('two', { action, club }, 404);
  await hit('one', { action: 'leave', club }, 404);
  await hit('two', { action: 'leave', club });
  await hit('two', null, 404, { club });
  await hit('one', { action: 'disband', club });
  assert.equal(db.prepare('SELECT count(*) n FROM study_club_members').get().n, 0);
});

test('cheers stay in one group and owner removal cascades and revokes the invitation', async (t) => {
  const { hit, db } = await setup(t);
  const invite = await hit('one', { ...create, kind: 'group' }, 201);
  const { club, code } = invite;
  await hit('two', join(invite), 201);
  const { members } = await hit('one');
  const owner = members.find((m) => m.me).member;
  const target = members.find((m) => !m.me).member;
  const other = await hit('three', create, 201);
  const foreignMember = (await hit('three')).members[0].member;
  await hit('one', { action: 'cheer', club, member: foreignMember }, 409);
  await hit('three', { action: 'cheer', club, member: target }, 409);
  await hit('one', { action: 'cheer', club, member: owner }, 409);
  await hit('one', { action: 'cheer', club, member: target });
  await hit('one', { action: 'cheer', club, member: target }, 409);
  assert.equal((await hit('two')).members.find((m) => m.me).cheers, 1);
  await hit('two', { action: 'remove', club, member: owner }, 404);
  await hit('one', { action: 'remove', club, member: foreignMember }, 404);
  await hit('one', { action: 'remove', club, member: owner }, 404);
  await hit('two', { action: 'preview', code });
  await hit('one', { action: 'remove', club, member: target });
  await hit('two', { action: 'preview', code }, 404);
  await hit('two', join(invite), 409);
  assert.equal(db.prepare('SELECT count(*) n FROM study_club_cheers').get().n, 0);
  assert.equal((await hit('three')).selected, other.club);
});

test('invitation rotation, revocation and expiry block joining even after preview', async (t) => {
  const { hit, db } = await setup(t);
  const old = await hit('one', create, 201),
    club = old.club;
  await hit('two', { action: 'preview', code: old.code });
  const newer = await hit('one', { action: 'rotate', club });
  await hit('two', join(old), 409);
  await hit('two', { action: 'preview', code: newer.code });
  await hit('one', { action: 'revoke', club });
  await hit('two', join(newer), 409);
  const expires = await hit('one', { action: 'rotate', club });
  db.exec('UPDATE study_clubs SET valid_until=unixepoch()-1');
  await hit('two', { action: 'preview', code: expires.code }, 404);
  await hit('two', join(expires), 409);
  assert.equal((await hit('one')).clubs[0].inviteUntil, 0);
});

test('atomic membership limit and bounded invitation lookup quota', async (t) => {
  const { hit, db } = await setup(t);
  for (let i = 0; i < 5; i++) await hit('one', { ...create, name: 'Nhóm ' + i }, 201);
  await hit('one', create, 409);
  assert.equal(db.prepare('SELECT count(*) n FROM study_clubs').get().n, 5);
  const invite = await hit('two', create, 201);
  await hit('one', join(invite), 409);
  // Freeze the SQL clock so the rate-limit assertion cannot cross a minute boundary.
  const now = Math.floor(Date.now() / 1000);
  db.function('unixepoch', () => now);
  const invalid = { action: 'preview', code: 'A'.repeat(16) };
  await hit('three', invalid, 404);
  // Fill the rest of the current bucket without a timer-dependent request loop.
  db.exec('UPDATE study_club_limits SET hits=24,bucket=unixepoch()/60');
  await hit('three', invalid, 429);
  db.exec('UPDATE study_club_limits SET bucket=bucket-2');
  await hit('three', invalid, 404);
});

test('weekly board counts saved days once without sharing private activity details or pre-join history', async (t) => {
  const { hit, db } = await setup(t);
  const invite = await hit('one', create, 201);
  await hit('two', join(invite), 201);
  const { day } = week();
  function save(user, days) {
    return hit(
      user,
      {
        revision: 0,
        data: {
          saved: {},
          words: {},
          lessons: {},
          reviews: {},
          first: day,
          days,
          drafts: { secret: 'my private note' },
        },
      },
      200,
      { path: '/api/progress/study', method: 'PUT' },
    );
  }
  await save('one', {
    [day]: { 'private-lesson': true, 'focus-25': true },
    '2999-01-01': { x: true },
  });
  await save('two', { [day]: { x: false }, '2020-05-01': 'bad' });
  const summary = await hit('two');
  assert.equal(summary.members.find((m) => !m.me).days, 1);
  assert.equal(summary.members.find((m) => !m.me).today, 1);
  assert.equal(summary.members.find((m) => m.me).days, 0);
  assert.doesNotMatch(JSON.stringify(summary), /private|focus-25/);
  db.exec('UPDATE study_club_members SET joined=unixepoch()+86400');
  assert.ok((await hit('one')).members.every((m) => !m.days && !m.today));
});

test('week boundary, equal rank, capped collaborative goal and timer lifecycle', () => {
  const edge = Date.parse('2026-12-20T17:00:00Z');
  assert.equal(week(edge - 1).sunday, '2026-12-20');
  assert.equal(week(edge).monday, '2026-12-21');
  const board = standings(
    [
      { days: 1, nick: 'Mít' },
      { days: 5, nick: 'Na', today: 1 },
      { days: 5, nick: 'Đào' },
    ],
    3,
  );
  assert.deepEqual(
    board.board.map((m) => m.rank),
    [1, 1, 3],
  );
  assert.deepEqual([board.points, board.needed, board.today], [7, 9, 1]);
  const start = changeClock(readyClock(), 'start', 100);
  assert.ok(validClock(start));
  assert.ok(!validClock({ ...start, remaining: 10 ** 9 }));
  const paused = changeClock(start, 'pause', 60100);
  assert.equal(clockText(remaining(paused, 90000)), '24:00');
  const resumed = changeClock(paused, 'start', 92000);
  assert.equal(remaining(resumed, resumed.end), 0);
  assert.equal(clockText(remaining(resumed, resumed.end - 1)), '00:01');
  const rest = changeClock(resumed, 'finish', resumed.end);
  assert.equal(rest.mode, 'rest');
  assert.equal(clockText(rest.remaining), '05:00');
  assert.deepEqual(changeClock(resumed, 'reset', 93000), readyClock());
});
