import { icon, esc, toast } from '../../ui.js';
import { tabStore, profile, aiEnabled, learnerHeader } from '../account/account.js';
import { levelOf } from '../../course.mjs';
import { chapters } from '../../phrases.mjs';
import { audioData, feedbackMarkup, aiGrade } from '../../feedback.js';
import { mountRecorder, recordBlock, leaveMedia } from '../../media.js';
import { exchange } from '../../talk-goals.mjs';
import { readingFor } from './dialogue-reading.mjs';
import { usageAdvice } from '../../vocab-check.mjs';
import { liveDialogue, meter, hear, checkMarkup, bindSignal } from '../../live-dialogue.js';
import { newestTalk, readyDialogue, talkKey } from '../../return-point.js';
import { compareExample, scenes, dialogueTask } from './dialogue-model.mjs';
export async function dialogue(el, t, log, requested) {
  if (!el.isConnected) return;
  const level = levelOf(profile(), t);
  if (requested === 'chat') {
    const { mountGuidedRoom } = await import('./guided-room.js');
    if (el.isConnected) mountGuidedRoom(el, { track: t, level, log });
    return;
  }
  const { locale } = chapters[level],
    topics = scenes(level);
  const store = tabStore(),
    recent = newestTalk(t, level, store);
  let scene = topics.some((s) => s.id === requested) ? requested : recent?.scene || 'cafe',
    step = 0,
    history = [];
  const draftId = () => talkKey(t, level, scene);
  function loadTopic(id) {
    scene = id;
    const route = '#talk/' + t + '/' + level + '/' + scene;
    if (location.hash !== route) window.history.replaceState(null, '', route);
    const draft = store.get(draftId()),
      items = topics.find((s) => s.id === id).items;
    history = readyDialogue(draft)
      ? draft.turns.map((turn, i) => ({
          text: turn.text,
          first: turn.first,
          last: '',
          q: items[i],
        }))
      : [];
    step = history.length;
    draw(readyDialogue(draft) ? draft : null);
  }
  function draw(draft = null) {
    leaveMedia();
    const topic = topics.find((s) => s.id === scene),
      q = topic.items[step],
      writing = scene === 'lesson';
    const key = 'dialogue-' + level + '-' + scene + '-' + step,
      task = dialogueTask(level, scene, step);
    const say = (text, label, slow) => hear(locale, text, label, slow);
    const guide = readingFor(locale, scene, step),
      bonus = scene === 'exchange' ? exchange[level] : null;
    const reading = (part) =>
      guide
        ? `<details><summary>Xem ${guide.name} ${part === 'ask' ? 'câu hỏi' : 'câu mẫu'}</summary><p lang="${guide.lang}">${esc(guide[part])}</p></details>`
        : '';
    const cue =
      locale === 'zh-CN'
        ? 'Đọc chậm từng âm tiết, rồi nối lại và giữ đúng thanh điệu.'
        : locale === 'ja-JP'
          ? 'Gõ nhịp khi đọc. Chú ý độ dài nguyên âm và khoảng dừng ở っ.'
          : 'Nhấn vào từ mang ý chính. Đọc lại cả cụm, giữ rõ âm cuối.';
    el.innerHTML = `<header class="talk-head"><div><small>${esc(task.target)} · Lượt ${step + 1}/4</small><h1>${writing ? 'Viết theo chủ đề' : 'Đối thoại và phát âm'}</h1></div>
  <a class="btn" href="#talk/${t}/${level}/chat">${icon('chat')} Trò chuyện theo kịch bản</a>
  ${!writing && aiEnabled() ? `<span data-balance role="status">Đang kiểm tra lượt AI…</span><button class="btn primary" data-live>${icon('spark')} Đối thoại AI · 3 lượt</button>` : ''}</header>
  <nav aria-label="Tình huống" class="talk-scenes">${topics.map((s) => `<button class="btn" data-scene="${s.id}" aria-pressed="${scene === s.id}">${s.id === 'lesson' ? 'Viết · ' : ''}${esc(s.title)}</button>`).join('')}</nav>
  <div class="ac-split"><section class="panel ac-tint talk-card"><small>${writing ? 'Diễn đạt lại' : 'Mew hỏi'}</small>${meter(step, 4)}<h2 lang="${writing ? 'vi' : locale}">${esc(q.ask)}</h2>
   ${reading('ask')}<p>${esc(q.vi)}</p>
   ${
     q.criterion
       ? `<div class="coach-fix"><b>Thử sức · ${esc(task.target)}</b><p>${esc(q.criterion)}</p>
   <details><summary>Câu hỏi mở rộng</summary>${
     bonus
       ? `<p lang="${locale}">${esc(bonus.question)}</p>
   ${say(bonus.question, 'Nghe câu mở rộng')}<p>${esc(bonus.task)}</p>
   <details><summary>Gợi ý trả lời theo mốc</summary>${bonus.askReading ? `<small>${esc(bonus.askReading)}</small>` : ''}
   <p lang="${locale}">${esc(bonus.sample)}</p>${bonus.replyReading ? `<small>${esc(bonus.replyReading)}</small>` : ''}
   <div class="actions">${say(bonus.sample, 'Nghe gợi ý', true)}</div></details>`
       : esc(q.follow)
   }</details></div>`
       : ''
   }
   ${writing ? '' : `<div class="actions">${say(q.ask, 'Nghe câu hỏi')}${say(q.ask, 'Nghe chậm câu hỏi', true)}</div>`}
   <details class="talk-model"><summary>${writing ? 'Xem câu mẫu' : 'Luyện nói theo mẫu'}</summary><h3 lang="${locale}">${esc(q.text)}</h3>${reading('reply')}${q.reading ? '<p>' + esc(q.reading) + '</p>' : ''}
   <div class="actions">${say(q.text, 'Nghe câu mẫu')}${say(q.text, 'Nghe chậm', true)}</div><p>${esc(q.why || cue)}</p>
   ${aiEnabled() ? '<small>Muốn kiểm tra cách đọc câu này? Thu âm rồi chọn “Chấm đọc theo mẫu” trong phần Gia sư AI.</small>' : ''}</details>
   ${recordBlock(key)}${checkMarkup}<small>Bản thu được giữ trên thiết bị. Thu lại sẽ thay bản cũ của lượt này.</small></section>
  <section class="panel ac-form talk-card"><label>Câu trả lời của bạn<textarea lang="${locale}" rows="4" maxlength="380" placeholder="Viết câu của bạn hoặc chép lời vừa nói…"></textarea></label>
   <div class="tab-save"><span data-draft-state>${draft ? 'Đã mở lại bản nháp trong thẻ này.' : 'Tự lưu phần chữ trong thẻ này hôm nay.'}</span><button data-clear-draft ${draft ? '' : 'hidden'}>Xóa nháp</button></div>
   <div class="actions"><button class="btn primary" data-compare>Đối chiếu câu</button><button class="btn" data-voice="${locale}" data-read="my-response">Nghe bài viết</button></div>
   <div data-result aria-live="polite"></div>
   ${
     aiEnabled()
       ? `<details><summary>Gia sư AI</summary><p>Khi bấm chấm, bạn đồng ý gửi đề và bài viết hoặc bản thu đã chọn đến OpenAI. Mỗi lần gửi dùng một lượt AI.</p><div class="actions">
    <button class="btn" data-ai-task="speaking">Chấm nói tự do</button><button class="btn" data-ai-task="shadow">Chấm đọc theo mẫu</button><button class="btn" data-ai-task="writing">Chấm bài viết</button></div><div data-answer aria-live="polite"></div></details>`
       : '<small>Đang dùng bài mẫu trên máy. Chấm bài và hội thoại AI cần đăng nhập và máy chủ đã bật AI.</small>'
   }
   <button class="btn" data-forward>${step === 3 ? 'Xem lại 4 lượt' : 'Lượt tiếp theo'} ${icon('arrow')}</button></section></div>`;
    const balance = el.querySelector('[data-balance]');
    if (balance)
      fetch('/api/account/overview', { cache: 'no-store', headers: learnerHeader() })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(({ ai }) => {
          if (!balance.isConnected) return;
          balance.textContent =
            'Còn ' +
            ai.remaining +
            ' lượt AI hôm nay. ' +
            (ai.remaining < 3 ? 'Bài có mẫu luôn miễn phí.' : 'Mỗi câu gửi dùng 1 lượt.');
          if (!ai.remaining) el.querySelector('[data-live]').disabled = true;
        })
        .catch(() => {
          balance.textContent = 'Chưa đọc được số lượt AI còn lại.';
        });
    bindSignal(el, key);
    const live = el.querySelector('[data-live]');
    if (live)
      live.onclick = () =>
        liveDialogue(el, {
          track: t,
          level,
          topic,
          locale,
          target: task.target,
          back: () => loadTopic(scene),
          log,
        });
    const input = el.querySelector('textarea'),
      out = el.querySelector('[data-result]');
    input.id = 'my-response';
    input.value = draft?.current || '';
    let first = draft?.first || '',
      last = '';
    const status = el.querySelector('[data-draft-state]'),
      clear = el.querySelector('[data-clear-draft]');
    const remember = () => {
      const turns = history.map((h) => ({ first: h.first, text: h.text })),
        current = input.value;
      if (!current && !first && !turns.length) {
        store.remove(draftId());
        clear.hidden = true;
        status.textContent = 'Chưa nhập câu trả lời.';
        return;
      }
      const ok = store.put(draftId(), { current, first, turns });
      clear.hidden = false;
      status.textContent = ok
        ? 'Đã lưu nháp trong thẻ này hôm nay.'
        : 'Trình duyệt không lưu được nháp.';
    };
    input.oninput = () => {
      out.replaceChildren();
      remember();
    };
    clear.onclick = () => {
      if (confirm('Xóa phần chữ đã nhập cho tình huống này? Bản ghi âm được giữ nguyên.')) {
        store.remove(draftId());
        loadTopic(scene);
      }
    };
    const mark = () => log('talk-' + level + '-' + scene + '-' + step);
    el.querySelector('[data-compare]').onclick = () => {
      const text = input.value.trim();
      if (!text) return toast('Nhập câu của bạn để đối chiếu.');
      const missed = compareExample(q.text, text).filter((x) => !x.found);
      const advice = locale.startsWith('en-') ? usageAdvice('', text) : '';
      out.innerHTML = `${advice ? '<p class="coach-fix">' + esc(advice) + '</p>' : ''}<p lang="${locale}">${esc(q.text)}</p><small>${missed.length ? 'Từ hoặc chữ chưa khớp theo thứ tự · ' + esc(missed.map((x) => x.word).join(' · ')) + '.' : 'Đã có đủ các thành phần của câu mẫu.'} Cách diễn đạt khác vẫn có thể đúng.</small>
    ${first ? '<p>Bản đầu · ' + esc(first) + '</p>' : ''}<button class="textlink" data-rewrite>Viết lại</button>`;
      if (!first) first = text;
      remember();
      out.querySelector('button').onclick = () => {
        input.select();
        input.focus();
      };
      mark();
    };
    const scores = {};
    for (const btn of el.querySelectorAll('[data-ai-task]'))
      btn.onclick = async () => {
        const kind = btn.dataset.aiTask,
          text = input.value.trim(),
          answer = el.querySelector('[data-answer]');
        if (kind === 'writing' && !text) return toast('Nhập câu trả lời trước.');
        const buttons = el.querySelectorAll('[data-ai-task]'),
          mic = el.querySelector('[data-record]');
        if (kind !== 'writing' && (mic.disabled || mic.classList.contains('recording')))
          return toast('Dừng thu và chờ bản thu sẵn sàng.');
        buttons.forEach((b) => (b.disabled = true));
        answer.textContent = 'Đang gửi bài…';
        try {
          const grade = { level, scene, step },
            spoken = kind !== 'writing';
          if (spoken) {
            const audio = audioData(key);
            mic.disabled = true;
            grade.audio = await audio;
          } else grade.text = text;
          if (!answer.isConnected) return;
          const result = await aiGrade({
            ...grade,
            kind: spoken ? 'speaking' : 'writing',
            ...(kind === 'shadow' ? { shadow: true } : {}),
          });
          if (!answer.isConnected) return;
          if (!spoken && text !== input.value.trim()) {
            answer.textContent = 'Bạn đã sửa câu. Hãy chấm lại bản mới.';
            return;
          }
          if (Number.isFinite(scores[kind])) result.previousScore = scores[kind];
          scores[kind] = result.score;
          answer.innerHTML = feedbackMarkup(result);
          last = result.next;
          mark();
        } catch (e) {
          answer.textContent = e.message;
        } finally {
          buttons.forEach((b) => (b.disabled = false));
          if (kind !== 'writing') mic.disabled = false;
        }
      };
    for (const b of el.querySelectorAll('[data-scene]'))
      b.onclick = () => {
        if (scene !== b.dataset.scene) loadTopic(b.dataset.scene);
      };
    el.querySelector('[data-forward]').onclick = () => {
      if (el.querySelector('[data-ai-task]:disabled'))
        return toast('Đợi Mew chấm xong để xem nhận xét.');
      if (el.querySelector('.recording,[data-record]:disabled'))
        return toast('Dừng thu trước khi chuyển lượt.');
      const clip = !el.querySelector('audio').hidden;
      if (!input.value.trim() && !clip)
        return toast('Viết một câu hoặc thu âm trước khi chuyển lượt.');
      mark();
      history.push({ q, first, text: input.value.trim(), clip, last });
      if (++step < 4) {
        const draft = {
          current: '',
          first: '',
          turns: history.map((h) => ({ first: h.first, text: h.text })),
        };
        const ok = store.put(draftId(), draft);
        draw(ok ? draft : null);
        el.querySelector('[data-draft-state]').textContent = ok
          ? 'Đã lưu các lượt trước trong thẻ này.'
          : 'Trình duyệt không lưu được nháp.';
        return;
      }
      store.remove(draftId());
      leaveMedia();
      el.innerHTML = `<header><small>${esc(task.target)}</small><h1>${esc(topic.title)}</h1></header>${history
        .map(
          (h) => `<section class="panel"><b>${esc(h.q.ask)}</b>
     ${h.first && h.first !== h.text ? '<p>Bản đầu · ' + esc(h.first) + '</p>' : ''}<p>Bạn · ${esc(h.text || (h.clip ? 'Đã thu âm' : 'Chưa nhập chữ'))}</p>
     <p>Mẫu · ${esc(h.q.text)}</p><small>${esc(h.last)}</small></section>`,
        )
        .join(
          '',
        )}<div class="actions"><button class="btn primary">Luyện lại</button><a class="btn" href="#goals/${t}">Về mục tiêu</a></div>`;
      el.querySelector('button').onclick = () => {
        history = [];
        step = 0;
        draw();
      };
    };
    mountRecorder();
  }
  loadTopic(scene);
}
