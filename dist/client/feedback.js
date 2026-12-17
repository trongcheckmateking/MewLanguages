import { esc, icon, toast } from './ui.js';
import { readDoc, saveDoc, aiEnabled, learnerHeader } from './features/account/account.js';
import { signal, signalAdvice } from './voice-metrics.mjs';
import { readClip } from './media.js';

export async function gradeSubmission(submission) {
  const result = await fetch('/api/grade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submission),
  });
  if (!result.ok)
    throw Error('Chưa chấm được (' + result.status + '). Hãy kiểm tra nội dung và thử lại.');
  return result.json();
}

async function samplesFor(key, maxSeconds = 180) {
  if (document.querySelector('[data-rec-key] .recording,[data-rec-key] [data-record]:disabled'))
    throw Error('Dừng thu và chờ bản thu sẵn sàng.');
  if (!window.AudioContext || !window.OfflineAudioContext)
    throw Error('Thiết bị chưa hỗ trợ phân tích bản thu. Bạn vẫn có thể nghe lại.');
  const clip = await readClip(key);
  if (!clip) throw Error('Hãy thu âm rồi bấm Dừng thu trước khi kiểm tra.');
  const decoder = new AudioContext();
  let source;
  try {
    source = await decoder.decodeAudioData(await clip.arrayBuffer());
  } finally {
    await decoder.close();
  }
  if (source.duration < 1 || source.duration > maxSeconds + 1)
    throw Error('Bản thu cần dài từ 1 đến ' + maxSeconds + ' giây.');
  const samples = Math.min(16000 * maxSeconds, Math.floor(source.duration * 16000));
  const context = new OfflineAudioContext(1, samples, 16000);
  const track = context.createBufferSource();
  track.buffer = source;
  track.connect(context.destination);
  track.start(0);
  return (await context.startRendering()).getChannelData(0);
}
export async function checkClip(key) {
  return signal(await samplesFor(key));
}
export async function audioData(key, maxSeconds = 180) {
  const pcm = await samplesFor(key, maxSeconds),
    samples = pcm.length;
  if (signal(pcm).issue === 'silent') throw Error(signalAdvice.silent);
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const u32 = (offset, value) => view.setUint32(offset, value, true);
  const u16 = (offset, value) => view.setUint16(offset, value, true);
  const label = (offset, value) => bytes.set(new TextEncoder().encode(value), offset);
  label(0, 'RIFF');
  u32(4, 36 + samples * 2);
  label(8, 'WAVEfmt ');
  u32(16, 16);
  u16(20, 1);
  u16(22, 1);
  u32(24, 16000);
  u32(28, 32000);
  u16(32, 2);
  u16(34, 16);
  label(36, 'data');
  u32(40, samples * 2);
  for (let i = 0; i < samples; i++)
    view.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(binary);
}

