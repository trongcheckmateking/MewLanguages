import { esc, toast } from '../../ui.js';
import { subjects } from '../daily/schedule.mjs';
import { combinedNote, resolveRecap } from './recap-recovery.mjs';
const section = {
  notes: 'Ghi chú',
  marks: 'Đối chiếu Aptis',
  japanese: 'Từ tiếng Nhật',
  items: 'Lịch ôn',
  runs: 'Buổi học',
};
function describe(field, item) {
  if (!item) return 'Đã xóa';
  switch (field) {
    case 'notes':
      return item.text || 'Ghi chú trống';
    case 'marks':
      return ['Chưa xem', 'Đã đối chiếu', 'Cần xem lại'][item.state];
    case 'japanese':
      return item.on ? 'Đã lưu' : 'Bỏ lưu';
    case 'items':
      return (
        item.hits + '/' + item.tries + ' lượt đúng · Ôn ' + item.due.split('-').reverse().join('/')
      );
    case 'runs':
      return item.picks.length + '/' + item.ids.length + ' câu · ' + item.minutes + ' phút';
  }
}
export function conflictOptions({ field, id, local, remote }, i) {
  const title = field === 'runs' ? subjects[id] : id;
  const both = combinedNote({ field, local, remote });
  return `<fieldset><legend>${section[field]} · ${esc(title)}</legend>${[
    ['local', 'Thẻ này', local],
    ['remote', 'Trên tài khoản', remote],
  ]
    .map(
      ([side, name, record]) => `<label>
 <input type="radio" required name="edit-${i}" value="${side}">
 <span><b>${name}</b> ${record ? `<small>${esc(new Date(record.at).toLocaleString('vi-VN'))}</small>` : ''}<br>${esc(describe(field, record))}</span>
 </label>`,
    )
    .join(
      '',
    )}${both ? `<label><input type="radio" required name="edit-${i}" value="both"><span><b>Giữ cả hai ghi chú</b><br><small>Ghép thành hai đoạn · ${both.length}/240 ký tự</small></span></label>` : ''}</fieldset>`;
}
export function showRecapDialog(plan, apply) {
  const dialog = document.createElement('dialog');
  dialog.className = 'dy-sync dy';
  dialog.setAttribute('aria-labelledby', 'recap-title');
  const n = plan.conflicts.length;
  dialog.innerHTML = `<form>
 <h2 id="recap-title">Gộp thay đổi trong sổ ôn</h2>
 <p>${n ? `Có ${n} mục được sửa ở cả hai nơi. Chọn bản muốn giữ cho từng mục. Những thay đổi riêng sẽ được giữ lại.` : 'Hai nơi đã sửa các mục khác nhau. Bạn có thể gộp để giữ các thay đổi ở cả hai nơi.'}</p>
 ${plan.conflicts.map(conflictOptions).join('')}
 <p role="alert" hidden></p>
 <div class="actions"><button class="btn" type="button" data-later>Để sau</button>
 <button class="btn primary">Gộp và đồng bộ</button></div></form>`;
  document.body.append(dialog);
  dialog.querySelector('[data-later]').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const values = new FormData(e.target);
    let next;
    try {
      next = resolveRecap(
        plan,
        plan.conflicts.map((_, i) => values.get('edit-' + i)),
      );
    } catch {
      const warning = dialog.querySelector('[role=alert]');
      warning.hidden = false;
      warning.textContent = 'Buổi học cần đủ câu đã trả lời. Hãy chọn lại lịch ôn tương ứng.';
      return;
    }
    dialog.close();
    if (!apply(next)) toast('Sổ ôn đã thay đổi. Hãy mở lại để kiểm tra.');
  };
  dialog.showModal();
}
