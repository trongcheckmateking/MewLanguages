import {
  learnerHeader,
  signedIn,
  localMode,
  tabStore,
  flush,
  profile,
  readDoc,
} from '../account/account.js';
import { esc, icon, dayKey } from '../../ui.js';
import {
  subjects,
  MAX_CLUBS,
  label,
  prettyCode,
  validCode,
  standings,
  readyClock,
  validClock,
  changeClock,
  clockText,
  focusMinutes,
  remaining,
} from './community-model.mjs';

const actions = (...html) => `<div class="club-actions">${html.join('')}</div>`;
const button = (key, title, primary = false, attrs = '') =>
  `<button class="btn${primary ? ' primary' : ''}" type="button" data-club="${key}" ${attrs}>${title}</button>`;
const link = (path, title, primary = false) =>
  `<a class="btn${primary ? ' primary' : ''}" href="#${path}">${title}</a>`;
const minuteLabel = (value) =>
  new Date(value * 1000).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const topics = (active) =>
  Object.entries(subjects)
    .map(([k, v]) => `<option value="${k}"${k === active ? ' selected' : ''}>${v}</option>`)
    .join('');
const errors = {
  unavailable: 'Mã mời hoặc nhóm không còn hiệu lực. Thử tải lại danh sách hoặc xin mã mới.',
  slow_down: 'Bạn thao tác hơi nhanh. Hãy thử lại sau một phút.',
  club_limit: 'Bạn đã có năm nhóm. Hãy rời một nhóm trước khi tạo nhóm khác.',
  join_conflict:
    'Mã đã đổi, nhóm đã đầy, trùng biệt danh hoặc bạn đã tham gia. Kiểm tra lại danh sách nhóm.',
  account_changed: 'Phiên đăng nhập đã đổi. Hãy tải lại trang để kiểm tra tài khoản.',
  sign_in: 'Cần đăng nhập lại để mở nhóm.',
  cheer_unavailable: 'Bạn đã cổ vũ hôm nay hoặc thành viên đã rời nhóm. Hãy tải lại danh sách.',
  payload: 'Kiểm tra lại tên và mã mời.',
  offline: 'Không thể kết nối tới nhóm. Tải lại danh sách để xem thay đổi đã được lưu chưa.',
};
async function request(payload, club = '') {
  const path = '/api/community' + (club ? '?club=' + encodeURIComponent(club) : '');
  const r = await fetch(path, {
    method: payload ? 'POST' : 'GET',
    cache: 'no-store',
    headers: { ...learnerHeader(), ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || 'offline');
  return data;
}
const consent = `<label class="club-agree"><input required type="checkbox" name="consent"><span>Tôi đồng ý chia sẻ biệt danh, số ngày học trong tuần, trạng thái đã học hôm nay và lượt cổ vũ với nhóm, tính từ ngày tham gia. Tất cả các môn đều được tính.</span></label>`;
const nick = `<label>Biệt danh trong nhóm<input name="nick" required minlength="2" maxlength="18" autocomplete="off" placeholder="Ví dụ Mèo Mướp"></label>
 <small>Dùng biệt danh khác tên thật. Không nhập email hay số điện thoại.</small>`;
const submit = (title) =>
  actions(`<button type="submit" class="btn primary">${title}</button>`, button('cancel', 'Hủy'));
function createView() {
  return `<form class="panel club-form" data-form="create">
 <h2>Tạo nhóm học riêng</h2><div class="club-fields">
 <label>Hình thức<select name="kind"><option value="pair">Đôi bạn · 2 người</option><option value="group">Nhóm nhỏ · Tối đa 8 người</option></select></label>
 <label>Tên nhóm<input name="name" required minlength="2" maxlength="32" autocomplete="off" placeholder="Ví dụ Hội mèo chăm học"></label>
 <label>Môn học chung<select name="track">${topics(profile().track)}</select></label>
 <label>Mỗi người học mỗi tuần<select name="goal">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${n === 3 ? 'selected' : ''}>${n} ngày</option>`).join('')}</select></label>
 </div>${nick}${consent}${submit('Tạo và lấy mã mời')}</form>`;
}
function joinView(info) {
  if (!info)
    return `<form class="panel club-form" data-form="preview"><h2>Kết bạn bằng mã mời</h2>
 <label>Mã từ chủ nhóm<input name="code" required placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" maxlength="23" spellcheck="false" autocapitalize="characters"></label>
 <small>Mã dùng được trong 48 giờ. Bạn sẽ thấy tên và mục tiêu nhóm trước khi tham gia.</small>${submit('Xem nhóm')}</form>`;
  return `<form class="panel club-form" data-form="join"><small>${subjects[info.track]} · ${info.size}/${info.capacity} người</small>
 <h2>${esc(info.name)}</h2><p>Cùng học ${info.goal} ngày mỗi tuần.</p>${info.size >= info.capacity ? 'Nhóm đã đủ người.' + button('cancel', 'Quay lại') : nick + consent + submit('Tham gia nhóm')}</form>`;
}
function intro(guest, canAdd) {
  const accountHint = localMode()
    ? 'Máy chủ này đang ở chế độ học cá nhân. Học nhóm cần cấu hình đăng nhập.'
    : 'Đăng nhập để lập nhóm hoặc nhập mã mời. Đồng hồ tập trung luôn mở cho bạn.';
  return `<section class="panel club-intro"><div class="club-stack">
   <span class="club-tag">${icon('shield')} Riêng tư · Chỉ qua mã mời</span>
   <h2>${guest || !canAdd ? 'Rủ bạn cùng tiến bộ' : 'Cùng học, cùng giữ nhịp'}</h2>
   <p>${guest ? accountHint : canAdd ? 'Lập một đôi bạn hoặc nhóm tối đa 8 người. Mỗi ngày học, bạn góp thêm một dấu chân vào mục tiêu tuần.' : 'Bạn đã tham gia đủ 5 nhóm.'}</p>
   ${actions(
     ...(guest
       ? [
           ...(!localMode() ? [link('login', 'Đăng nhập', true)] : []),
           link('community/focus', 'Học 25 phút', localMode()),
         ]
       : [
           ...(canAdd ? [button('create', 'Tạo nhóm', true), button('join', 'Nhập mã mời')] : []),
           button('reload', 'Làm mới'),
         ]),
   )}
 </div><div class="club-cats" aria-hidden="true">
  <svg viewBox="0 0 240 150" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" stroke="#1f3032">
  ${[0, 1]
    .map(
      (i) => `<g transform="translate(${i ? 117 : 6},${i ? 34 : 12}) rotate(${i ? 8 : -8},54,42)">
  <path d="M8 40 12 4 40 22Q54 19 71 22L96 4 100 46Q112 99 54 99T8 40Z" fill="${i ? '#c1e7df' : '#ffcf8f'}"/>
  <path d="M30 56q5 -10 10 0m28 0q5 -10 10 0M47 68q5 5 8 0 4 5 8 0M51 62h6l-3 2Z"/>
  <path d="M16 64h11m54 0h10" stroke="#ec907a" stroke-width="7"/></g>`,
    )
    .join('')}
  <path d="M48 91q40-5 67 16 32-18 67-10l-7 43q-35-8-60 4-34-14-64-8Z" fill="#fff6df"/><path d="M115 107v36M66 107l28 5m-26 9 24 3m45-9 23-3m-23 14 20-2"/>
  <path d="m127 12 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" stroke="#ffd389" fill="#ffd389"/></svg></div>
 </section>`;
}
function inviteView(club, invite) {
  if (!club.owner) return '';
  const issued =
    club.inviteUntil && invite?.club === club.club && invite.expires === club.inviteUntil;
  return `<section class="panel club-stack"><h3>${icon('shield')} Mời bạn vào nhóm</h3>
  ${
    issued
      ? `<label class="club-stack">Mã mời riêng<input data-invite readonly value="${esc(prettyCode(invite.code))}"></label>
   <small>Chỉ hiển thị trong lần mở này. Chia sẻ riêng cho người bạn tin tưởng.</small>`
      : ''
  }
  <p>${club.inviteUntil ? 'Mã hiện tại hết hạn lúc ' + minuteLabel(club.inviteUntil) + '. Cấp mã mới sẽ hủy mã cũ.' : 'Chưa có mã còn hiệu lực. Mỗi mã dùng được trong 48 giờ.'}</p>
  ${actions(issued ? button('copy', 'Sao chép mã', true) : '', button('rotate', club.inviteUntil ? 'Đổi mã' : 'Tạo mã mới'), club.inviteUntil ? button('revoke', 'Thu hồi mã') : '')}
 </section>`;
}
function memberRow(m, goal, owner) {
  const cheer = button(
    'cheer',
    m.sent ? 'Đã cổ vũ' : 'Cổ vũ',
    false,
    `data-member="${m.member}" aria-label="Cổ vũ ${esc(m.nick)}" ${m.sent ? 'disabled' : ''}`,
  );
  return `<li class="club-person" ${m.me ? 'data-self' : ''}>
  <span class="club-rank">${m.rank}</span><div><b>${esc(m.nick)}${m.me ? ' · Bạn' : ''}</b>
   <small>${m.owner ? 'Chủ nhóm · ' : ''}${m.today ? 'Đã học hôm nay' : 'Chưa ghi nhận hôm nay'} · ${m.cheers} lượt cổ vũ</small></div>
  <b>${m.days}/${goal} ngày ${m.days >= goal ? '✓' : ''}</b>
  ${m.me ? '' : actions(cheer, owner ? button('remove', 'Mời ra', false, `data-member="${m.member}" aria-label="Mời ${esc(m.nick)} ra khỏi nhóm"`) : '')}
 </li>`;
}
function groupView(data, invite) {
  const { clubs, selected, members, dates } = data;
  const c = clubs.find((x) => x.club === selected);
  if (!c) return intro(false, true);
  const { board, points, needed, today } = standings(members, c.goal);
  const date = (s) => s.slice(5).split('-').reverse().join('/');
  const footer = c.owner ? button('disband', 'Giải tán nhóm') : button('leave', 'Rời nhóm');
  return `<nav class="club-groups" aria-label="Nhóm đã tham gia">${clubs.map((g) => button('select', esc(g.name), false, `data-group="${g.club}" aria-pressed="${c.club === g.club}"`)).join('')}</nav>
 <section class="panel club-intro"><div class="club-stack">
 <span class="club-tag">${subjects[c.track]} · ${members.length}/${c.capacity} người · ${date(dates.monday)} – ${date(dates.sunday)}</span>
 <h2>${esc(c.name)}</h2><p>${today}/${board.length} bạn đã học hôm nay. Mỗi người góp tối đa ${c.goal} ngày học cho mục tiêu tuần.</p>
 ${actions(link('curriculum/' + c.track, 'Học ' + subjects[c.track], true), link('community/focus', 'Phiên 25 phút'), link('arena/' + c.track, 'Đấu đôi'))}
 </div><div class="club-count"><strong>${points}/${needed}</strong><span>ngày học cả nhóm</span>
 <progress value="${points}" max="${needed}" aria-label="Mục tiêu tuần của nhóm"></progress></div></section>
 ${invite?.club === selected ? inviteView(c, invite) : ''}
 <section class="panel club-stack"><div class="club-line"><h2>Nhịp học tuần này</h2>${button('reload', 'Cập nhật')}</div>
 <ol class="club-members">${board.map((m) => memberRow(m, c.goal, c.owner)).join('')}</ol>
 <small>Xếp hạng theo số ngày có hoạt động đã đồng bộ từ ngày gia nhập, tính tất cả các môn. Chốt tuần vào tối Chủ nhật theo giờ Việt Nam. Bạn có thể cổ vũ mỗi bạn một lần trong ngày.</small>
 <small>Đấu đôi dùng mã phòng riêng. Tạo phòng rồi chia sẻ mã trực tiếp với bạn muốn thi cùng.</small>
 </section>
 ${invite?.club === selected ? '' : inviteView(c, null)}
 <div class="club-line">${actions(...(clubs.length < MAX_CLUBS ? [button('create', 'Tạo nhóm khác'), button('join', 'Nhập mã mời')] : ['Bạn đã tham gia đủ 5 nhóm.']))}${footer}</div>`;
}
function focusView(root, content, notify, log) {
  const store = tabStore(),
    saved = store.get('community-clock'),
    key = 'community-clock';
  let clock = validClock(saved) ? saved : readyClock(),
    timeout;
  const record = () => {
    if (!store.put(key, clock))
      notify('Chế độ duyệt hiện tại không lưu đồng hồ. Giữ trang này mở để hoàn thành phiên.');
  };
  function paint() {
    clearTimeout(timeout);
    if (!root.isConnected) return;
    const left = remaining(clock);
    if (left === 0) {
      const studying = clock.mode === 'study';
      clock = changeClock(clock, 'finish');
      record();
      if (studying) log('focus-25');
      notify(
        studying
          ? 'Xong 25 phút! Mew đã ghi nhận phiên học. Nghỉ một lát nhé.'
          : 'Hết giờ nghỉ. Mình bắt đầu phiên tiếp theo nhé!',
      );
      render();
      return;
    }
    const dial = content.querySelector('.club-dial');
    dial.querySelector('strong').textContent = clockText(left);
    dial.style.setProperty(
      '--sweep',
      360 * (1 - left / (focusMinutes[clock.mode] * 60000)) + 'deg',
    );
    if (clock.end) timeout = setTimeout(paint, Math.min(left, 500));
  }
  function render() {
    const studying = clock.mode === 'study',
      running = !!clock.end,
      paused = !running && clock.remaining < readyClock(clock.mode).remaining;
    const done = readDoc('study')?.days?.[dayKey()]?.['focus-25'];
    const track = Object.hasOwn(subjects, profile().track) ? profile().track : 'toeic';
    const start = running
      ? button('pause', 'Tạm dừng', true)
      : button('start', paused ? 'Tiếp tục' : studying ? 'Bắt đầu học' : 'Nghỉ 5 phút', true);
    content.innerHTML = `<section class="panel club-clock">
     <div class="club-dial"><div><span>${studying ? 'Tập trung' : 'Thư giãn'}</span><strong role="timer"></strong><small>${running ? 'Đang đếm ngược' : paused ? 'Đang tạm dừng' : 'Sẵn sàng'}</small></div></div>
     <div class="club-stack"><span class="club-tag">${done ? 'Đã hoàn thành phiên học hôm nay ✓' : '25 phút học · 5 phút nghỉ'}</span>
     <h2>${studying ? 'Chọn một việc nhỏ' : 'Mắt nghỉ, mèo duỗi mình'}</h2>
     <p>${studying ? 'Học một nhóm từ, luyện một đoạn nghe hay giải vài thế cờ. Bật đồng hồ rồi mở bài học trong cùng thẻ.' : 'Thả lỏng vai, nhìn ra xa, uống chút nước. Bắt đầu phiên mới khi bạn đã sẵn sàng.'}</p>
     ${actions(start, button('reset', 'Đặt lại', false, running || paused ? '' : 'disabled'), !studying ? button('skip', 'Bỏ qua giờ nghỉ') : '')}
     <small>Trở lại trang này trong ngày để ghi nhận phiên 25 phút. Mỗi ngày chỉ tính một lần. Đóng thẻ sẽ mất đồng hồ.</small>
     ${actions(link('curriculum/' + track, 'Mở bài ' + subjects[track]), link('community', 'Nhóm của tôi'))}
     </div></section>`;
    paint();
  }
  root.addEventListener('click', (e) => {
    const action = e.target.closest('[data-club]')?.dataset.club;
    if (!action) return;
    if (!remaining(clock)) {
      paint();
      return;
    }
    notify('');
    clock = action === 'skip' ? readyClock() : changeClock(clock, action);
    record();
    render();
  });
  render();
}

export async function mountCommunity(root, route, log) {
  const focus = route[1] === 'focus';
  root.innerHTML = `<div class="community-club club-stack">
 <header class="club-line"><div><span class="eyebrow">Cộng đồng</span><h1>${focus ? 'Góc tập trung' : 'Học cùng bạn'}</h1></div>
 ${focus ? link('community', 'Học cùng bạn') : link('community/focus', icon('history') + ' Đồng hồ 25 phút')}</header>
 <p data-message role="status"></p><div class="club-stack" data-content></div></div>`;
  const content = root.querySelector('[data-content]'),
    notice = root.querySelector('[data-message]');
  function notify(text) {
    notice.textContent = text;
    if (text && notice.getBoundingClientRect().bottom < 0)
      notice.scrollIntoView({ block: 'nearest' });
  }
  if (focus) return focusView(root, content, notify, log);
  if (!signedIn()) {
    content.innerHTML = intro(true, true);
    return;
  }
  let data,
    invite,
    preview,
    code,
    busy = false;
  const draw = () => {
    content.innerHTML = groupView(data, invite);
  };
  const retry = () => {
    content.innerHTML = actions(
      button('reload', 'Tải lại nhóm', true),
      link('community/focus', 'Học 25 phút'),
    );
  };
  async function refresh(id) {
    await flush();
    data = await request(null, id);
    if (root.isConnected) draw();
  }
  async function run(task) {
    if (busy) return;
    busy = true;
    content.setAttribute('aria-busy', 'true');
    content.inert = true;
    notify('');
    try {
      await task();
    } catch (err) {
      if (!root.isConnected) return;
      if (!data || ['sign_in', 'account_changed', 'unavailable'].includes(err.message)) {
        data = invite = preview = code = null;
        retry();
      }
      notify(errors[err.message] || errors.offline);
    } finally {
      busy = false;
      content.removeAttribute('aria-busy');
      content.inert = false;
    }
  }
  async function write(payload, message) {
    const result = await request(payload);
    if (!root.isConnected) return;
    if (result.code) invite = result;
    if (['remove', 'disband', 'revoke', 'leave', 'join'].includes(payload.action)) invite = null;
    code = preview = null;
    // Never leave a revoked invitation or a disbanded group's board visible on a network error.
    data = null;
    content.innerHTML = '';
    await refresh(result.club);
    if (root.isConnected) notify(message);
  }
  root.addEventListener('submit', (event) => {
    const form = event.target,
      action = form.dataset.form;
    if (!action) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    run(async () => {
      if (action === 'preview') {
        if (!validCode(values.code))
          return notify('Nhập đủ 16 ký tự trong mã mời, không tính dấu gạch ngang.');
        code = values.code;
        preview = await request({ action, code });
        content.innerHTML = joinView(preview);
        return;
      }
      if (!label(values.nick) || (action === 'create' && !label(values.name, 32)))
        return notify(
          'Dùng tên bắt đầu bằng chữ cái, chỉ gồm chữ, khoảng trắng, gạch ngang và tối đa 3 chữ số.',
        );
      const base = { action, nick: values.nick, consent: values.consent === 'on' };
      if (action === 'create')
        await write(
          {
            ...base,
            kind: values.kind,
            track: values.track,
            name: values.name,
            goal: Number(values.goal),
          },
          'Nhóm đã sẵn sàng! Sao chép mã mời bên dưới để rủ bạn học.',
        );
      else await write({ ...base, club: preview.club, code }, 'Bạn đã tham gia nhóm.');
    });
  });
  root.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-club]');
    if (!btn || busy) return;
    const { club: action, group, member } = btn.dataset;
    const club = data?.selected;
    run(async () => {
      if (action === 'reload') return refresh(club);
      if (action === 'select') {
        if (group !== club) invite = null;
        return refresh(group);
      }
      if (action === 'create' || action === 'join') {
        code = preview = null;
        content.innerHTML = action === 'create' ? createView() : joinView(null);
        root.scrollIntoView({ block: 'start' });
        return;
      }
      if (action === 'cancel') {
        code = preview = null;
        draw();
        return;
      }
      if (action === 'copy') {
        const field = content.querySelector('[data-invite]');
        try {
          await navigator.clipboard.writeText(field.value);
          notify('Đã sao chép mã. Hãy gửi riêng cho bạn học.');
        } catch {
          notify('Chọn mã và sao chép thủ công nhé.');
          setTimeout(() => {
            field.focus();
            field.select();
          }, 0);
        }
        return;
      }
      const prompts = {
        remove: 'Mời thành viên này ra khỏi nhóm và vô hiệu hóa mã mời hiện tại?',
        rotate: 'Tạo mã mời mới? Mã trước đây sẽ hết hiệu lực.',
        revoke: 'Ngừng nhận thành viên mới qua mã mời hiện tại?',
        leave: 'Rời nhóm và dừng chia sẻ tiến độ? Lịch sử học cá nhân vẫn được giữ.',
        disband:
          'Giải tán nhóm cho tất cả thành viên? Thao tác này không thể hoàn tác. Lịch sử học cá nhân vẫn được giữ.',
      };
      const messages = {
        remove: 'Đã mời thành viên ra và thu hồi mã mời.',
        rotate: 'Đã tạo mã mời mới.',
        revoke: 'Đã thu hồi mã mời.',
        leave: 'Bạn đã rời nhóm.',
        disband: 'Đã giải tán nhóm.',
        cheer: 'Đã gửi một lời cổ vũ!',
      };
      if (prompts[action] && !confirm(prompts[action])) return;
      if (messages[action])
        await write({ action, club, ...(member ? { member } : {}) }, messages[action]);
    });
  });
  content.innerHTML = '<p role="status">Đang mở danh sách nhóm…</p>';
  await run(() => refresh());
}