export function feedbackMarkup(result, kind) {
  if (!result) return '';
  const ai = result.method === 'ai';
  const vocab = !ai && (kind === 'vocab' || result.method === 'vocab-checklist');
  const title = ai
    ? 'Điểm luyện tập AI' + (result.target ? ' · ' + esc(result.target) : '')
    : result.method === 'transcript'
      ? 'Độ khớp lời đọc'
      : 'Tiêu chí hình thức đạt được';
  let content = '';
  if (ai) {
    if (Number.isFinite(result.previousScore)) {
      const delta = result.score - result.previousScore;
      content = `<p class="coach-delta">Lần trước ${result.previousScore}/100 · ${delta === 0 ? 'Giữ nguyên' : (delta > 0 ? 'Tăng ' : 'Giảm ') + Math.abs(delta) + ' điểm'}</p>`;
    }
    content += (result.criteria || [])
      .map(
        (c) =>
          `<div class="grade-item"><strong>${esc(c.label)} · ${Number(c.points)}/5</strong><progress class="coach-meter" max="5" value="${Number(c.points)}" aria-label="${esc(c.label)}"></progress><p>${esc(c.evidence)}</p><p>${esc(c.advice)}</p></div>`,
      )
      .join('');
    if (Array.isArray(result.corrections))
      content += result.corrections
        .map(
          (c) =>
            `<div class="coach-fix"><del>${esc(c.before)}</del> → <strong>${esc(c.after)}</strong><p>${esc(c.reason)}</p></div>`,
        )
        .join('');
    if (result.drill?.phrase)
      content += `<div class="coach-fix"><h3>Luyện một cụm ngắn</h3><strong>${esc(result.drill.phrase)}</strong>
      <p>${esc(result.drill.hint)}</p><button class="btn" data-voice="${esc(result.locale || 'en-US')}" data-slow="true" data-text="${esc(result.drill.phrase)}">${icon('volume')} Nghe chậm</button></div>`;
    content += `<h3>Gợi ý diễn đạt</h3><p lang="${esc(result.locale || 'en')}">${esc(result.revision)}</p><h3>Lần luyện tiếp theo</h3><p>${esc(result.next)}</p>`;
  } else if (result.method === 'transcript') {
    content = `<p>${Number(result.errors)} từ cần đối chiếu. Điểm dựa trên lời chép. Hãy nghe lại bản thu để tự kiểm tra phát âm.</p>`;
    content += (result.edits || [])
      .map((e) => `<p>${esc(e.actual || '…')} · mẫu <b>${esc(e.expected || '—')}</b></p>`)
      .join('');
  } else {
    content = `<ul>${(result.checks || []).map((c) => `<li>${c.pass ? 'Đạt' : 'Xem lại'} · ${esc(c.label)}</li>`).join('')}</ul>
      <small>Hệ thống kiểm tra từ khóa và hình thức. Cách diễn đạt khác vẫn có thể đúng.</small>`;
  }
  if (vocab)
    return `<div class="grade-result"><h3>Kiểm tra hình thức câu</h3>${content}<small>Chỉ nhận biết một số lỗi phổ biến. Kết quả chưa xác nhận câu đúng nghĩa hoặc tự nhiên.</small></div>`;
  return `<div class="grade-result"><h3>${title} · ${Number(result.score)}/100</h3>${content}<small>Điểm tham khảo cho lần chấm gần nhất.</small></div>`;
}

export function gradeBox(kind, index) {
  const speaking = kind === 'speaking',
    key = kind + '-' + index;
  const ai = aiEnabled();
  const previous = feedbackMarkup(readDoc('feedback')?.[key], kind);
  return `<section class="grade-box" data-kind="${kind}" data-index="${index}">
    <h3>${icon('target')} Nhận xét bài làm</h3>
    ${
      ai
        ? `<p class="helper">Khi bấm chấm bằng AI, bạn đồng ý gửi ${speaking ? 'bản thu âm' : 'nội dung bài viết'} và đề bài tới OpenAI để nhận góp ý. Mỗi lần gửi sử dụng một lượt.</p>
    <button class="btn primary" data-grade="ai">Chấm bằng AI</button>`
        : ''
    }
    ${speaking ? `<label class="field-name" for="spoken-text">Lời bạn đã nói</label><textarea id="spoken-text" rows="3" lang="en" maxlength="3000" placeholder="Gõ lại lời đã nói để đối chiếu nội dung…"></textarea>` : ''}
    <button class="btn" data-grade="rules">${speaking ? 'Đối chiếu lời nói' : 'Kiểm tra nhanh'}</button>
    <p class="grade-message" role="status"></p><div class="grade-view">${kind === 'vocab' && previous ? `<details><summary>Nhận xét của lần kiểm tra trước</summary>${previous}</details>` : previous}</div>
  </section>`;
}

