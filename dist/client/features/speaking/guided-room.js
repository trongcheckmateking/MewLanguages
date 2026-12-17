import { esc, icon } from '../../ui.js';
import { leaveMedia, recordBlock, stopVoice } from '../../media.js';
import { bindSignal, checkMarkup, hear } from '../../live-dialogue.js';
import {
  guidedSpec,
  guidedTurn,
  guidedHelp,
  compareReply,
  maxReplyLength,
} from './guided-model.mjs';
import {
  beginSpeechInput,
  cancelSpeechInput,
  recognitionType,
  speechError,
} from './speech-input.mjs';

const recordingSlot = 'live-dialogue';

function historyMarkup(turns, locale) {
  if (!turns.length) return '';
  return `<details class="panel" ${turns.length === 4 ? 'open' : ''}>
    <summary>Xem lại ${turns.length} lượt</summary>
    ${turns
      .map(
        (item, index) => `<article class="coach-fix guided-reply">
      <b>Lượt ${index + 1} · Mew</b><p lang="${locale}">${esc(item.ask)}</p>
      <b>Bạn</b>${
        item.response
          ? `<p lang="${locale}">${esc(item.response)}</p>`
          : '<p>Đã tự thu và nghe lại; không có phần chữ.</p>'
      }
      <b>Một cách trả lời</b><p lang="${locale}">${esc(item.example)}</p>
    </article>`,
      )
      .join('')}
  </details>`;
}

