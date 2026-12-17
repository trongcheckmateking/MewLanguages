import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';

// Exercise the actual account + transfer controllers with a small in-memory
// view adapter. User data and requests do not leave this test process.
const store = new Map();
globalThis.window = { addEventListener() {} };
globalThis.document = {
  addEventListener() {},
  querySelectorAll() {
    return [];
  },
  querySelector() {
    return null;
  },
};
globalThis.localStorage = { length: 0 };
globalThis.sessionStorage = {
  getItem: (k) => store.get(k),
  setItem: (k, v) => store.set(k, v),
  removeItem: (k) => store.delete(k),
};
let reloads = 0;
globalThis.location = {
  reload() {
    reloads++;
  },
  search: '',
};
const { openTransfer } = await import('../dist/client/features/account/transfer.js');
const { loadAccount, accountPage } = await import('../dist/client/features/account/account.js');
const { settingsPage } = await import('../dist/client/mew.js');
const next = () => new Promise((done) => setImmediate(done));

function mount() {
  const elements = new Map();
  const get = (key) => {
    if (!elements.has(key))
      elements.set(key, {
        innerHTML: '',
        textContent: '',
        inert: false,
        focus() {},
        scrollIntoView() {},
      });
    return elements.get(key);
  };
  const handlers = {};
  const root = {
    isConnected: true,
    innerHTML: '',
    querySelector: get,
    addEventListener(k, fn) {
      handlers[k] = fn;
    },
    setAttribute() {},
    removeAttribute() {},
    scrollIntoView() {},
  };
  const ready = openTransfer(root, {});
  const click = async (action) => {
    await handlers.click({
      target: {
        closest() {
          return { dataset: { action } };
        },
      },
    });
    await next();
  };
  const choose = async (i, value) => {
    handlers.change({
      target: {
        value,
        dataset: { choice: i },
        hasAttribute: (key) => key === 'data-choice',
        closest: () => ({ querySelector: get }),
      },
    });
    await next();
  };
  const file = async (raw) => {
    const blob = new File([raw], 'data<demo>.json', { type: 'application/json' });
    await handlers.change({ target: { type: 'file', files: [blob], hasAttribute: () => false } });
    await next();
  };
  function consent() {
    const box = get('[data-consent]');
    box.checked = true;
    box.hasAttribute = (k) => k === 'data-consent';
    handlers.change({ target: box });
  }
  return {
    ready,
    get,
    click,
    choose,
    file,
    consent,
    html: () => get('.tr-content').innerHTML,
    summary: () => get('.tr-summary').innerHTML,
  };
}
test('sample data preview, draft comparison, import and undo stay entirely offline', async () => {
  globalThis.fetch = () => {
    throw Error('unexpected request');
  };
  const ui = mount();
  assert.match(ui.html(), /Chọn tệp JSON/);
  assert.match(settingsPage(), /href="#transfer"/);
  assert.match(accountPage(), /href="#transfer"/);
  await ui.click('example');
  assert.match(ui.html(), /Bản sao minh họa/);
  assert.match(ui.html(), /4\/7/);
  assert.match(ui.html(), /6\/7/);
  assert.match(ui.summary(), /3 \/ 4/);
  await ui.choose(0, 'replace');
  assert.match(ui.summary(), /4 \/ 4/);
  await ui.click('review');
  assert.match(ui.html(), /thay toàn bộ/);
  await ui.click('import');
  assert.match(ui.html(), /Đã nhập thử 4 nhóm/);
  await ui.click('demo-undo');
  assert.match(ui.html(), /Đã khôi phục bản mẫu/);
  assert.equal(reloads, 0);
});
test('a guest may inspect a file locally, but cannot send an import', async () => {
  const ui = mount();
  await ui.file('not json');
  assert.match(ui.get('[role="alert"]').textContent, /Tệp JSON bị lỗi/);
  await ui.file(JSON.stringify({ languages: { c11: { draft: '<b>tiny</b>' } } }));
  assert.match(ui.html(), /data&lt;demo&gt;\.json/);
  assert.match(ui.html(), /&lt;b&gt;tiny/);
  assert.match(ui.summary(), /Đăng nhập/);
  await ui.click('import');
  assert.equal(reloads, 0);
});
test('signed-in JSON import needs explicit consent, respects opt-outs, survives reload and undoes through the real API', async (t) => {
  const { binding, db } = openDatabase();
  t.after(() => db.close());
  const requests = [];
  globalThis.fetch = (path, init = {}) => {
    const origin = 'https://learn.example';
    const headers = new Headers(init.headers);
    headers.set('origin', origin);
    requests.push([path, init.method || 'GET']);
    return handleApi(new Request(origin + path, { ...init, headers }), binding, 'Test learner');
  };
  await loadAccount();
  const ui = mount();
  await ui.ready;
  const docs = {
    languages: { c11: { draft: 'Learning in context', best: 6 } },
    aptis: { 'short-2': true },
  };
  await ui.file(JSON.stringify(docs));
  assert.match(ui.summary(), /2 \/ 2/);
  await ui.choose(1, 'keep');
  await ui.click('review');
  assert.match(ui.html(), /Đây là dữ liệu của mình/);
  assert.equal(ui.get('[data-action="import"]').disabled, true);
  await ui.click('import');
  assert.equal(requests.filter(([, method]) => method === 'POST').length, 0);
  ui.consent();
  assert.equal(ui.get('[data-action="import"]').disabled, false);
  await ui.click('import');
  assert.equal(reloads, 1, ui.get('[role="alert"]').textContent);
  const user = async () => await (await fetch('/api/me')).json();
  const after = await user();
  assert.deepEqual(after.docs.languages.data, docs.languages);
  assert.equal(after.docs.aptis, undefined);
  await loadAccount();
  const restore = mount();
  await restore.ready;
  assert.match(restore.get('.tr-notice').innerHTML, /Đã nhập tiến độ/);
  assert.match(restore.get('.tr-restore').innerHTML, /Hoàn tác lần nhập/);
  await restore.click('undo');
  assert.match(restore.html(), /Xác nhận hoàn tác/);
  assert.equal((await user()).docs.languages.data.c11.best, 6);
  await restore.click('restore');
  assert.equal(reloads, 2);
  assert.equal((await user()).docs.languages.data, null);
});
