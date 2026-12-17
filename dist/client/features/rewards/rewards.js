import { readDoc, saveDoc, profile, signedIn, localMode } from '../account/account.js';
import { esc, dayKey, icon, toast } from '../../ui.js';
import { validTrack } from '../../goals-model.mjs';
import {
  wardrobe,
  chestValue,
  newRewards,
  validRewards,
  rewardSummary,
  rewardMove,
  startPairs,
  flipPair,
} from './rewards-model.mjs';
import { token, portrait } from './rewards-art.js';

const names = { fish: 'Cá', paw: 'Dấu chân', star: 'Ngôi sao' };
const itemById = (id) => wardrobe.find((item) => item.id === id);
const wallet = (n) => `<span class="rw-wallet">${token('coin')} ${n} xu</span>`;
const btn = (action, text, id = '', attrs = '') =>
  `<button type="button" data-rw="${action}" data-id="${id}" ${attrs}>${text}</button>`;
const gameOver = (game) => game.paired.length === game.cards.length;

function matching(game) {
  const done = gameOver(game);
  const message = done
    ? 'Đã tìm đủ ba cặp!'
    : game.revealed.length === 2
      ? 'Khác nhau rồi. Chọn thẻ để thử lại.'
      : 'Tìm hai thẻ có hình giống nhau.';
  return `<div class="rw-game">
   <div class="rw-row"><b>Đôi bạn ăn ý</b><span>${game.paired.length / 2}/3 cặp · ${game.tries} lượt</span></div>
   <div class="rw-grid">${game.cards
     .map((id, i) => {
       const matched = game.paired.includes(i),
         shown = matched || game.revealed.includes(i);
       const label =
         'Thẻ ' + (i + 1) + ', ' + (shown ? names[id] : 'úp') + (matched ? ', đã ghép' : '');
       return btn(
         'flip',
         shown ? token(id) : '?',
         i,
         `aria-label="${label}" class="${matched ? 'rw-matched' : shown ? 'rw-flipped' : 'rw-facedown'}" ${matched ? 'disabled' : ''}`,
       );
     })
     .join('')}</div>
   <p>${message}</p>
   <div class="rw-actions">${btn('back', 'Về với Mew')}${btn('game', icon('repeat') + ' Chơi lại')}</div>
 </div>`;
}

const tinyLesson = {
  hsk: '鱼 (yú) là cá. Từ này tớ muốn ôn ba bữa mỗi ngày!',
  jlpt: 'ねこ (neko) là mèo. Ví dụ minh họa đang ngồi trước mặt cậu!',
  chess: 'Quân mã đi chữ L. Tớ chỉ giỏi đi chữ Zzz…',
};
function line(s, { mood, joke, track }) {
  if (!s.humor)
    return mood === 'care' || s.cared
      ? 'Mew đã ăn cá hôm nay.'
      : 'Cùng Mew hoàn thành nhiệm vụ hôm nay.';
  if (mood === 'care') return 'Món cá này được 10 điểm. Tớ xin chấm lại lần nữa!';
  if (mood === 'pet')
    return [
      'Rừ rừ… Tớ đang luyện phát âm đấy!',
      tinyLesson[track] || 'Nap nghĩa là chợp mắt. Giờ đến phần thực hành của tớ!',
      'Hôm nay tớ chỉ định học một chút. “Một chút” là mấy con cá nhỉ?',
    ][joke % 3];
  if (mood === 'cheer') return 'Tớ vỗ tay hộ cậu. Bằng cả bốn chân!';
  if (s.ready) return 'Có xu chờ cậu nhận kìa. Tớ canh hộ từ nãy!';
  if (s.played) return 'Trí nhớ tốt thế! Cậu nhớ chỗ tớ cất cá không?';
  if (s.cared) return 'No bụng rồi. Mình học thêm một chút nhé?';
  return 'Chạm vào tớ để nghe tiếng mèo… qua phụ đề.';
}
function companion(s, ui) {
  return `<section class="rw-scene" aria-label="Bạn đồng hành">
  <div class="rw-row"><h2>${s.title}</h2><span>Cấp ${s.level}</span></div>
  <progress value="${s.xp % 100}" max="100" aria-label="Tiến độ cấp ${s.level}"></progress>
  <div class="rw-row rw-track"><span>${s.xp} XP</span><span>Thêm ${100 - (s.xp % 100)} XP để lên cấp</span></div>
  ${
    ui.game
      ? matching(ui.game)
      : `<div class="rw-home">
    ${btn('pet', portrait(ui.preview || s.outfit, ui.mood), '', 'aria-label="Vuốt ve Mew"')}
    <p>${ui.preview ? 'Đang thử · ' + itemById(ui.preview).name : line(s, ui)}</p>
    <div class="rw-actions">${btn('care', token('fish') + (s.cared ? ' Mời thêm cá' : ' Mời cá'))}${btn('game', icon('cards') + ' Lật thẻ')}</div>
  </div>`
  }
 </section>`;
}

