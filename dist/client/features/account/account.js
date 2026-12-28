import { pendingLesson } from './login-return.mjs';
import { examWireLimit } from '../exams/exam-storage.mjs';
import { examChange } from '../exams/changes.mjs';
import { validDiagnostics } from '../../goals-model.mjs';
import { emptyRecap, validRecap } from '../daily/schedule.mjs';
import { changesSince, recapJournal, reconcile } from './recap-recovery.mjs';
import { syncQueue } from './sync-queue.mjs';
import { draftStore } from '../../return-point.js';
import { planFor, courses } from '../../course.mjs';
import { esc, icon, toast } from '../../ui.js';

let session = { signedIn: false };
const docs = new Map();
const revisions = new Map();
const kinds = [
  'recap',
  'diagnostics',
  'study',
  'plan',
  'exams',
  'dictation',
  'feedback',
  'languages',
  'aptis',
  'practice',
  'basics',
  'hsk',
  'hsklab',
  'journey',
  'mentor',
  'chess',
  'chesspath',
  'sentences',
  'goals',
  'curriculum',
  'workshop',
  'rewards',
];
let journal,
  baseRecap,
  otherRecap,
  checkpointFailed = false;
function checkpoint() {
  if (!journal) return;
  checkpointFailed = !journal.keep(baseRecap, readDoc('recap') || emptyRecap());
}
function recoverRecap() {
  const current = readDoc('recap') || emptyRecap();
  if (!signedIn() || !validRecap(current) || !session.namespace) return;
  let storage;
  try {
    storage = sessionStorage;
  } catch {}
  journal = recapJournal(storage, session.namespace);
  baseRecap = current;
  try {
    const plan = journal.recover(current);
    if (!plan) return;
    docs.set('recap', plan.proposed);
    queue.mark('recap');
    if (plan.conflicts.length) {
      baseRecap = plan.original;
      otherRecap = { data: current, revision: revisions.get('recap') };
      issues.set('recap', 409);
    } else {
      checkpoint();
      timer = setTimeout(flush, 450);
    }
  } catch {
    issue = 'Chưa khôi phục được bản tạm của sổ ôn. Kiểm tra sổ trước khi tiếp tục.';
  }
}
function mergeIndependent(kind) {
  if (kind !== 'recap' || !otherRecap || !journal || queue.stopped) return null;
  const { data: remote, revision } = otherRecap;
  const local = readDoc('recap');
  let plan;
  try {
    plan = reconcile(changesSince(baseRecap, local), remote);
  } catch {
    return null;
  }
  if (plan.conflicts.length) return null;
  const incoming = changesSince(local, plan.proposed);
  // Do not replace the live question or an editor under the user's fingers.
  const route = globalThis.location?.hash?.split('/') || [];
  if (
    incoming.length &&
    (document.activeElement?.matches?.('input,textarea,select,[contenteditable]') ||
      (route[0] === '#today' &&
        route[2] === 'run' &&
        incoming.some(
          ([field, id]) => (field === 'runs' && id === route[1]) || id.startsWith(route[1] + ':'),
        )))
  )
    return null;
  otherRecap = null;
  baseRecap = remote;
  docs.set('recap', plan.proposed);
  checkpoint();
  if (incoming.length && !(route[0] === '#today' && route[2] === 'run')) {
    queueMicrotask(() => window.dispatchEvent?.(new Event('mew-recap-merged')));
  }
  return { revision, synced: !changesSince(remote, plan.proposed).length };
}
async function reviewConflict() {
  const { showRecapDialog } = await import('./recap-dialog.js');
  const remote = otherRecap,
    local = readDoc('recap');
  if (!remote || queue.stopped) return;
  let plan;
  try {
    plan = reconcile(changesSince(baseRecap, local), remote.data);
  } catch {
    toast('Chưa thể gộp hai bản. Tải bản sao ở Hồ sơ để giữ bài trên máy này.');
    return;
  }
  showRecapDialog(plan, (next) => {
    if (otherRecap !== remote || readDoc('recap') !== local || queue.stopped) return false;
    baseRecap = remote.data;
    revisions.set('recap', remote.revision);
    issues.delete('recap');
    otherRecap = null;
    saveDoc('recap', next);
    window.dispatchEvent(new Event('mew-recap-merged'));
    void flush();
    return true;
  });
}
let examBaseline = null;
let timer,
  issue = '',
  examHistoryIncomplete = false,
  examHistoryLoading = null;