export function storeFeedback(key, entry) {
  const existing = readDoc('feedback') || {},
    prior = existing[key];
  if (
    entry.method === 'ai' &&
    prior?.method === 'ai' &&
    entry.target === prior.target &&
    Number.isFinite(prior.score)
  )
    entry.previousScore = prior.score;
  const result = { ...existing, [key]: entry };
  if (
    Object.keys(result).length > 650 ||
    new TextEncoder().encode(JSON.stringify(result)).length > 1400000
  ) {
    toast('Kho nhận xét đã đầy. Nhận xét mới chỉ hiển thị trong lần chấm này.');
    return false;
  }
  saveDoc('feedback', result);
  return true;
}

export function feedbackHistory(words, lessons) {
  const entries = Object.entries(readDoc('feedback') || {})
    .filter(([k]) => !k.startsWith('coach:'))
    .sort((a, b) => b[1].at - a[1].at);
  if (!entries.length) return '';
  return `<section class="section panel"><h2 class="small-title">Nhận xét gần đây</h2>${entries
    .slice(0, 8)
    .map(([key, entry]) => {
      const [kind, n] = key.split('-'),
        index = Number(n);
      const title = kind === 'vocab' ? words[index]?.word : lessons[kind]?.[index]?.title;
      if (!title) return '';
      const url = kind === 'vocab' ? 'word/' + index : 'lesson/' + kind + '/' + index;
      return `<a class="path-task" href="#${esc(url)}"><b>${esc(title)}</b><span>${kind === 'vocab' && entry.method !== 'ai' ? 'Kiểm tra hình thức' : (entry.method === 'ai' ? 'AI' : 'Đối chiếu') + ' · ' + Number(entry.score) + '/100'}</span></a>`;
    })
    .join('')}</section>`;
}

export async function aiGrade(input) {
  const r = await fetch('/api/grade/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...learnerHeader() },
    body: JSON.stringify({ ...input, consent: true }),
  });
  if (r.status === 429)
    throw Error('Đã hết lượt chấm hoặc đang có bài được xử lý. Hãy thử lại sau.');
  if (r.status === 401 || r.status === 403) throw Error('Đăng nhập lại để chấm bằng AI.');
  if (!r.ok) throw Error('Chưa nhận được nhận xét AI. Bạn có thể dùng phần kiểm tra nhanh.');
  return r.json();
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-grade]');
  if (!button) return;
  const box = button.closest('.grade-box'),
    msg = box.querySelector('.grade-message');
  const { kind } = box.dataset,
    index = Number(box.dataset.index),
    key = kind + '-' + index;
  const useAI = button.dataset.grade === 'ai';
  const buttons = box.querySelectorAll('button');
  const input = { kind, index };
  buttons.forEach((b) => (b.disabled = true));
  msg.textContent = 'Đang chấm bài…';
  try {
    if (useAI && kind === 'speaking') input.audio = await audioData(key);
    else {
      input.text = document
        .querySelector(kind === 'speaking' ? '#spoken-text' : '#draft')
        .value.trim();
      if (!input.text)
        throw Error(
          kind === 'speaking' ? 'Hãy nhập lời bạn đã nói.' : 'Hãy viết câu trả lời trước khi chấm.',
        );
    }
    const result = useAI ? await aiGrade(input) : await gradeSubmission(input);
    if (
      kind === 'vocab' &&
      box.isConnected &&
      input.text !== document.querySelector('#draft')?.value.trim()
    ) {
      msg.textContent = 'Câu đã thay đổi. Bấm kiểm tra lại để nhận xét câu mới.';
      return;
    }
    const entry = { ...result, at: Date.now() };
    const stored = storeFeedback(key, entry);
    if (box.isConnected) box.querySelector('.grade-view').innerHTML = feedbackMarkup(entry, kind);
    else if (stored) toast('Đã chấm bài. Xem nhận xét trong Tiến độ.');
    msg.textContent = '';
  } catch (err) {
    msg.textContent = err.message;
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
});
