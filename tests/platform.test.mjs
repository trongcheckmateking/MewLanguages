import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import { caseStudy, sceneBoard } from '../dist/client/workshop-examples.mjs';
import {
  validWorkshop,
  mergeWorkshop,
  saveResponse,
  workQueue,
  validPage,
} from '../dist/client/features/curriculum/workshop-model.mjs';
import { checkEditorial } from '../dist/client/features/editorial/admin-model.mjs';
import {
  curricula,
  beginRound,
  submitAnswer,
  nextQuestion,
} from '../dist/client/features/curriculum/curriculum-model.mjs';
import {
  newRewards,
  rewardMove,
  rewardSummary,
} from '../dist/client/features/rewards/rewards-model.mjs';
import { week } from '../dist/client/features/community/community-model.mjs';
import { personalPlan } from '../dist/client/features/mentor/mentor-practice.mjs';
import { planFor } from '../dist/client/course.mjs';
import { legal, play, code, check } from '../dist/client/chess-engine.mjs';
import { limits } from '../dist/client/progress-schema.mjs';

test('two linked questions at each of the 25 milestones use the editorial checks and distinct stable IDs', () => {
  const ids = new Set();
  let progress = {};
  for (const [track, levels] of Object.entries(curricula))
    for (const level of levels) {
      const { context, title, items } = caseStudy(track, level);
      assert.ok(context.length > 10 && title.length);
      assert.equal(items.length, 2);
      for (const { id, version, ...question } of items) {
        const result = checkEditorial({ ...question, source: 'MEW' });
        assert.ok(result.value, id + ': ' + result.error);
        ids.add(id);
        progress = saveResponse(progress, { id, version, ...question }, question.answer);
      }
      assert.equal(workQueue(items, progress).done.length, 2);
    }
  assert.equal(ids.size, 50);
  assert.ok(validWorkshop(progress));
});
test('all contextual chess boards match the legal solutions including the fork and promotion', () => {
  const move = (s, id) =>
    play(
      s,
      legal(s).find((m) => code(m) === id),
    );
  const start = sceneBoard('ch0');
  assert.deepEqual(move(start, 'g1f3'), sceneBoard('ch0', true));
  const fork = move(sceneBoard('ch1'), 'e5f7');
  assert.ok(check(fork));
  assert.ok(legal(fork).length);
  for (const escape of legal(fork))
    assert.ok(legal(play(fork, escape)).some((m) => code(m) === 'f7d8'));
  const race = move(move(sceneBoard('ch2'), 'e6e7'), 'h6g7');
  assert.deepEqual(race, sceneBoard('ch2', true));
  assert.equal(move(race, 'e7e8q').board[4], 'Q');
});
test('workshop review cannot carry a correct mark to a new edition or put raw answers in a backup', () => {
  const q = { id: crypto.randomUUID(), version: 3, answer: 1 };
  const old = saveResponse({}, q, 1, 987);
  const newer = { ...q, version: 6 };
  assert.deepEqual(workQueue([newer], old).fresh, [newer]);
  const revised = saveResponse({}, newer, 0, 123);
  for (const data of [mergeWorkshop(old, revised), mergeWorkshop(revised, old)])
    assert.deepEqual(workQueue([newer], data).mistakes, [newer]);
  const r = revised[q.id];
  for (const patch of [{ answer: 'private' }, { ok: 1 }, { v: 2 }, { at: -1 }, { at: 1.5 }])
    assert.equal(validWorkshop({ [q.id]: { ...r, ...patch } }), false);
  for (const id of ['mew-b2-3', 'mew-b3-1', '__proto__', 'constructor'])
    assert.equal(validWorkshop({ [id]: { at: 0, v: 1, ok: false } }), false);
  const data = Object.fromEntries(
    Array.from({ length: 1000 }, (_, at) => [crypto.randomUUID(), { at, v: 3, ok: true }]),
  );
  const trimmed = mergeWorkshop(data, saveResponse({}, q, 0, 1001));
  assert.ok(validWorkshop(trimmed));
  assert.equal(Object.keys(trimmed).length, 1000);
  assert.ok(!(Object.keys(data)[0] in trimmed));
  assert.ok(Buffer.byteLength(JSON.stringify(trimmed)) < limits.workshop);
});