const queue = syncQueue({
  revisions,
  rebase: mergeIndependent,
  snapshot: (kind) => JSON.stringify(readDoc(kind)),
  put: async (kind, revision, data) => {
    const exams = kind === 'exams' && session.examChanges === true ? JSON.parse(data) : null;
    const patch = exams && revision ? examChange(examBaseline, exams) : null;
    const body = patch
      ? JSON.stringify({ revision, data: patch })
      : '{"revision":' + revision + ',"data":' + data + '}';
    const response = await fetch('/api/progress/' + kind, {
      method: patch ? 'PATCH' : 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Mochi-Learner': session.namespace },
      body,
      keepalive: new Blob([body]).size < 55000,
      signal: AbortSignal.timeout(12000),
    });
    if (kind === 'recap' && response.status === 409 && journal) {
      otherRecap = null;
      const remote = await response.json();
      if (
        Number.isSafeInteger(remote.revision) &&
        remote.revision > revision &&
        validRecap(remote.data)
      )
        otherRecap = remote;
    }
    if (!response.ok) return { status: response.status };
    const result = await response.json();
    if (
      kind === 'recap' &&
      journal &&
      Number.isSafeInteger(result.revision) &&
      result.revision > revision
    ) {
      const current = readDoc('recap');
      baseRecap = JSON.stringify(current) === data ? current : JSON.parse(data);
      checkpoint();
    }
    if (exams && result.revision === revision + 1) examBaseline = exams.history;
    return { status: 200, ...result };
  },
});
const { dirty, issues } = queue;
const syncNames = {
  curriculum: 'bài theo mốc',
  workshop: 'bài từ giáo viên',
  rewards: 'nhiệm vụ Mew',
  diagnostics: 'bài đầu vào',
  exams: 'bài thi',
  plan: 'lộ trình',
  recap: 'sổ ôn tập',
  study: 'tiến độ',
  goals: 'mục tiêu',
  feedback: 'nhận xét',
};
function syncIssue() {
  if (queue.stopped) return 'Phiên đăng nhập đã thay đổi. Tải bản sao ở Hồ sơ rồi đăng nhập lại.';
  if (!issues.size)
    return checkpointFailed && dirty.has('recap')
      ? 'Chưa giữ được bản tạm của sổ ôn. Hãy giữ thẻ mở tới khi đồng bộ xong.'
      : issue;
  const names = [...issues.keys()].map((k) => syncNames[k] || 'nhóm học tập');
  const messages = [
    'Chưa đồng bộ: ' + [...new Set(names)].join(', ') + '. Các nhóm khác vẫn tiếp tục lưu.',
  ];
  if ([...issues.values()].some((n) => [413, 400].includes(n)))
    messages.push(
      'Dữ liệu có thể vượt giới hạn hoặc không hợp lệ. Tải bản sao ở Hồ sơ để giữ các thay đổi.',
    );
  if (otherRecap)
    messages.push('Sổ ôn có thay đổi từ thiết bị khác. Kiểm tra hai bản trước khi gộp.');
  if ([...issues].some(([k, v]) => v === 409 && !(k === 'recap' && otherRecap)))
    messages.push('Có bản mới từ thiết bị khác. Tải bản sao ở Hồ sơ trước khi tải lại.');
  if ([...issues.values()].some((n) => n !== 409 && n !== 413 && n !== 400))
    messages.push('Giữ tab mở và thử lại.');
  return messages.join(' ');
}
const guestKey = (kind) => 'mochi-guest-4:' + kind;
const legacyKeys = { study: 'mochi-toeic-study-v1', exams: 'mochi-toeic-exams-v1' };
const dictPrefix = 'mochi-dictation-v1:';
const read = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
};
export const aiEnabled = () => Boolean(session.ai && session.signedIn);
export const learnerHeader = () =>
  session.signedIn ? { 'X-Mochi-Learner': session.namespace } : {};
