import test from 'node:test';
import assert from 'node:assert/strict';
import {
  guidedSpec,
  guidedTurn,
  guidedHelp,
  compareReply,
} from '../dist/client/features/speaking/guided-model.mjs';
import {
  beginSpeechInput,
  cancelSpeechInput,
  speechError,
} from '../dist/client/features/speaking/speech-input.mjs';

test('guided chat uses original lesson prompts at all 22 language levels without a model', () => {
  const levels = [
    't0',
    't200',
    't400',
    't600',
    't800',
    'a1',
    'a2',
    'b1',
    'b2',
    'c1',
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7-9',
    'n5',
    'n4',
    'n3',
    'n2',
    'n1',
  ];
  let turns = 0;
  for (const level of levels) {
    const spec = guidedSpec(level, 'cafe');
    assert.equal(spec.topics.length, 6);
    for (const topic of spec.topics) {
      const conversation = guidedSpec(level, topic.id);
      for (let index = 0; index < 4; index++) {
        const turn = guidedTurn(conversation, index);
        assert.ok(turn.ask && turn.goal && turn.example);
        assert.deepEqual(compareReply(turn, turn.example).missing, []);
        assert.ok(guidedHelp(turn, 'Yêu cầu?').text);
        assert.equal(guidedHelp(turn, 'gợi ý!').text, turn.example);
        assert.ok(guidedHelp(turn, 'Cách đọc').text);
        turns++;
      }
      assert.equal(guidedTurn(conversation, 4), null);
    }
  }
  assert.equal(turns, 528);
  assert.equal(guidedSpec('constructor', 'cafe'), null);
  assert.equal(guidedSpec('2', 'not-real').topic.id, 'cafe');
});

test('alternative answers can be used without being mislabeled as wrong or scored', () => {
  const turn = guidedTurn(guidedSpec('a1', 'cafe'), 0);
  const reply = compareReply(turn, 'May I have a cup of tea?');
  assert.ok(reply.missing.length);
  assert.equal(reply.text, 'May I have a cup of tea?');
  assert.equal(Object.hasOwn(reply, 'score'), false);
  assert.equal(compareReply(turn, '?.'), null);
  assert.equal(guidedHelp(turn, 'Viết giùm mình một bài luận').kind, 'instructions');
});

test('browser speech recognition populates through callbacks only and cancels on room exit', () => {
  class Recognition {
    start() {
      this.started = true;
    }
    abort() {
      this.aborted = true;
      this.onend();
    }
  }

  const seen = [];
  const callbacks = {
    locale: 'ja-JP',
    onText: (value) => seen.push(value),
    onError: (code) => seen.push(code),
    onEnd: () => seen.push('ended'),
  };
  const recognizer = beginSpeechInput(callbacks, { webkitSpeechRecognition: Recognition });
  assert.equal(recognizer.started, true);
  assert.equal(recognizer.lang, 'ja-JP');
  assert.equal(recognizer.interimResults, false);
  recognizer.onresult({
    resultIndex: 0,
    results: [[{ transcript: ' コーヒーをお願いします。 ' }]],
  });
  assert.deepEqual(seen, ['コーヒーをお願いします。']);
  cancelSpeechInput();
  assert.equal(recognizer.aborted, true);
  recognizer.onresult({ resultIndex: 0, results: [[{ transcript: 'stale' }]] });
  assert.equal(seen.length, 1);

  const denied = beginSpeechInput(callbacks, { SpeechRecognition: Recognition });
  denied.onerror({ error: 'not-allowed' });
  denied.onend();
  assert.deepEqual(seen.slice(1), ['not-allowed', 'ended']);
  assert.match(speechError('not-allowed'), /nhập câu/);
  assert.equal(beginSpeechInput(callbacks, {}), null);
  assert.deepEqual(seen.slice(-2), ['unsupported', 'ended']);
});