test('integrated build links published activity, curriculum, personal recommendation, rewards and a private study group', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.test',
    namespaces = {},
    env = {};
  async function request(user, path, body, status = 200, method = body ? 'POST' : 'GET') {
    const headers = {
      origin,
      'content-type': 'application/json',
      'x-mochi-learner': namespaces[user] || '',
    };
    const resp = await handleApi(
      new Request(origin + '/api/' + path, { headers, method, body: JSON.stringify(body) }),
      binding,
      user,
      env,
    );
    const data = await resp.json();
    assert.equal(resp.status, status, path + ' ' + JSON.stringify(data).slice(0, 100));
    return data;
  }
  for (const user of ['teacher', 'student', 'friend'])
    namespaces[user] = (await request(user, 'me')).namespace;
  env.MEW_ADMIN_NAMESPACE = namespaces.teacher;
  const question = {
    track: 'toeic',
    level: 't0',
    prompt: 'Please ___ the door.',
    choices: ['close', 'closes', 'closed'],
    answer: 0,
    explanation: 'Please đi với động từ nguyên mẫu.',
    source: 'MEW',
  };
  const path = 'admin/content';
  const { id } = await request('teacher', path, { action: 'create', question }, 201);
  await request('teacher', path, { action: 'review', id, version: 1, confirmed: true });
  await request('teacher', path, { action: 'publish', id, version: 2 });
  const page = await request(null, 'content?track=toeic&level=t0');
  assert.ok(validPage(page, 'toeic', 't0', 0, checkEditorial));
  assert.equal(validPage(page, 'toeic', 't200', 0, checkEditorial), false);
  assert.equal(
    validPage({ ...page, items: page.items.concat(page.items) }, 'toeic', 't0', 0, checkEditorial),
    false,
  );
  const { club, code: invite } = await request(
    'student',
    'community',
    {
      action: 'create',
      kind: 'pair',
      name: 'Học buổi sáng',
      nick: 'Mun',
      goal: 3,
      consent: true,
      track: 'toeic',
    },
    201,
  );
  await request(
    'friend',
    'community',
    { action: 'join', club, code: invite, nick: 'Đốm', consent: true },
    201,
  );
  let result = beginRound();
  for (const a of [1, 0, 0, [0, 1, 2, 3], 0, 0])
    result = nextQuestion(submitAnswer('t0', result, a));
  const { day } = week(),
    days = { [day]: { 'curriculum-toeic-t0': true, 'workshop-toeic-t0': true } };
  const study = {
    days,
    saved: {},
    reviews: {},
    words: {},
    lessons: {},
    drafts: { note: 'personal-only' },
    first: day,
  };
  const rewards = rewardMove(newRewards(), days, day, 'claim', 'challenge');
  const docs = {
    curriculum: { t0: result },
    workshop: saveResponse({}, page.items[0], 2),
    study,
    rewards,
  };
  for (const [kind, data] of Object.entries(docs))
    await request('student', 'progress/' + kind, { revision: 0, data }, 200, 'PUT');
  const me = await request('student', 'me');
  const restored = Object.fromEntries(Object.entries(me.docs).map(([k, v]) => [k, v.data]));
  assert.deepEqual(restored, docs);
  const plan = personalPlan('toeic', planFor({ path: 't0' }), restored, day);
  assert.equal(plan.tasks[0].url, 'curriculum/toeic/t0');
  assert.equal(rewardSummary(restored.study.days, day, restored.rewards).coins, 10);
  const board = await request('friend', 'community');
  assert.equal(board.members.find((m) => !m.me).days, 1);
  for (const value of [
    id,
    namespaces.student,
    'personal-only',
    'curriculum',
    'workshop',
    'rewards',
    'wrong',
    'close the door',
  ])
    assert.equal(JSON.stringify(board).includes(value), false);
  assert.deepEqual((await request('friend', 'me')).docs, {});
});
test('twenty concurrent attempts to fill seven free seats never disclose the group to rejected accounts', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.test';
  const clients = await Promise.all(
    Array.from({ length: 21 }, async (_, i) => {
      const key = 'local-simulation-' + i;
      const { namespace } = await (
        await handleApi(new Request(origin + '/api/me'), binding, key)
      ).json();
      return async (payload, query = '') =>
        handleApi(
          new Request(origin + '/api/community' + query, {
            method: payload ? 'POST' : 'GET',
            headers: { origin, 'content-type': 'application/json', 'x-mochi-learner': namespace },
            body: JSON.stringify(payload),
          }),
          binding,
          key,
        );
    }),
  );
  const [owner, ...peers] = clients;
  const { club, code } = await (
    await owner({
      action: 'create',
      name: 'Nhóm Mew',
      track: 'hsk',
      kind: 'group',
      nick: 'Mèo Mun',
      goal: 5,
      consent: true,
    })
  ).json();
  const joined = await Promise.all(
    peers.map((peer, i) => peer({ action: 'join', club, code, nick: 'Bạn ' + i, consent: true })),
  );
  assert.equal(joined.filter((r) => r.status === 201).length, 7);
  assert.equal(joined.filter((r) => r.status === 409).length, 13);
  assert.equal((await (await owner()).json()).members.length, 8);
  const viewers = await Promise.all(peers.map((peer) => peer(undefined, '?club=' + club)));
  for (const [i, response] of viewers.entries()) {
    const row = await response.json();
    if (joined[i].status === 201) assert.equal(row.members.length, 8);
    else {
      assert.equal(row.members?.length || 0, 0);
      assert.equal(JSON.stringify(row).includes('Mèo Mun'), false);
    }
  }
});