export const signedIn = () => session.signedIn;
export function firstVisit() {
  if (!signedIn() || docs.size) return false;
  const key = 'mew-intro:' + session.namespace;
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, 'seen');
    return true;
  } catch {
    return false;
  }
}
export function tabStore() {
  let storage;
  try {
    storage = sessionStorage;
  } catch {}
  return draftStore(storage, voiceDB());
}
export const readDoc = (kind) => docs.get(kind);
export const profile = () => planFor(readDoc('plan'), readDoc('study'), readDoc('exams')?.history);
export const voiceDB = () => 'mochi-voice-' + session.namespace;
const isLocal = () => session.provider === 'local';
const isSupabase = () => session.provider === 'supabase';
const guestStorage = () => {
  try {
    return isLocal() ? localStorage : sessionStorage;
  } catch {
    return null;
  }
};
// A hosted guest explicitly chooses whether to keep placement results on a shared device.
export const localMode = () => isLocal();
const placementKey = guestKey('diagnostics');
export function keptOnDevice() {
  try {
    return localStorage.getItem(placementKey) !== null;
  } catch {
    return false;
  }
}
function mergeDeviceResults(value) {
  const current = validDiagnostics(value) ? { ...value } : {};
  let other;
  try {
    other = read(localStorage, placementKey);
  } catch {
    return current;
  }
  if (validDiagnostics(other))
    for (const [t, v] of Object.entries(other)) {
      if (v.at > (current[t]?.at ?? -1)) current[t] = v;
    }
  return current;
}
export function keepPlacement(keep) {
  if (signedIn() || isLocal()) return false;
  try {
    if (keep)
      localStorage.setItem(
        placementKey,
        JSON.stringify(mergeDeviceResults(readDoc('diagnostics'))),
      );
    else localStorage.removeItem(placementKey);
    return true;
  } catch {
    return false;
  }
}
const storageWarning =
  'Trình duyệt không lưu được tiến độ. Bạn vẫn có thể học. Tải bản sao trong Hồ sơ trước khi tải lại hoặc đóng thẻ.';
export const authLabel = () =>
  signedIn() ? profile().name || 'Tài khoản' : isLocal() ? 'Hồ sơ' : 'Đăng nhập';
const status = () =>
  syncIssue() ||
  (signedIn()
    ? dirty.size
      ? 'Đang lưu…'
      : 'Đã đồng bộ'
    : isLocal()
      ? 'Lưu trên thiết bị'
      : 'Học thử · Lưu trong tab này');

export function recapStatus() {
  if (!signedIn())
    return issue === storageWarning
      ? 'Chưa lưu được. Hãy tải bản sao.'
      : isLocal()
        ? 'Đã lưu trên thiết bị'
        : 'Đã lưu trong thẻ này';
  if (queue.stopped) return 'Phiên đã thay đổi. Tải bản sao trước khi thoát.';
  if (otherRecap) return 'Chờ bạn kiểm tra hai bản.';
  if (!dirty.has('recap')) return 'Đã đồng bộ';
  if (checkpointFailed) return 'Chưa lưu được bản tạm. Hãy giữ thẻ mở.';
  if (issues.has('recap')) return 'Đã giữ trong thẻ này · Chưa đồng bộ';
  return 'Đã giữ trong thẻ này · Đang đồng bộ…';
}
function showStatus() {
  document.querySelectorAll('[data-recap-status]').forEach((el) => {
    const text = recapStatus();
    if (el.textContent !== text) el.textContent = text;
  });
  document.querySelectorAll('[data-sync-status]').forEach((label) => {
    label.textContent = status();
  });
  const message = document.querySelector('#sync-error');
  if (message) {
    const warning = syncIssue();
    const check = message.querySelector('[data-account="review-recap"]');
    if (check) check.hidden = !otherRecap || queue.stopped;
    message.hidden = !warning;
    message.querySelector('span').textContent = warning;
    message.querySelector('button').hidden =
      queue.stopped || !signedIn() || ![...issues.values()].some((n) => n !== 409);
  }
}