function missionBoard(s, track) {
  const extra =
    track === 'chess' ? ['endgame/chess', 'Tàn cuộc'] : ['stories/' + track, 'Đọc truyện'];
  const routes = {
    start: ['Khởi động', 'Hoàn thành một hoạt động học.', 'mentor/' + track, 'Luyện nhanh'],
    challenge: [
      'Thử sức',
      'Hoàn thành một bài luyện có chấm điểm hoặc ôn lỗi sai.',
      'curriculum/' + track,
      'Làm bài',
    ],
    variety: [
      'Đổi gió',
      'Hoàn thành ba hoạt động khác nhau.',
      ...(s.focused ? extra : ['community/focus', 'Tập trung']),
    ],
  };
  return `<section class="rw-box rw-quests">
   <div class="rw-row"><h2>Nhiệm vụ hôm nay</h2><b>${s.completed}/${s.goal}</b></div>
   ${s.quests
     .map((q) => {
       const [label, hint, path, action] = routes[q.id];
       return `<div class="rw-quest">
      <div><b>${label} <span>+${q.value} xu</span></b><small>${hint}${q.target > 1 ? ' (' + q.current + '/' + q.target + ')' : ''}</small></div>
      ${
        q.claimed
          ? `<span class="rw-done">${icon('check')} Đã nhận</span>`
          : q.done
            ? btn('claim', 'Nhận xu', q.id, `aria-label="Nhận ${q.value} xu cho nhiệm vụ ${label}"`)
            : `<a href="#${path}">${action} ${icon('arrow')}</a>`
      }
    </div>`;
     })
     .join('')}
   <div class="rw-bonus">${token('chest')}<div><b>Rương ngày · +${chestValue} xu</b>
    <small>${s.chest ? 'Đã cộng xu thưởng vào ví.' : 'Tự mở khi nhận đủ ba phần thưởng trước nửa đêm.'}</small></div></div>
   <small>Hôm nay ${s.todayXp}/50 XP · Mỗi hoạt động mới trong ngày cộng 10 XP. Lặp lại cùng hoạt động không cộng thêm.</small>
   <div class="rw-row rw-continue"><a href="#quick/${track}">Học nhanh ${icon('arrow')}</a><a href="#goals/${track}">Mục tiêu ${icon('target')}</a></div>
 </section>`;
}
function closet(s, preview) {
  const { id, name, price } = itemById(preview || s.outfit),
    owned = s.owned.includes(id);
  return `<section class="rw-box">
  <div class="rw-row"><h2>Tủ đồ của Mew</h2>${wallet(s.coins)}</div>
  <div class="rw-items">${wardrobe
    .map((item) => {
      const current = item.id === s.outfit,
        available = s.owned.includes(item.id);
      return btn(
        'preview',
        `${portrait(item.id, 'rest', true)}<b>${item.name}</b><small>${current ? 'Đang mặc' : available ? 'Đã có' : item.price + ' xu'}</small>`,
        item.id,
        `aria-pressed="${id === item.id}"`,
      );
    })
    .join('')}</div>
  <div class="rw-row rw-shop">${
    id === s.outfit
      ? '<small>Chọn phụ kiện để thử. Xu chỉ dùng trong tủ đồ.</small>'
      : `<b>${name}</b><div class="rw-actions">${btn('cancel', 'Bỏ thử')}${
          owned
            ? btn('equip', 'Mặc ngay', id)
            : s.coins >= price
              ? btn('buy', `Mua và mặc · ${price} xu`, id)
              : `<small>Cần thêm ${price - s.coins} xu</small>`
        }</div>`
  }
  </div>
 </section>`;
}
function badges(s) {
  const badges = [
    [s.xp >= 10, 'Bước đầu tiên', 'Đạt 10 XP'],
    [s.streak >= 3, 'Ba ngày liền', 'Chuỗi 3 ngày'],
    [s.total >= 7, 'Bảy ngày học', 'Tích lũy 7 ngày'],
    [s.xp >= 300, '300 XP', 'Đạt 300 XP'],
  ];
  return `<section class="rw-box">
  <h2>Huy hiệu</h2>
  <div class="rw-badges">${badges.map(([ok, label, hint]) => `<div class="${ok ? 'rw-unlocked' : ''}">${token('star')}<span><b>${label}</b><small>${ok ? 'Đã đạt' : hint}</small></span></div>`).join('')}</div>
  <div class="rw-row rw-prefs"><span>Lời thoại vui của Mew</span>${btn('humor', s.humor ? 'Bật' : 'Tắt', '', `role="switch" aria-label="Lời thoại vui của Mew" aria-checked="${s.humor}"`)}</div>
 </section>`;
}
function rewardPage(s, ui, track, storage) {
  return `<div class="rw-row rw-title"><div><h1>Mew và XP</h1><small>${s.total} ngày đã học</small></div>
   <div class="rw-stats"><b>${icon('fire')} ${s.streak} ngày liên tiếp</b>${wallet(s.coins)}</div></div>
   <div class="rw-main">${companion(s, ui)}${missionBoard(s, validTrack(track) ? track : 'toeic')}</div>
   ${closet(s, ui.preview)}${badges(s)}
   <small class="rw-storage">${esc(storage)}</small>`;
}
const readRewards = () => readDoc('rewards') ?? newRewards();