export function guidedRoomMarkup({ spec, index, turns, backRoute, canRecognize }) {
  const { locale, topics, topic } = spec;
  const turn = guidedTurn(spec, index);
  return `<div class="guided-room">
    <header class="talk-head">
      <div><small>Luyện giao tiếp · Có kịch bản</small><h1>Trò chuyện với Mew</h1></div>
      <a class="btn" href="${esc(backRoute)}">Về bài luyện</a>
    </header>
    <p class="guided-notice">Luyện miễn phí, không cần bật AI. Chữ và bản thu không lưu vào tài khoản. Mew dùng một câu mẫu để bạn tự đối chiếu, không chấm điểm phát âm.</p>
    <label class="guided-scene">Tình huống
      <select data-guided-topic>${topics.map((item) => `<option value="${esc(item.id)}" ${item === topic ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}</select>
    </label>
    ${
      turn
        ? `<section class="panel guided-reply">
      <small>Lượt ${index + 1}/${topic.items.length} · Mew hỏi</small>
      <header class="guided-turn">
        <h2 lang="${locale}" tabindex="-1" data-guided-focus>${esc(turn.ask)}</h2>
        <div class="actions">${hear(locale, turn.ask, 'Nghe Mew')}${hear(locale, turn.ask, 'Nghe chậm', true)}</div>
      </header>
      <p class="guided-notice">${esc(turn.goal)}</p>
      ${turn.stretchGoal ? `<details><summary>Thử thêm theo trình độ</summary><p>${esc(turn.stretchGoal)}</p></details>` : ''}
      <form class="guided-composer" data-guided-reply>
        <label for="guided-response">Câu của bạn</label>
        <textarea id="guided-response" rows="3" maxlength="${maxReplyLength}" lang="${locale}" placeholder="Nói hoặc nhập câu trả lời…"></textarea>
        <div class="actions">
          ${canRecognize ? `<button class="btn" type="button" data-guided-recognize aria-pressed="false">${icon('mic')} Nói để nhập chữ</button>` : ''}
          <button class="btn primary" type="submit">Gửi câu</button>
        </div>
        <small class="guided-notice">${
          canRecognize
            ? 'Chỉ mở micro khi bạn bấm. Trình duyệt có thể gửi âm thanh đến dịch vụ nhận dạng riêng của nó. Kiểm tra và sửa phần chữ trước khi gửi.'
            : 'Trình duyệt không có nhận dạng giọng nói. Bạn vẫn có thể nhập chữ hoặc tự thu và nghe lại.'
        }</small>
        <div data-guided-status role="status"></div>
      </form>
      <details class="guided-help" data-guided-self>
        <summary>Tự thu, nghe lại trên thiết bị</summary>
        ${recordBlock(recordingSlot)}${checkMarkup}
        <button type="button" class="btn" data-guided-local disabled>Đối chiếu sau khi tự nghe</button>
        <p class="guided-notice">Bản thu chỉ giữ trong lượt này. Kiểm tra âm lượng và khoảng nghỉ, không đánh giá phát âm.</p>
      </details>
      <div data-guided-result></div>
      <form class="guided-help" data-guided-help>
        <label>Hỏi về lượt này
          <input type="text" maxlength="100" placeholder="Yêu cầu, Gợi ý hoặc Cách đọc">
        </label>
        <button type="submit" class="btn">Hỏi Mew</button>
      </form>
      <div class="guided-hint" data-guided-hint role="status"></div>
    </section>`
        : `<section class="panel guided-reply">
      <h2 tabindex="-1" data-guided-focus>Đã luyện đủ ${turns.length} lượt</h2>
      <p>Thử nói lại một câu theo cách của bạn trước khi chuyển tình huống.</p>
      <div class="actions"><button class="btn primary" type="button" data-guided-again>Luyện lại</button></div>
    </section>`
    }
    ${historyMarkup(turns, locale)}
  </div>`;
}

export function mountGuidedRoom(root, { track, level, log }) {
  let spec = guidedSpec(level);
  if (!spec || !root.isConnected) return;

  const backRoute = '#talk/' + track + '/' + level;
  let turns = [];

  function draw(focus = true) {
    leaveMedia();
    const index = turns.length;
    const turn = guidedTurn(spec, index);
    const canRecognize = Boolean(recognitionType());
    root.innerHTML = guidedRoomMarkup({ spec, index, turns, backRoute, canRecognize });
    if (focus) root.querySelector('[data-guided-focus]').focus();

    const select = root.querySelector('[data-guided-topic]');
    select.onchange = () => {
      const next = guidedSpec(level, select.value);
      if (next.topic.id === spec.topic.id) return;
      if (
        ((turns.length && turn) || root.querySelector('#guided-response')?.value.trim()) &&
        !window.confirm('Đổi tình huống và bỏ những lượt chưa hoàn thành?')
      ) {
        select.value = spec.topic.id;
        return;
      }
      spec = next;
      turns = [];
      draw();
    };
    if (!turn) {
      root.querySelector('[data-guided-again]').onclick = () => {
        turns = [];
        draw();
      };
      return;
    }

    const notice = root.querySelector('[data-guided-status]');
    const output = root.querySelector('[data-guided-result]');
    const composer = root.querySelector('[data-guided-reply]');
    const input = composer.querySelector('textarea');
    const ask = root.querySelector('[data-guided-help]');
    const hint = root.querySelector('[data-guided-hint]');
    const recorder = root.querySelector('[data-rec-key]');
    const recordButton = recorder.querySelector('[data-record]');
    const localButton = root.querySelector('[data-guided-local]');
    const recognizeButton = root.querySelector('[data-guided-recognize]');
    let recognizer = null;
    let recorded = false;
    let recording = false;

    function recognizeState(listening) {
      if (!recognizeButton) return;
      recognizeButton.setAttribute('aria-pressed', String(listening));
      recognizeButton.innerHTML =
        icon(listening ? 'stop' : 'mic') + (listening ? ' Dừng nghe' : ' Nói để nhập chữ');
      recordButton.disabled = listening;
      for (const button of root.querySelectorAll('[data-voice]')) button.disabled = listening;
    }

    if (recognizeButton) {
      recognizeButton.onclick = () => {
        if (recognizer) {
          try {
            recognizer.stop();
          } catch {
            cancelSpeechInput();
            recognizer = null;
            recognizeState(false);
          }
          return;
        }

        if (recording || recordButton.disabled) return;
        const prior = input.value;
        stopVoice();
        recorder.querySelector('audio').pause();
        recognizeState(true);
        notice.textContent = 'Mew đang nghe…';
        recognizer = beginSpeechInput({
          locale: spec.locale,
          onText(text) {
            if (!input.isConnected) return;
            if (input.value !== prior) {
              notice.textContent = 'Bạn vừa chỉnh câu. Mew không thay thế nội dung bạn đang gõ.';
              return;
            }
            input.value = text.slice(0, maxReplyLength);
            output.replaceChildren();
            notice.textContent = 'Đã nhập phần chữ nhận dạng. Kiểm tra rồi bấm Gửi câu.';
          },
          onError(code) {
            if (notice.isConnected) notice.textContent = speechError(code);
          },
          onEnd() {
            recognizer = null;
            if (!notice.isConnected) return;
            recognizeState(false);
            if (notice.textContent === 'Mew đang nghe…')
              notice.textContent = 'Đã dừng nghe. Bạn có thể nhập câu.';
          },
        });
      };
    }

    function accept(response) {
      turns.push({ ask: turn.ask, example: turn.example, response });
      if (!guidedTurn(spec, turns.length)) log('talk-' + level + '-guided-' + spec.topic.id);
      draw();
    }

    function showComparison(comparison) {
      const detail = comparison
        ? comparison.missing.length
          ? 'Chưa khớp với mẫu: ' + comparison.missing.join(' · ') + '.'
          : 'Khớp các thành phần trong câu mẫu.'
        : 'Tự nghe xen kẽ câu mẫu và bản thu của bạn.';
      output.innerHTML = `<article class="coach-fix guided-reply">
        ${comparison ? `<b>Bạn</b><p lang="${spec.locale}">${esc(comparison.text)}</p>` : '<b>Bạn đã tự thu âm</b>'}
        <b>Một cách trả lời</b><p lang="${spec.locale}">${esc(turn.example)}</p>
        <p>${esc(detail)} Cách nói khác vẫn có thể đúng.</p>
        <div class="actions">${hear(spec.locale, turn.example, 'Nghe mẫu chậm', true)}
          <button class="btn primary" type="button" data-guided-next>${index + 1 < spec.topic.items.length ? 'Sang lượt sau' : 'Hoàn thành'}</button>
        </div>
      </article>`;
      const next = output.querySelector('[data-guided-next]');
      next.onclick = () => {
        if (recognizer || recording || recordButton.disabled) {
          notice.textContent = 'Hãy dừng micro trước khi sang lượt sau.';
          return;
        }
        accept(comparison?.text || '');
      };
      next.focus();
    }

    input.addEventListener('input', () => output.replaceChildren());
    composer.onsubmit = (event) => {
      event.preventDefault();
      if (recognizer || recording || recordButton.disabled) {
        notice.textContent = 'Hãy dừng micro trước khi gửi câu.';
        return;
      }
      const reply = compareReply(turn, input.value);
      if (!reply) {
        notice.textContent = 'Hãy nhập câu trả lời hoặc tự thu và nghe lại.';
        input.focus();
        return;
      }
      notice.textContent = '';
      showComparison(reply);
    };

    bindSignal(root, recordingSlot);
    recorder.addEventListener('mew-recording', () => {
      recording = true;
      recorded = false;
      output.replaceChildren();
      localButton.disabled = true;
      if (recognizeButton) recognizeButton.disabled = true;
    });
    recorder.addEventListener('mew-recording-ended', () => {
      recording = false;
      if (recognizeButton) recognizeButton.disabled = false;
    });
    recorder.addEventListener('mew-recorded', () => {
      recording = false;
      recorded = true;
      localButton.disabled = false;
      if (recognizeButton) recognizeButton.disabled = false;
    });
    localButton.onclick = () => {
      if (recorded && !recognizer) showComparison(null);
    };
    ask.onsubmit = (event) => {
      event.preventDefault();
      const help = guidedHelp(turn, ask.querySelector('input').value);
      hint.innerHTML = help
        ? `<b>${esc(help.label)}</b><p ${
            help.lang
              ? `lang="${esc(help.lang)}"`
              : help.kind === 'example'
                ? `lang="${spec.locale}"`
                : ''
          }>${esc(help.text)}</p>
        ${help.kind === 'example' ? hear(spec.locale, help.text, 'Nghe câu gợi ý', true) : ''}`
        : 'Hãy nhập câu hỏi ngắn.';
    };
  }
  draw(false);
}