export async function loadAccount() {
  const result = await fetch('/api/me?exam=preview', { cache: 'no-store' });
  if (result.status === 404 && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    session = { signedIn: false, provider: 'local' };
  } else {
    if (!result.ok) throw Error('session');
    session = await result.json();
  }
  if (!signedIn()) {
    const storage = guestStorage();
    session.namespace = crypto.randomUUID();
    try {
      const saved = storage.getItem('mochi-guest-audio');
      if (saved) session.namespace = saved;
      else storage.setItem('mochi-guest-audio', session.namespace);
    } catch {
      issue = storageWarning;
    }
  }
  for (const kind of kinds) {
    let value = signedIn() ? session.docs[kind]?.data : read(guestStorage(), guestKey(kind));
    if (kind === 'diagnostics') {
      if (!validDiagnostics(value)) value = null;
      if (!signedIn() && (isLocal() || keptOnDevice())) value = mergeDeviceResults(value);
    }
    if (value) docs.set(kind, value);
    revisions.set(kind, session.docs?.[kind]?.revision || 0);
  }
  examBaseline = null;
  examHistoryIncomplete = session.docs?.exams?.historyIncomplete === true;
  delete session.docs;
  recoverRecap();
  showStatus();
}

export async function ensureExamHistory() {
  if (!examHistoryIncomplete) return;
  if (!examHistoryLoading)
    examHistoryLoading = (async () => {
      const revision = revisions.get('exams'),
        history = [];
      let offset = 0;
      while (offset !== null) {
        const response = await fetch(
          '/api/exams/history?revision=' + revision + '&offset=' + offset,
          {
            cache: 'no-store',
            headers: learnerHeader(),
            signal: AbortSignal.timeout(12000),
          },
        );
        if (!response.ok)
          throw Error(
            response.status === 409
              ? 'Lịch sử thi đã đổi trên thiết bị khác. Tải lại để nhận bản mới.'
              : 'Chưa tải đủ lịch sử thi. Hãy kiểm tra kết nối rồi thử lại.',
          );
        const { items, next } = await response.json();
        if (
          !Array.isArray(items) ||
          !(next === null || (Number.isSafeInteger(next) && next > offset))
        )
          throw Error('Không đọc được lịch sử thi.');
        history.push(...items);
        offset = next;
      }
      examBaseline = structuredClone(history);
      docs.set('exams', { ...readDoc('exams'), history });
      examHistoryIncomplete = false;
    })().finally(() => {
      examHistoryLoading = null;
    });
  return examHistoryLoading;
}

let learningListener;
export function onLearningChange(fn) {
  learningListener = fn;
}
export function saveDoc(kind, value) {
  if (kind === 'exams' && examHistoryIncomplete) return false;
  if (kind === 'diagnostics' && !signedIn() && (isLocal() || keptOnDevice()))
    value = mergeDeviceResults(value);
  docs.set(kind, value);
  if (!signedIn()) {
    try {
      guestStorage().setItem(guestKey(kind), JSON.stringify(value));
      if (kind === 'diagnostics' && !isLocal() && keptOnDevice())
        localStorage.setItem(placementKey, JSON.stringify(value));
    } catch {
      issue = storageWarning;
    }
  } else {
    queue.mark(kind);
    if (kind === 'recap') checkpoint();
    clearTimeout(timer);
    timer = setTimeout(flush, 450);
  }
  showStatus();
  if (!['plan', 'journey', 'mentor', 'chess', 'rewards', 'recap'].includes(kind))
    learningListener?.(kind);
  return signedIn() || issue !== storageWarning;
}

export async function flush() {
  clearTimeout(timer);
  const saved = await queue.flush();
  showStatus();
  return saved;
}

window.addEventListener('online', flush);
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
window.addEventListener('beforeunload', (e) => {
  if (dirty.size) {
    e.preventDefault();
    e.returnValue = true;
  }
});