// Keep game state in the mounted component. Taking a break, buying an outfit
// or clicking a mission link never writes to the learning log.
export function mountRewards(root, route, log) {
  root.innerHTML = '<div class="rw"><div class="rw-body"></div></div>';
  const page = root.firstElementChild,
    body = page.firstElementChild;
  let today = dayKey();
  const recent = readDoc('journey')?.recent?.[0]?.track;
  const track = validTrack(route?.[1]) ? route[1] : recent === 'chess' ? 'chess' : profile().track;
  const ui = { mood: 'rest', joke: 0, game: null, preview: null, track };
  const storage = signedIn()
    ? 'Tiến độ và phụ kiện được đồng bộ theo tài khoản.'
    : localMode()
      ? 'Tiến độ và phụ kiện lưu trên thiết bị này.'
      : 'Bạn đang học thử. Xu và phụ kiện chỉ lưu trong tab này.';
  function draw(action = '', id = '', message = '') {
    const row = readRewards(),
      s = rewardSummary(readDoc('study')?.days, today, row);
    if (!validRewards(row)) {
      body.innerHTML =
        '<p role="alert">Không đọc được tủ đồ. Hãy tải lại trang trước khi nhận xu.</p>';
      return;
    }
    body.innerHTML = rewardPage(s, ui, track, storage);
    if (message) toast(message);
    if (!action) return;
    const buttons = [...body.querySelectorAll('button[data-rw]:not(:disabled)')];
    const next =
      buttons.find((b) => b.dataset.rw === action && b.dataset.id === String(id)) ||
      buttons.find((b) => b.dataset.rw === action) ||
      buttons.find((b) => b.dataset.rw === 'pet' || b.dataset.rw === 'back');
    next?.focus({ preventScroll: true });
  }
  draw();
  page.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-rw]');
    if (!button || button.disabled || !body.contains(button)) return;
    if (today !== dayKey()) {
      today = dayKey();
      Object.assign(ui, { mood: 'rest', game: null, preview: null });
      draw('pet', '', 'Đã sang ngày mới. Nhiệm vụ đã được cập nhật.');
      return;
    }
    const row = readRewards(),
      days = readDoc('study')?.days;
    if (!validRewards(row)) {
      draw();
      return;
    }
    const { rw: action, id } = button.dataset;
    let focus = action,
      focusId = id,
      message = '',
      next = row;
    ui.mood = 'rest';
    if (action === 'game') {
      ui.game = startPairs();
      ui.preview = null;
      focus = 'flip';
      focusId = 0;
    } else if (action === 'back') {
      ui.game = null;
      focus = 'game';
    } else if (action === 'flip' && ui.game) {
      ui.game = flipPair(ui.game, Number(id));
      if (gameOver(ui.game)) {
        next = rewardMove(row, days, today, 'play');
        message = 'Đã ghép đủ 3 cặp sau ' + ui.game.tries + ' lượt!';
        focus = 'back';
      } else if (ui.game.paired.includes(Number(id))) {
        message = 'Ghép đúng! ' + ui.game.paired.length / 2 + '/3 cặp.';
        focusId = ui.game.cards.findIndex((_, i) => !ui.game.paired.includes(i));
      }
    } else if (action === 'pet' || action === 'care') {
      ui.preview = null;
      ui.mood = action;
      ui.joke++;
      if (action === 'care') next = rewardMove(row, days, today, 'care');
    } else if (action === 'preview' && itemById(id)) {
      ui.game = null;
      ui.preview = row.outfit === id ? null : id;
    } else if (action === 'cancel') {
      focus = 'preview';
      focusId = row.outfit;
      ui.preview = null;
    } else if (action === 'humor') {
      next = rewardMove(row, days, today, 'humor', !row.humor);
    } else if (action === 'claim') {
      next = rewardMove(row, days, today, action, id);
      if (next !== row) {
        const prev = rewardSummary(days, today, row),
          after = rewardSummary(days, today, next);
        message = `+${after.coins - prev.coins} xu${after.chest ? ' (gồm ' + chestValue + ' xu mở rương)' : ''}. Ví có ${after.coins} xu.`;
        ui.mood = 'cheer';
      } else message = 'Nhiệm vụ này chưa sẵn sàng hoặc đã nhận xu.';
    } else if ((action === 'buy' || action === 'equip') && id === ui.preview) {
      next = rewardMove(row, days, today, action, id);
      focus = 'preview';
      ui.preview = null;
      if (next !== row) {
        message = 'Mew đã mặc ' + itemById(id).name + '.';
        ui.mood = 'cheer';
      }
    }
    if (next !== row && !saveDoc('rewards', next))
      message = 'Chưa lưu được thay đổi. Hãy kiểm tra dung lượng trình duyệt.';
    draw(focus, focusId, message);
  });
}
