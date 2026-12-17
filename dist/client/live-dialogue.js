import { icon, esc } from './ui.js';
import { learnerHeader } from './features/account/account.js';
import { audioData, checkClip } from './feedback.js';
import { recordBlock, leaveMedia } from './media.js';
import { signalAdvice } from './voice-metrics.mjs';

export const hear = (locale, text, label, slow = false) =>
  `<button class="btn" data-voice="${esc(locale)}" data-text="${esc(text)}" data-slow="${slow}">${icon('volume')} ${label}</button>`;
export const meter = (step, total) =>
  `<div class="talk-steps" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
export const checkMarkup = `<button class="textlink" data-signal>Kiểm tra âm lượng và khoảng nghỉ</button><div data-signal-result role="status"></div>`;
export function bindSignal(root, key) {
  const check = root.querySelector('[data-signal]'),
    out = root.querySelector('[data-signal-result]');
  let sequence = 0;
  const recorder = root.querySelector('[data-rec-key]');
  recorder.addEventListener('mew-recording', () => {
    sequence++;
    out.replaceChildren();
  });
  check.onclick = async () => {
    const ticket = ++sequence;
    out.textContent = 'Đang phân tích trên thiết bị…';
    try {
      const { seconds, pauses, bars, issue } = await checkClip(key);
      if (sequence !== ticket) return;
      out.innerHTML = `<div class="talk-wave" aria-hidden="true">${bars.map((n) => `<i style="height:${Math.max(5, n)}%"></i>`).join('')}</div>
    <b>${seconds.toFixed(1)} giây · ${pauses} khoảng nghỉ từ 0,8 giây</b>
    <p>${signalAdvice[issue] || (pauses ? 'Nghe lại từng đoạn và thử ngắt ở ranh giới giữa các ý.' : 'Âm lượng ổn. Thử nghe xen kẽ bản thu với câu mẫu.')}</p>
    <small>Đo tín hiệu tại máy. Bạn cần nghe lại để kiểm tra cách phát âm.</small>`;
    } catch (e) {
      if (ticket === sequence) out.textContent = e.message;
    }
  };
}
export function liveDialogue(el, { track, level, topic, locale, target, back, log }) {
  const turns = [],
    key = 'live-dialogue',
    scene = topic.id;
  const say = (text, label, slow) => hear(locale, text, label, slow);
  function review(row, i) {
    return `<article class="coach-fix"><small>Lượt ${i + 1} · ${row.spoken ? 'AI nghe được' : 'Bạn viết'}</small>
   <p lang="${locale}">${esc(row.answer)}</p><b lang="${locale}">${esc(row.revision)}</b>
   <p>${esc(row.tip)}</p>${row.pronunciation ? `<p>Phát âm · ${esc(row.pronunciation)}</p>` : ''}
   ${say(row.revision, 'Nghe chậm câu sửa', true)}<p>Mew · <span lang="${locale}">${esc(row.reply)}</span></p></article>`;
  }
  function draw() {
    leaveMedia();
    const last = turns.at(-1),
      done = last?.done,
      question = last?.reply || topic.items[0].ask;
    el.innerHTML = `<header class="talk-head"><div><small>${esc(target)} · Hội thoại AI</small><h1>${esc(topic.title)}</h1></div>
    <button class="btn" data-script>Về bài có mẫu</button></header>
    <section class="panel talk-live">
     <small>${done ? 'Đã hoàn thành 3 lượt' : 'Lượt ' + (turns.length + 1) + '/3'} · Mew</small>${meter(turns.length, 3)}
     <h2 tabindex="-1" lang="${locale}">${esc(question)}</h2>
     <div class="actions">${say(question, 'Nghe Mew')}${say(question, 'Nghe chậm', true)}</div>
     ${
       last && !done
         ? `<div class="coach-fix"><small>Câu vừa sửa</small><p lang="${locale}">${esc(last.revision)}</p>
     ${esc(last.pronunciation || last.tip)}<div class="actions">${say(last.revision, 'Nghe câu sửa', true)}</div></div>`
         : ''
     }
     ${
       done
         ? '<button class="btn primary" data-again>Bắt đầu lại</button>'
         : `<div class="ac-form">
      <label>Trả lời Mew<textarea lang="${locale}" rows="3" maxlength="380" placeholder="Viết câu trả lời hoặc dùng micro bên dưới…"></textarea></label>
      ${recordBlock(key)}${checkMarkup}
      <small>Khi bấm gửi, bạn đồng ý gửi phần chữ hoặc bản thu đã chọn (1–45 giây) và tối đa hai lượt trước ở dạng chữ đến OpenAI. Mỗi lần gửi dùng một lượt AI. Tránh đưa thông tin riêng tư vào bài.</small>
      <div class="actions"><button class="btn primary" data-send="text">Gửi câu viết</button><button class="btn" data-send="audio" disabled>Gửi bản thu</button></div>
      <div role="status" data-notice></div></div>`
     }
     <small>Hội thoại chỉ có trong màn hình này. Khi chuyển lượt, bản thu sẽ được bỏ.</small>
    </section>
    ${
      last
        ? `<section class="panel talk-live"><h2>Xem lại hội thoại</h2>
     ${turns.map(review).reverse().join('')}</section>`
        : ''
    }`;
    el.querySelector('[data-script]').onclick = back;
    el.querySelector('h2').focus();
    if (done) {
      el.querySelector('[data-again]').onclick = () => {
        turns.length = 0;
        draw();
      };
      return;
    }
    bindSignal(el, key);
    const info = el.querySelector('[data-notice]'),
      input = el.querySelector('textarea'),
      record = el.querySelector('[data-rec-key]');
    const send = el.querySelector('[data-send="audio"]'),
      buttons = el.querySelectorAll('[data-send],[data-record]');
    let recorded = false;
    record.addEventListener('mew-recording', () => {
      recorded = false;
      send.disabled = true;
    });
    record.addEventListener('mew-recorded', () => {
      recorded = true;
      send.disabled = false;
    });
    for (const b of el.querySelectorAll('[data-send]'))
      b.onclick = async () => {
        const spoken = b === send,
          text = input.value.trim();
        if (!spoken && !text) {
          info.textContent = 'Nhập câu trả lời trước khi gửi.';
          input.focus();
          return;
        }
        if (record.querySelector('.recording,[data-record]:disabled')) {
          info.textContent = 'Hãy dừng thu trước khi gửi.';
          return;
        }
        info.textContent = 'Mew đang đọc bài của bạn…';
        input.disabled = true;
        const headers = { 'Content-Type': 'application/json', ...learnerHeader() };
        el.querySelectorAll('[data-send]').forEach((x) => (x.disabled = true));
        try {
          const audio = spoken ? audioData(key, 45) : null;
          record.querySelector('[data-record]').disabled = true;
          const submission = spoken ? { audio: await audio } : { text };
          if (!info.isConnected) return;
          const r = await fetch('/api/dialogue', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              consent: true,
              track,
              level,
              scene,
              turns: turns.map(({ answer, reply }) => ({ answer, reply })),
              ...submission,
            }),
          });
          if (r.status === 429)
            throw Error(
              'Đã hết lượt hoặc đang xử lý bài khác. Bạn có thể tiếp tục luyện theo mẫu.',
            );
          if ([401, 403].includes(r.status)) throw Error('Hãy đăng nhập lại để dùng hội thoại AI.');
          if (!r.ok) throw Error('Chưa nhận được phản hồi. Hãy thử lại sau hoặc về bài có mẫu.');
          const row = await r.json();
          if (!info.isConnected) return;
          if (row.unclear) throw Error('Mew chưa nghe rõ. Thử thu lại hoặc gõ câu trả lời.');
          log('talk-' + level + '-' + scene + '-' + turns.length);
          turns.push({ ...row, spoken });
          draw();
        } catch (e) {
          info.textContent = e.message;
        } finally {
          input.disabled = false;
          buttons.forEach((x) => (x.disabled = false));
          send.disabled = !recorded;
        }
      };
  }
  draw();
}