function oldDocs() {
  const result = {};
  for (const [kind, key] of Object.entries(legacyKeys)) {
    const data = read(localStorage, key);
    if (data) result[kind] = data;
  }
  const notes = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(dictPrefix)) {
      const item = read(localStorage, key);
      if (item) notes[key.slice(dictPrefix.length)] = item;
    }
  }
  if (Object.keys(notes).length) result.dictation = notes;
  return result;
}
export function transferable() {
  if (!signedIn()) return {};
  let guest = {};
  try {
    guest = Object.fromEntries(
      kinds.map((k) => [k, read(sessionStorage, guestKey(k))]).filter(([, v]) => v),
    );
  } catch {}
  let legacy = {};
  try {
    legacy = oldDocs();
  } catch {
    /* Browser storage may be disabled. File imports remain available. */
  }
  return { legacy, guest };
}
export const snapshot = () => ({
  data: structuredClone(Object.fromEntries(docs)),
  revisions: Object.fromEntries(revisions),
});

export async function downloadProgress(data, filename = 'mew-languages.json') {
  if (data === undefined) {
    try {
      await ensureExamHistory();
    } catch (error) {
      toast(error.message);
      return false;
    }
    data = Object.fromEntries(docs);
  }
  if (!Object.keys(data).length) {
    toast('Bạn chưa có bài học nào để tải.');
    return;
  }
  if (data.exams && new Blob([JSON.stringify(data.exams)]).size > examWireLimit) {
    toast(
      'Đã vượt 5 MB lịch sử thi. Tệp vẫn chứa dữ liệu, nhưng công cụ nhập không thể khôi phục cả nhóm thi. Hãy giữ tài khoản gốc.',
    );
  }
  const a = document.createElement('a');
  a.download = filename;
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function importArea() {
  const local = Object.values(transferable()).some((items) => Object.keys(items).length);
  return `<section class="panel transfer-teaser"><h2 class="small-title">${icon('history')} Chuyển tiến độ</h2>
    <p class="helper">${local ? 'Có bài học cũ trên thiết bị này. ' : ''}Nhập bản sao MEW, xem trước thay đổi và chọn cách xử lý từng nhóm bài.</p>
    <a class="btn" href="#transfer">Mở công cụ chuyển tiến độ ${icon('arrow')}</a></section>`;
}

function loginBox() {
  if (session.suspended)
    return `<p role="alert">Tài khoản MEW đang tạm khóa. Hãy liên hệ quản trị viên để được hỗ trợ. Tiến độ của bạn vẫn được giữ lại.</p><button class="btn" data-account="logout">Đăng xuất</button>`;
  if (signedIn())
    return `<p class="helper">Đã đăng nhập bằng ${isSupabase() ? 'Google hoặc email' : 'ChatGPT'}. Lộ trình, kết quả và ghi chú được lưu theo tài khoản. Bản nháp kiểm tra, hội thoại và viết theo chủ đề chỉ mở lại được trong cùng thẻ trong ngày. Bản thu bài tập được lưu trên thiết bị. Bản thu hội thoại AI chỉ giữ trong lượt hiện tại. Chỉ gửi âm thanh khi bạn chọn gửi bản thu hoặc chấm bài nói.</p>
    <div class="actions"><button class="btn" data-account="logout">Đăng xuất</button>${isSupabase() ? '<button class="btn" data-account="logout-all">Đăng xuất mọi thiết bị</button>' : ''}</div>`;
  if (isLocal())
    return '<p class="helper">Chế độ trên máy lưu bài trong trình duyệt này. Cấu hình đăng nhập để dùng nhiều tài khoản.</p>';
  if (!isSupabase())
    return `<p class="helper">Đăng nhập để lưu bài, đồng bộ lộ trình và học tiếp trên thiết bị khác. Bạn có thể nhập buổi học thử sau khi đăng nhập.</p>
    <a class="btn primary" target="_top" href="/signin-with-chatgpt?return_to=%2F%23account">Đăng nhập bằng ChatGPT</a>
    <a class="subtle-link" target="_blank" rel="noopener" href="https://help.openai.com/en/articles/4936828-resetting-or-changing-your-chatgpt-password">Quên mật khẩu ChatGPT?</a>`;
  return `<p class="helper">Đăng nhập để học tiếp trên các thiết bị của bạn.</p>
    ${session.google === false ? '' : `<button class="btn auth-provider" data-account="google"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22 12.3c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.9 4.9 0 0 1-2.1 3.1l3.3 2.5c2.1-1.9 3.2-4.5 3.2-7.5Z"/><path fill="#34A853" d="M12 22.5c2.8 0 5.1-.9 6.8-2.7l-3.3-2.5c-3.5 2.4-8 .7-9.4-3.3l-3.4 2.6A10.5 10.5 0 0 0 12 22.5Z"/><path fill="#FBBC05" d="M6.1 14a6.1 6.1 0 0 1 0-4L2.7 7.4a10.6 10.6 0 0 0 0 9.2Z"/><path fill="#EA4335" d="M12 5.6c1.6 0 3 .6 4.1 1.6l3-3A10.5 10.5 0 0 0 2.7 7.4L6.1 10A6.3 6.3 0 0 1 12 5.6Z"/></svg>Tiếp tục với Google</button>`}
    <div class="login-modes"><button data-login="email" aria-pressed="true">Mã email</button><button data-login="password">Mật khẩu</button><button data-login="recover">Quên mật khẩu?</button></div>
    <form id="email-login" data-mode="email" class="account-form"><label>Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
    <label hidden id="code-label">Mã xác nhận<input name="token" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" minlength="6" maxlength="10"></label>
    <label hidden id="password-label"><span>Mật khẩu</span><input name="password" type="password" minlength="12" maxlength="128" autocomplete="current-password" disabled></label>
    <label hidden id="repeat-label">Nhập lại mật khẩu mới<input type="password" name="repeat" disabled minlength="12" maxlength="128" autocomplete="new-password"></label>
    <button class="btn primary" type="submit">Nhận mã qua email</button>
    <div class="row-between" id="mail-actions" hidden><button type="button" class="textlink" data-resend>Gửi lại mã</button><button type="button" class="textlink" data-address>Đổi email</button></div></form>
    <small>Người mới đăng nhập bằng mã email để tạo tài khoản. Dùng “Quên mật khẩu?” để đặt hoặc đổi mật khẩu qua email.</small>
    <p id="login-message" role="status">${location.search.includes('auth=error') ? 'Chưa hoàn tất đăng nhập Google. Mở lại trên cùng trình duyệt và thử lại.' : location.search.includes('auth=suspended') ? 'Tài khoản đang tạm khóa. Hãy liên hệ quản trị viên.' : ''}</p>`;
}

export function authPage() {
  const lesson = pendingLesson();
  return `<section class="mew-signin"><img src="/assets/mew.svg" width="44" height="44" alt="">
    <h1>${signedIn() ? 'Tài khoản của bạn' : 'Đăng nhập vào MEW'}</h1>
    ${loginBox()}
    ${lesson ? '<p class="helper">Sau khi đăng nhập, bạn sẽ trở về mục đang học. Để mang theo bài học thử, mở Hồ sơ và chọn Chuyển tiến độ.</p>' : ''}
    <a class="btn" href="${lesson ? esc(lesson) : '#home'}">${lesson ? 'Quay lại bài học' : 'Về trang học'}</a></section>`;
}

export function accountPage() {
  const p = profile();
  return `<div class="page-head"><div><h1>Hồ sơ học tập</h1><p data-sync-status>${esc(status())}</p></div></div>
  <div class="learn-layout"><div class="stack"><section class="panel"><h2 class="small-title">${icon('target')} Mục tiêu cá nhân</h2>
    <a class="btn" href="#goals">Khảo sát và kiểm tra đầu vào</a><form id="profile-form" class="account-form"><label>Tên hiển thị<input name="name" value="${esc(p.name)}" maxlength="40" placeholder="Tên bạn muốn dùng"></label>
    <a href="#plan" class="subtle-link">${courses[p.track].title} · Đổi lộ trình</a>
    <label>Thời gian mỗi ngày<select name="minutes">${[15, 30, 45].map((m) => `<option value="${m}" ${m === p.minutes ? 'selected' : ''}>${m} phút</option>`).join('')}</select></label>
    <button class="btn primary">Lưu và xem lộ trình</button></form></section>${importArea()}</div>
    <aside class="stack"><section class="panel account-box"><h2 class="small-title">Tài khoản</h2><a href="#overview" class="textlink">${icon('chart')} Tổng quan tài khoản</a>${signedIn() ? loginBox() : '<a class="btn primary" href="#login">Đăng nhập</a>'}</section>
    <section class="panel account-box"><h2 class="small-title">Dữ liệu học tập</h2>
    <p class="helper">Tệp JSON gồm kết quả, lộ trình và ghi chú đã lưu. Tệp không chứa bản thu và bản nháp tạm trong thẻ. Hãy giữ tệp ở nơi riêng tư.</p>
    <button class="btn" data-account="export">Tải bản sao</button></section></aside></div>`;
}

function cooldown(form) {
  const button = form.querySelector('[data-resend]');
  const start = Date.now();
  clearInterval(form.resendTimer);
  const tick = () => {
    const wait = 60 - Math.floor((Date.now() - start) / 1000);
    if (!form.isConnected || wait <= 0) {
      clearInterval(form.resendTimer);
      button.disabled = false;
      button.textContent = 'Gửi lại mã';
      return;
    }
    button.disabled = true;
    button.textContent = 'Gửi lại sau ' + wait + ' giây';
  };
  form.resendTimer = setInterval(tick, 1000);
  tick();
}
async function authCall(action, body = {}) {
  const r = await fetch('/auth/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...learnerHeader() },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify(body),
  });
  if (r.status === 403)
    throw Error(
      (await r.json().catch(() => ({}))).error === 'suspended'
        ? 'Tài khoản đang tạm khóa. Hãy liên hệ quản trị viên.'
        : 'Phiên không hợp lệ. Hãy tải lại trang.',
    );
  if (r.status === 401 && (action === 'verify' || action === 'reset'))
    throw Error('Mã sai hoặc đã hết hạn. Hãy dùng mã mới nhất trong email.');
  if (r.status === 503) throw Error('Dịch vụ xác thực tạm thời chưa sẵn sàng. Hãy thử lại sau.');
  if (r.status === 422)
    throw Error('Mật khẩu chưa được chấp nhận. Hãy lấy mã mới và chọn mật khẩu khác.');
  if (!r.ok)
    throw Error(
      r.status === 429
        ? 'Thao tác quá nhanh hoặc đã hết hạn mức gửi mã. Thử lại sau.'
        : 'Chưa thể đăng nhập. Kiểm tra lại thông tin hoặc yêu cầu mã mới.',
    );
  return r.json();
}

document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (!['email-login', 'profile-form'].includes(form.id)) return;
  e.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  if (form.id === 'profile-form') {
    saveDoc('plan', { ...profile(), name: fields.name.trim(), minutes: Number(fields.minutes) });
    location.hash = 'plan';
    return;
  }
  const button = form.querySelector('[type=submit]'),
    msg = document.querySelector('#login-message');
  button.disabled = true;
  try {
    const mode = form.dataset.mode;
    if (mode === 'reset' && fields.password !== fields.repeat) {
      msg.textContent = 'Hai mật khẩu chưa trùng nhau.';
      form.elements.repeat.focus();
      return;
    }
    delete fields.repeat;
    await authCall(mode, fields);
    if (!form.isConnected || mode !== form.dataset.mode) return;
    if (mode === 'password' || mode === 'verify') {
      history.replaceState(null, '', location.pathname + '#account');
      location.reload();
    } else if (mode === 'reset') {
      setMode('password');
      msg.textContent = 'Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.';
    } else {
      const recovering = mode === 'recover';
      form.dataset.mode = recovering ? 'reset' : 'verify';
      form.querySelector('#code-label').hidden = false;
      form.querySelector('#mail-actions').hidden = false;
      cooldown(form);
      form.elements.token.required = true;
      form.elements.email.readOnly = true;
      if (recovering) {
        form.querySelector('#password-label').hidden = false;
        form.querySelector('#password-label span').textContent = 'Mật khẩu mới · ít nhất 12 ký tự';
        form.elements.password.disabled = false;
        form.elements.password.required = true;
        form.elements.password.autocomplete = 'new-password';
        form.querySelector('#repeat-label').hidden = false;
        form.elements.repeat.disabled = false;
        form.elements.repeat.required = true;
      }
      form.elements.token.focus();
      button.textContent = recovering ? 'Đặt lại mật khẩu' : 'Xác nhận mã';
      msg.textContent = recovering
        ? 'Nếu tài khoản tồn tại, hãy kiểm tra mã khôi phục trong hộp thư.'
        : 'Kiểm tra hộp thư để lấy mã. Chọn lại Mã email để gửi mã mới.';
    }
  } catch (error) {
    msg.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

function setMode(mode) {
  const form = document.querySelector('#email-login');
  if (!form || !['password', 'email', 'recover'].includes(mode)) return;
  for (const item of document.querySelectorAll('[data-login]'))
    item.setAttribute('aria-pressed', String(item.dataset.login === mode));
  const password = mode === 'password';
  clearInterval(form.resendTimer);
  form.querySelector('#mail-actions').hidden = true;
  form.querySelector('#repeat-label').hidden = true;
  form.elements.repeat.value = '';
  form.elements.repeat.disabled = true;
  form.elements.repeat.required = false;
  form.dataset.mode = mode;
  form.elements.email.readOnly = false;
  form.elements.token.required = false;
  form.elements.token.value = '';
  form.elements.password.value = '';
  form.elements.password.required = password;
  form.elements.password.disabled = !password;
  form.elements.password.autocomplete = 'current-password';
  form.querySelector('#password-label span').textContent = 'Mật khẩu';
  form.querySelector('#password-label').hidden = !password;
  form.querySelector('#code-label').hidden = true;
  form.querySelector('button').textContent = {
    email: 'Nhận mã qua email',
    password: 'Đăng nhập',
    recover: 'Gửi mã khôi phục',
  }[mode];
  document.querySelector('#login-message').textContent = '';
}
document.addEventListener('click', async (e) => {
  const mailButton = e.target.closest('[data-resend],[data-address]');
  if (mailButton) {
    const form = mailButton.form,
      mode = form.dataset.mode === 'reset' ? 'recover' : 'email';
    if ('address' in mailButton.dataset) {
      setMode(mode);
      form.elements.email.select();
      return;
    }
    const msg = document.querySelector('#login-message');
    mailButton.disabled = true;
    try {
      await authCall(mode, { email: form.elements.email.value });
      if (!form.isConnected || form.dataset.mode !== (mode === 'recover' ? 'reset' : 'verify'))
        return;
      form.elements.token.value = '';
      form.elements.token.focus();
      msg.textContent = 'Hãy kiểm tra hộp thư và dùng mã mới nhất.';
      cooldown(form);
    } catch (error) {
      msg.textContent = error.message;
      mailButton.disabled = false;
    }
    return;
  }
  const mode = e.target.closest('[data-login]')?.dataset.login;
  if (mode) {
    setMode(mode);
    return;
  }
  const button = e.target.closest('[data-account]');
  if (!button) return;
  const action = button.dataset.account;
  try {
    if (action === 'review-recap') await reviewConflict();
    else if (action === 'retry') await flush();
    else if (action === 'google') {
      button.disabled = true;
      try {
        location.assign((await authCall('google')).url);
      } catch (e) {
        button.disabled = false;
        throw e;
      }
    } else if (action === 'logout' || action === 'logout-all') {
      if (
        action === 'logout-all' &&
        !window.confirm('Đăng xuất tất cả các phiên MEW, kể cả trên thiết bị này?')
      )
        return;
      if (!(await flush())) return;
      if (isSupabase()) {
        await authCall(action);
        location.replace('/');
      } else window.top.location.href = '/signout-with-chatgpt?return_to=%2F';
    } else if (action === 'export') await downloadProgress();
  } catch (error) {
    toast(error.message);
  }
});