test('the guided route renders a typed fallback and privacy text inside the Mew dialogue', async () => {
  globalThis.window = { addEventListener() {} };
  globalThis.document = {
    addEventListener() {},
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  const { guidedRoomMarkup } = await import('../dist/client/features/speaking/guided-room.js');
  for (const [level, locale] of [
    ['t0', 'en-US'],
    ['1', 'zh-CN'],
    ['n5', 'ja-JP'],
  ]) {
    const spec = guidedSpec(level, 'cafe');
    const html = guidedRoomMarkup({
      spec,
      index: 0,
      turns: [],
      backRoute: '#talk',
      canRecognize: false,
    });
    assert.match(html, /Trò chuyện với Mew/);
    assert.ok(html.includes('lang="' + locale + '"'));
    assert.match(html, /data-guided-reply/);
    assert.match(html, /Tự thu, nghe lại trên thiết bị/);
    assert.match(html, /không chấm điểm phát âm/);
    assert.doesNotMatch(html, /data-guided-recognize/);
    assert.doesNotMatch(html, /OpenAI/);

    const speechHtml = guidedRoomMarkup({
      spec,
      index: 0,
      turns: [],
      backRoute: '#talk',
      canRecognize: true,
    });
    assert.match(speechHtml, /dịch vụ nhận dạng riêng/);
    assert.match(speechHtml, /Kiểm tra và sửa phần chữ trước khi gửi/);
  }
  const spec = guidedSpec('a1', 'cafe');
  const finished = guidedRoomMarkup({
    spec,
    index: 4,
    backRoute: '#talk',
    canRecognize: false,
    turns: Array.from({ length: 4 }, () => ({
      ask: 'Hello',
      example: 'Good morning',
      response: '<b onmouseover="x">example</b>',
    })),
  });
  assert.match(finished, /Đã luyện đủ 4 lượt/);
  assert.match(finished, /&lt;b onmouseover/);
  assert.doesNotMatch(finished, /<b onmouseover/);
});

test('Mew route completes all four typed turns and only then logs the study activity', async () => {
  globalThis.window = { addEventListener() {} };
  globalThis.document = {
    addEventListener() {},
    querySelectorAll: () => [],
    querySelector: () => null,
  };

  function widget() {
    return {
      onsubmit: null,
      onclick: null,
      value: '',
      textContent: '',
      innerHTML: '',
      disabled: false,
      isConnected: true,
      focus() {},
      addEventListener() {},
      replaceChildren() {
        this.innerHTML = '';
      },
    };
  }
  const nodes = new Map();
  const el = {
    isConnected: true,
    set innerHTML(value) {
      this.html = value;
      nodes.clear();
    },
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, widget());
      const node = nodes.get(selector);
      node.querySelector = (key) =>
        this.querySelector(key.startsWith('#') || key.startsWith('[') ? key : selector + ' ' + key);
      return node;
    },
    querySelectorAll() {
      return [];
    },
  };
  const fixedQuery = el.querySelector.bind(el);
  el.querySelector = (selector) => {
    const node = fixedQuery(selector);
    if (selector === '[data-guided-reply]')
      node.querySelector = (name) => {
        assert.equal(name, 'textarea');
        return fixedQuery('#guided-response');
      };
    return node;
  };
  const { mountAcademy } = await import('../dist/client/academy.js');
  const events = [];
  await mountAcademy(
    { firstElementChild: el },
    ['talk', 'toeic', 't0', 'chat'],
    (event) => events.push(event),
    [],
  );
  assert.match(el.html, /Trò chuyện với Mew/);
  const spec = guidedSpec('t0', 'cafe');
  for (let index = 0; index < spec.topic.items.length; index++) {
    assert.ok(el.html.includes('Lượt ' + (index + 1) + '/4'));
    assert.equal(events.length, 0);
    el.querySelector('#guided-response').value = guidedTurn(spec, index).example;
    el.querySelector('[data-guided-reply]').onsubmit({ preventDefault() {} });
    assert.match(el.querySelector('[data-guided-result]').innerHTML, /Khớp các thành phần/);
    el.querySelector('[data-guided-next]').onclick();
  }
  assert.match(el.html, /Đã luyện đủ 4 lượt/);
  assert.deepEqual(events, ['talk-t0-guided-cafe']);
});
