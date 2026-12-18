import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../server/api.mjs';
import { checkEditorial } from '../dist/client/features/editorial/admin-model.mjs';
import { validPage } from '../dist/client/features/curriculum/workshop-model.mjs';
import { stages } from '../dist/client/goals-model.mjs';
import { tracks } from '../dist/client/features/mentor/mentor-model.mjs';

const origin = 'https://test.invalid';
const admin = '/api/admin/content',
  publicList = '/api/content?track=toeic&level=t0';
const question = {
  track: 'toeic',
  level: 't0',
  prompt: 'The train ___ here at eight every day.',
  choices: ['stops', 'stop', 'stopping'],
  answer: 0,
  explanation: 'Dùng hiện tại đơn với chủ ngữ số ít để nói về lịch trình.',
  source: 'Nguồn nội bộ do MEW tự soạn',
};

async function fixture(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const me = async (who) => (await handleApi(new Request(origin + '/api/me'), binding, who)).json();
  const owner = 'editor',
    viewer = 'learner';
  const { namespace } = await me(owner),
    other = (await me(viewer)).namespace;
  const grant = { MEW_ADMIN_NAMESPACE: namespace };
  async function call(
    path = admin,
    {
      body,
      who = owner,
      ns = namespace,
      env = grant,
      method = body ? 'POST' : 'GET',
      headers = {},
    } = {},
  ) {
    const request = new Request(origin + path, {
      method,
      headers: {
        ...(ns ? { 'X-Mochi-Learner': ns } : {}),
        origin,
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const response = await handleApi(request, binding, who, env);
    assert.match(response.headers.get('cache-control'), /no-store/);
    return { status: response.status, data: await response.json() };
  }
  async function success(path, options, status = 200) {
    const result = await call(path, options);
    assert.equal(result.status, status, JSON.stringify(result.data));
    return result.data;
  }
  const write = (body) => success(admin, { body }, body.action === 'create' ? 201 : 200);
  const create = (q = question) => write({ action: 'create', question: q });
  const publish = async (q) => {
    const { id } = await create(q);
    await write({ action: 'review', id, version: 1, confirmed: true });
    return write({ action: 'publish', id, version: 2 });
  };
  const learn = (path = publicList) => success(path, { who: null, ns: null, env: {} });
  return { db, namespace, viewer, other, call, success, write, create, publish, learn };
}

test('editorial routes require a signed-in principal, account-bound namespace and server-side grant', async (t) => {
  const { db, call, viewer, other } = await fixture(t);
  for (const body of [undefined, { action: 'create', question }]) {
    for (const [opts, status] of [
      [{ who: null }, 401],
      [{ who: viewer }, 403],
      [{ who: viewer, ns: other }, 403],
      [{ ns: other }, 403],
      [{ ns: null }, 403],
      [{ env: {} }, 403],
      [{ env: { MEW_ADMIN_NAMESPACE: '' } }, 403],
      [{ headers: { 'Sec-Fetch-Site': 'cross-site' } }, 403],
    ])
      assert.equal((await call(admin, { body, ...opts })).status, status);
  }
  for (const headers of [
    { origin: '' },
    { origin: 'https://elsewhere.invalid' },
    { 'Content-Type': 'text/plain' },
  ]) {
    assert.equal(
      (await call(admin, { body: { action: 'create', question }, headers })).status,
      403,
    );
  }
  assert.equal((await call(admin, { method: 'DELETE' })).status, 405);
  assert.equal((await call(publicList, { method: 'POST', who: null })).status, 405);
  assert.equal(
    (await call(admin + '?id=abc', { body: { action: 'create', question } })).status,
    400,
  );
  assert.equal(db.prepare('SELECT count(*) AS n FROM admin_questions').get().n, 0);
});

test('validation rejects ambiguous choices, invalid levels and additional fields', async (t) => {
  const { call, create } = await fixture(t);
  for (const change of [
    { level: 'ch0' },
    { track: 'toString' },
    { source: '' },
    { prompt: '?' },
    { explanation: 'vì...' },
    { choices: ['ａｂｃ', 'ABC', 'xyz'] },
    { choices: ['x', 'X\u200b', 'Y'] },
    { choices: ['trà', 'tra\u0300', 'sữa'] },
    { choices: ['a', 'b'] },
    { choices: ['a', 'b', 'c', 'd', 'e'] },
    { choices: ['a', 'b', '  '] },
    { choices: ['a', 'b', 'x'.repeat(221)] },
    { prompt: 'x'.repeat(641) },
    { explanation: 'x'.repeat(1001) },
    { answer: 3 },
    { answer: -1 },
    { answer: 0.5 },
    { answer: '0' },
    { answer: null },
    { source: 'x'.repeat(241) },
    { actor: 'other' },
    { prompt: 'bad\u202etext' },
  ]) {
    const result = await call(admin, {
      body: { action: 'create', question: { ...question, ...change } },
    });
    assert.equal(result.status, 400, JSON.stringify(change));
  }
  assert.equal(
    (await call(admin, { body: { action: 'create', question, role: 'admin' } })).status,
    400,
  );
  assert.equal(
    (
      await call(admin, {
        body: { action: 'create', question: { ...question, prompt: '字'.repeat(6000) } },
      })
    ).status,
    413,
  );
  for (const track of Object.keys(tracks)) {
    for (const { id: level } of stages(track)) {
      const row = await create({
        ...question,
        track,
        level,
        choices: ['a', 'b', 'c', 'd'],
        answer: 3,
      });
      assert.equal(row.status, 'draft');
    }
  }
});

test('draft → review → publish → edit → replace → withdraw preserves published and historical versions', async (t) => {
  const { db, create, call, namespace, write, learn, success } = await fixture(t);
  const { id, ...draft } = await create();
  assert.deepEqual(draft, { version: 1, status: 'draft', liveVersion: null });
  const read = () => success(admin + '?id=' + id);
  const reject = async (body, status, code) => {
    assert.deepEqual(await call(admin, { body: { id, ...body } }), {
      status,
      data: { error: code },
    });
  };
  await reject({ action: 'publish', version: 1 }, 409, 'transition');
  await reject({ action: 'review', version: 1, confirmed: false }, 400, 'payload');
  await reject(
    { action: 'save', version: 1, question: { ...question, level: 't200' } },
    400,
    'payload',
  );
  await reject({ action: 'save', version: 1, question }, 409, 'unchanged');
  await write({ action: 'review', id, version: 1, confirmed: true });
  assert.deepEqual(await learn(), { items: [], nextOffset: null });
  await write({ action: 'publish', id, version: 2 });
  const first = await learn(),
    { source, ...safe } = question;
  assert.deepEqual(first, { items: [{ id, version: 3, ...safe }], nextOffset: null });
  assert.equal(validPage(first, 'toeic', 't0', 0, checkEditorial), true);
  const changed = { ...question, prompt: 'The bus ___ here every morning.' };
  await write({ action: 'save', id, version: 3, question: changed });
  await reject({ action: 'unpublish', version: 3 }, 409, 'conflict');
  assert.deepEqual(await learn(), first);
  await write({ action: 'review', id, version: 4, confirmed: true });
  assert.deepEqual(await learn(), first);
  await write({ action: 'publish', id, version: 5 });
  const live = await learn();
  assert.equal(live.items[0].version, 6);
  assert.equal(live.items[0].prompt, changed.prompt);
  assert.equal(JSON.stringify(live).includes(source), false);
  await write({ action: 'unpublish', id, version: 6 });
  assert.deepEqual(await learn(), { items: [], nextOffset: null });
  const log = await read();
  assert.deepEqual(
    log.items.map((x) => x.action),
    ['unpublish', 'publish', 'review', 'save', 'publish', 'review', 'create'],
  );
  assert.deepEqual(log.items.at(-1).question, question);
  const actor = db.prepare('SELECT actor_key FROM admin_question_versions LIMIT 1').get().actor_key;
  assert.match(actor, /^[0-9a-f]{64}$/);
  for (const key of [actor, namespace, 'actor_key', 'change_id'])
    assert.equal(JSON.stringify(log).includes(key), false);
  assert.deepEqual(log.current.question, changed);
  assert.equal(log.current.liveVersion, null);
  assert.equal((await call(admin + '?id=' + crypto.randomUUID())).status, 404);
});

test('concurrent edits have one winner and failure to append the audit record rolls back the change', async (t) => {
  const { call, db, create, success } = await fixture(t);
  const { id } = await create();
  const edit = (version, prompt) =>
    call(admin, { body: { action: 'save', id, version, question: { ...question, prompt } } });
  const results = await Promise.all([edit(1, 'Train one'), edit(1, 'Train two')]);
  assert.deepEqual(results.map((row) => row.status).sort(), [200, 409]);
  const read = () => success(admin + '?id=' + id);
  const record = await read();
  assert.equal(record.current.version, 2);
  assert.equal(record.items.length, 2);
  assert.deepEqual(record.items[0].question, record.current.question);
  db.exec(
    "CREATE TRIGGER audit_down BEFORE INSERT ON admin_question_versions BEGIN SELECT RAISE(ABORT,'simulated'); END;",
  );
  await assert.rejects(edit(2, 'Train three'), /simulated/);
  assert.deepEqual(await read(), record);
});

test('normalized duplicate drafts and attempts to duplicate a still-live prompt are rejected', async (t) => {
  const { write, publish, create, call, learn } = await fixture(t);
  const { id } = await publish(question);
  const copy = { ...question, prompt: '  ' + question.prompt.toUpperCase().replaceAll(' ', '  ') };
  const duplicate = async (body) =>
    assert.deepEqual(await call(admin, { body }), { status: 409, data: { error: 'duplicate' } });
  await duplicate({ action: 'create', question: copy });
  await write({
    action: 'save',
    id,
    version: 3,
    question: { ...question, prompt: 'Revised train schedule' },
  });
  const { id: newId } = await create(copy);
  await write({ action: 'review', id: newId, version: 1, confirmed: true });
  await duplicate({ action: 'publish', id: newId, version: 2 });
  assert.deepEqual(
    (await learn()).items.map((row) => row.id),
    [id],
  );
  await write({ action: 'unpublish', id, version: 4 });
  await write({ action: 'publish', id: newId, version: 2 });
  assert.deepEqual(
    (await learn()).items.map((row) => row.id),
    [newId],
  );
});
test('filtered queues, global metrics and paging keep course, audit and public results separate', async (t) => {
  const { db, success, write, create, publish, learn, call } = await fixture(t);
  for (let i = 0; i < 21; i++) await publish({ ...question, prompt: 'Prompt ' + (i + 1) });
  await publish({ ...question, track: 'chess', level: 'ch0' });
  const { id } = await create();
  for (let v = 1; v <= 9; v++)
    await write({
      action: 'save',
      id,
      version: v,
      question: { ...question, prompt: 'Schedule ' + v },
    });
  await write({ action: 'review', id, version: 10, confirmed: true });
  db.prepare('UPDATE admin_questions SET updated_at=unixepoch()-8*86400 WHERE id=?').run(id);
  db.exec(`INSERT INTO ai_usage(day,owner,calls) VALUES (date('now'),'!failed',2), (date('now'),'secret-owner',3);
  INSERT INTO learner_reports(learner_id,ticket,category,content)
  SELECT learner_id,'1','lesson','private feedback' FROM learners LIMIT 1;`);
  const queue = await success(admin + '?track=toeic&level=t0&status=review');
  assert.deepEqual(queue.metrics, {
    drafts: 0,
    waiting: 1,
    overdue: 1,
    visible: 22,
    issues: 1,
    calls: 5,
    failed: 2,
  });
  assert.deepEqual(queue.coverage, [
    { track: 'chess', level: 'ch0', total: 1 },
    { track: 'toeic', level: 't0', total: 21 },
  ]);
  assert.deepEqual(
    queue.items.map((x) => x.id),
    [id],
  );
  assert.doesNotMatch(JSON.stringify(queue), /secret-owner|private feedback/);
  const history = await success(admin + '?id=' + id);
  assert.equal(history.nextOffset, 10);
  const older = await success(admin + '?id=' + id + '&offset=10');
  assert.deepEqual(
    older.items.map((x) => x.version),
    [1],
  );
  assert.equal(older.nextOffset, null);
  const list = await success(admin);
  assert.equal(list.items.length, 12);
  assert.equal(list.nextOffset, 12);
  const next = await success(admin + '?offset=12');
  assert.equal(next.items.length, 11);
  assert.equal(next.nextOffset, null);
  assert.equal(new Set([...list.items, ...next.items].map((x) => x.id)).size, 23);
  const first = await learn(),
    last = await learn(publicList + '&offset=' + first.nextOffset);
  assert.equal(first.nextOffset, 20);
  assert.equal(validPage(first, 'toeic', 't0', 0, checkEditorial), true);
  assert.equal(validPage(last, 'toeic', 't0', 20, checkEditorial), true);
  assert.equal(last.nextOffset, null);
  assert.equal(new Set([...first.items, ...last.items].map((x) => x.id)).size, 21);
  for (const path of [
    admin + '?track=__proto__',
    admin + '?status=live',
    admin + '?level=t0',
    admin + '?id=' + id + '&track=toeic',
    '/api/content',
    '/api/content?track=chess&level=t0',
    publicList + '&offset=-1',
    publicList + '&level=t0',
    publicList + '&status=draft',
  ])
    assert.equal((await call(path)).status, 400);
});

test('publication revalidates the stored answer and choices before changing the live pointer', async (t) => {
  const { db, write, create, learn, call } = await fixture(t);
  const { id } = await create();
  await write({ action: 'review', id, version: 1, confirmed: true });
  for (const change of [{ answer: 3 }, { choices: ['one', 'ONE', 'two'] }]) {
    db.prepare('UPDATE admin_questions SET body=? WHERE id=?').run(
      JSON.stringify({ ...question, ...change }),
      id,
    );
    assert.deepEqual(await call(admin, { body: { action: 'publish', id, version: 2 } }), {
      status: 400,
      data: { error: 'payload' },
    });
    assert.deepEqual(await learn(), { items: [], nextOffset: null });
  }
});

test('admin rendering preserves Unicode, escapes untrusted text and denies guests before fetching', async (t) => {
  const { binding, db } = openDatabase();
  t.after(() => db.close());
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    fetch: globalThis.fetch,
    confirm: globalThis.confirm,
    FormData: globalThis.FormData,
  };
  t.after(() => Object.assign(globalThis, previous));
  const wrapper = { isConnected: true, querySelector: () => null, querySelectorAll: () => [] };
  globalThis.window = { addEventListener() {} };
  globalThis.document = {
    createElement: () => wrapper,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener() {},
  };
  let calls = 0;
  const user = 'editor';
  const { namespace } = await (
    await handleApi(new Request(origin + '/api/me'), binding, user)
  ).json();
  const env = { MEW_ADMIN_NAMESPACE: namespace };
  globalThis.fetch = (path, init) => {
    calls++;
    return handleApi(
      new Request(origin + path, { ...init, headers: { ...init.headers, origin } }),
      binding,
      user,
      env,
    );
  };
  const { mountAdmin, editorPreview } = await import('../dist/client/features/editorial/admin.js');
  const { loadAccount } = await import('../dist/client/features/account/account.js');
  const root = { isConnected: true, replaceChildren() {} };
  await mountAdmin(root);
  assert.match(wrapper.innerHTML, /Đăng nhập/);
  assert.equal(calls, 0);
  const q = {
    ...question,
    prompt: '<img src=x> 你好',
    choices: ['<b>', '&', 'にほん'],
    explanation: '<script>alert()</script>',
  };
  const preview = editorPreview(q);
  assert.doesNotMatch(preview, /<img|<script>|<b> <|Nguồn nội bộ/);
  assert.match(preview, /&lt;img src=x&gt; 你好/);
  assert.match(preview, /にほん/);
  await loadAccount();
  await mountAdmin(root);
  assert.match(wrapper.innerHTML, /Kho câu hỏi bổ sung/);
  const click = (cms, extra = {}) =>
    wrapper.onclick({ target: { closest: () => ({ dataset: { cms, ...extra } }) } });
  await click('add');
  assert.match(wrapper.innerHTML, /Lưu bản nháp/);
  assert.match(wrapper.innerHTML, /name="choice3"/);
  assert.doesNotMatch(wrapper.innerHTML, /value="undefined"/);
  const values = new FormData();
  for (const [k, v] of Object.entries(q)) {
    if (k === 'choices') v.forEach((c, index) => values.set('choice' + index, c));
    else values.set(k, v);
  }
  values.set('choice3', '');
  globalThis.FormData = class {
    constructor(form) {
      return form.values;
    }
  };
  globalThis.confirm = () => true;
  await wrapper.onsubmit({ preventDefault() {}, target: { values } });
  assert.match(wrapper.innerHTML, /Gửi duyệt/);
  assert.match(wrapper.innerHTML, /Nguồn nội bộ/);
  assert.doesNotMatch(wrapper.innerHTML, /<img src=x>|<script>alert/);
  await click('review');
  assert.match(wrapper.innerHTML, /Xuất bản v3/);
  await click('publish');
  assert.match(wrapper.innerHTML, /#workshop\/toeic\/t0/);
  assert.match(wrapper.innerHTML, /Đang mở v3/);
  await click('unpublish');
  assert.match(wrapper.innerHTML, /Chưa công khai/);
  await click('restore', { version: 1 });
  assert.match(wrapper.innerHTML, /Khôi phục nội dung cũ/);
  assert.match(wrapper.innerHTML, /&lt;img src=x&gt;/);
  env.MEW_ADMIN_NAMESPACE = crypto.randomUUID();
  await mountAdmin(root);
  assert.match(wrapper.innerHTML, /Chỉ quản trị viên/);
  assert.doesNotMatch(wrapper.innerHTML, /Soạn câu hỏi/);
});
test('split publication requires an independent person even after role rotation', async (t) => {
  const { call, success, namespace, viewer, other } = await fixture(t);
  const env = { MEW_EDITOR_NAMESPACE: namespace, MEW_REVIEWER_NAMESPACE: other };
  const reviewer = { env, who: viewer, ns: other };
  const { id } = await success(admin, { env, body: { action: 'create', question } }, 201);
  assert.equal(
    (await call(admin, { ...reviewer, body: { action: 'create', question } })).status,
    403,
  );
  assert.equal((await success(admin, reviewer)).rights.edit, false);
  await success(admin, { env, body: { action: 'review', id, version: 1, confirmed: true } });
  const body = { action: 'publish', id, version: 2 };
  assert.equal((await call(admin, { env, body })).status, 403);
  assert.equal(
    (await call(admin, { env: { MEW_REVIEWER_NAMESPACE: namespace }, body })).data.error,
    'independent_review',
  );
  assert.equal((await success(admin, { ...reviewer, body })).status, 'published');
});
