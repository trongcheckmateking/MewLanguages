import { cancelSpeechInput, listeningForSpeech } from './features/speaking/speech-input.mjs';
import { voiceDB } from './features/account/account.js';
import { icon, toast, esc } from './ui.js';
export function tutorMediaBusy() {
  return !!(
    pending ||
    listeningForSpeech() ||
    recording?.rec?.state === 'recording' ||
    (player && !player.paused) ||
    window.speechSynthesis?.speaking
  );
}
let urls = {},
  player = null,
  utterance = null,
  activeButton = null,
  sequence = 0;
export function setAudioIndex(index) {
  urls = index;
}
export function stopVoice() {
  sequence++;
  if (player) {
    player.pause();
    player = null;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
  utterance = null;
  if (activeButton) {
    activeButton.classList.remove('playing');
    activeButton.setAttribute('aria-pressed', 'false');
  }
  activeButton = null;
}
export function speak(text, button, slow = false, locale = 'en-US', audioId = '') {
  const same = button === activeButton;
  stopVoice();
  if (same) return;
  if (!text.trim()) {
    toast('Viết một câu trước khi nghe lại.');
    return;
  }
  const current = sequence;
  activeButton = button;
  button.classList.add('playing');
  button.setAttribute('aria-pressed', 'true');
  const end = () => {
    if (sequence === current) stopVoice();
  };
  const native = () => {
    if (sequence !== current) return;
    if (!window.speechSynthesis) {
      end();
      toast('Thiết bị chưa hỗ trợ đọc câu tự viết.');
      return;
    }
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = slow ? 0.74 : 0.93;
    const voices = speechSynthesis.getVoices();
    utterance.voice =
      voices.find((v) => v.lang === locale) ||
      voices.find((v) => v.lang.startsWith(locale.slice(0, 2)) && !/HK|yue/i.test(v.lang)) ||
      null;
    if (voices.length && !utterance.voice) {
      end();
      toast('Cần cài thêm giọng đọc ' + locale + ' trên thiết bị.');
      return;
    }
    utterance.onend = end;
    utterance.onerror = () => {
      if (sequence === current) {
        end();
        toast('Chưa phát được giọng đọc. Kiểm tra giọng ' + locale + ' của thiết bị.');
      }
    };
    speechSynthesis.speak(utterance);
  };
  const remote = locale === 'zh-CN' && /^hsk[1-7]-[0-9]{4}$/.test(audioId);
  if (remote || (locale === 'en-US' && Object.hasOwn(urls, text))) {
    player = new Audio(
      remote
        ? 'https://raw.githubusercontent.com/no7z/hsk-sentences-audio/main/dist/audio/' +
          audioId +
          '.mp3'
        : urls[text],
    );
    player.playbackRate = slow ? 0.78 : 1;
    player.onended = end;
    let retried = false;
    const fallback = () => {
      if (!retried && sequence === current) {
        retried = true;
        native();
      }
    };
    player.onerror = fallback;
    player.play().catch(fallback);
  } else native();
}
let dbPromise = null,
  recording = null,
  sessionNumber = 0,
  recordingUrl = '',
  pending = false;
const memory = new Map();
// The conversation microphone uses a single volatile slot. It never reads a saved exercise.
let liveClip = null;
function openDB() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(voiceDB(), 1);
      req.onupgradeneeded = () => req.result.createObjectStore('clips');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return dbPromise;
}
async function dbRequest(mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('clips', mode);
    const req = fn(tx.objectStore('clips'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
export async function listClipKeys() {
  const keys = await dbRequest('readonly', (store) => store.getAllKeys()).catch(() => []);
  return [...new Set([...memory.keys(), ...keys])].filter(
    (k) => typeof k === 'string' && k !== 'live-dialogue',
  );
}
export async function readClip(key) {
  if (key === 'live-dialogue') return liveClip;
  if (memory.has(key)) return memory.get(key);
  try {
    return await dbRequest('readonly', (s) => s.get(key));
  } catch {
    return null;
  }
}
export const hasClip = async (key) => Boolean(await readClip(key));
export function recordBlock(key) {
  return `<div class="recorder" data-rec-key="${esc(key)}"><div class="rec-controls"><button class="btn" data-record>${icon('mic')}<span>Thu âm</span></button><small class="rec-message" role="status">Thu giọng của cậu rồi nghe lại.</small></div><audio controls preload="metadata" hidden aria-label="Bản thu của bạn"></audio></div>`;
}
function addClip(el, blob) {
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = URL.createObjectURL(blob);
  const a = el.querySelector('audio');
  a.src = recordingUrl;
  a.hidden = false;
  el.querySelector('[data-record] span').textContent = 'Thu lại';
}
export async function mountRecorder() {
  const el = document.querySelector('[data-rec-key]');
  if (!el) return;
  const key = el.dataset.recKey;
  const b = await readClip(key);
  if (b && el.isConnected) addClip(el, b);
}
export function leaveMedia() {
  cancelSpeechInput();
  stopVoice();
  sessionNumber++;
  pending = false;
  liveClip = null;
  if (recording?.rec.state === 'recording') {
    recording.rec.stop();
    recording.stream.getTracks().forEach((t) => t.stop());
  }
  recording = null;
  if (recordingUrl) {
    URL.revokeObjectURL(recordingUrl);
    recordingUrl = '';
  }
}
export async function toggleRecord(btn) {
  if (recording?.rec.state === 'recording') {
    recording.rec.stop();
    return;
  }
  if (pending || recording) return;
  const el = btn.closest('[data-rec-key]'),
    key = el.dataset.recKey,
    msg = el.querySelector('.rec-message'),
    ticket = sessionNumber;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    msg.textContent = 'Để thu âm, mở trang bằng Chrome hoặc Safari và bật quyền micro.';
    return;
  }
  stopVoice();
  el.querySelector('audio').pause();
  pending = true;
  btn.disabled = true;
  msg.textContent = 'Đang mở micro…';
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (sessionNumber !== ticket) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const rec = new MediaRecorder(stream),
      chunks = [];
    recording = { rec, stream };
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const live = key === 'live-dialogue';
    let failed = false;
    const timer = setTimeout(
      () => {
        if (rec.state === 'recording') rec.stop();
      },
      live ? 45000 : 180000,
    );
    const resetRecorder = (message) => {
      if (!el.isConnected) return;
      msg.textContent = message;
      btn.classList.remove('recording');
      btn.innerHTML = icon('mic') + '<span>Thu âm</span>';
      el.dispatchEvent(new Event('mew-recording-ended', { bubbles: true }));
    };
    rec.onerror = () => {
      failed = true;
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      if (recording?.rec === rec) recording = null;
      resetRecorder('Bản thu bị gián đoạn. Hãy thử lại.');
    };
    rec.onstop = async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      if (recording?.rec === rec) recording = null;
      if (failed) return;
      if (!chunks.length) {
        resetRecorder('Chưa thu được âm thanh.');
        return;
      }
      const blob = new Blob(chunks, { type: rec.mimeType || chunks[0].type });
      if (live) {
        if (!el.isConnected || sessionNumber !== ticket) return;
        liveClip = blob;
        btn.classList.remove('recording');
        btn.innerHTML = icon('mic') + '<span>Thu lại</span>';
        addClip(el, blob);
        msg.textContent = 'Chỉ giữ bản thu trong lượt này.';
        el.dispatchEvent(new Event('mew-recorded', { bubbles: true }));
        return;
      }
      memory.set(key, blob);
      let persistent = true;
      try {
        await dbRequest('readwrite', (s) => s.put(blob, key));
      } catch {
        persistent = false;
      }
      if (el.isConnected) {
        btn.classList.remove('recording');
        btn.innerHTML = icon('mic') + '<span>Thu lại</span>';
        addClip(el, blob);
        msg.textContent = persistent
          ? 'Đã lưu bản thu trên thiết bị.'
          : 'Bản thu chỉ có trong phiên này.';
        el.dispatchEvent(new Event('mew-recorded', { bubbles: true }));
      }
    };
    rec.start();
    if (live) {
      liveClip = null;
      el.querySelector('audio').hidden = true;
    }
    el.dispatchEvent(new Event('mew-recording', { bubbles: true }));
    btn.classList.add('recording');
    btn.innerHTML = icon('stop') + '<span>Dừng thu</span>';
    msg.textContent = live ? 'Đang thu âm · tối đa 45 giây' : 'Đang thu âm · tối đa 3 phút';
  } catch (e) {
    stream?.getTracks().forEach((t) => t.stop());
    if (el.isConnected)
      msg.textContent =
        e.name === 'NotAllowedError'
          ? 'Cậu cần cho phép dùng micro trong trình duyệt để thu âm.'
          : 'Chưa mở được micro. Kiểm tra thiết bị rồi thử lại.';
  } finally {
    if (sessionNumber === ticket) pending = false;
    btn.disabled = false;
  }
}
