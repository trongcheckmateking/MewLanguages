import { groups, lengths } from '../../aptis-practice.mjs';
import { esc, icon, fold } from '../../ui.js';
import { topics, topicLink } from './catalog.mjs';
import { sourceLink, topicSources } from './source-links.mjs';
import { practiceFor } from './answers.mjs';
import { practiceSolution } from './solution.mjs';
import { recap, updateMark } from '../daily/store.js';
import { localMode, signedIn } from '../account/account.js';
import { keyData } from '../../key-data.mjs';

const labels = ['Chưa xem', 'Đã đối chiếu', 'Cần xem lại'];
const skills = ['Reading', 'Listening', 'Speaking', 'Writing'];
export function compareRows() {
  const rows = [];
  for (const g of ['gaps', 'order', 'people', 'headings', 'short', 'pairs', 'speakers', 'long']) {
    for (let i = 0; i < lengths[g]; i++) {
      const group = groups[g][0];
      rows.push({
        id: g + '-' + i,
        skill: group.split(' ')[0],
        title: group + ' · Bài ' + (i + 1),
        detail: keyData[g][i][0],
        group: g,
        index: i,
        link: '#keys/' + g + '/' + (i + 1),
      });
    }
  }
  for (const topic of topics) {
    const skill = topic.k < 4 ? 'Speaking' : 'Writing';
    topic.fields.forEach((field, j) => {
      rows.push({
        id: topic.id + '-' + (j + 1),
        skill,
        title: skill + ' ' + topic.part[1] + ' · ' + topic.title,
        detail: topic.id + ' · ' + field,
        topic,
        index: j,
        link: topicLink(topic),
      });
    });
  }
  return rows;
}
const states = (r, mark) =>
  `<div class="dy-pills" role="group" aria-label="Trạng thái đối chiếu">${labels.map((label, n) => `<button type="button" data-setmark="${n}" aria-pressed="${n === mark}">${label}</button>`).join('')}</div>`;
export function comparison(r) {
  if (r.topic) {
    const q = practiceFor(r.topic).questions[r.index];
    return `<div class="dy-sample" lang="en"><b>${esc(q.question)}</b><p>${esc(q.answer)}</p></div>${topicSources(r.topic)}`;
  }
  const solved = practiceSolution(r.group, r.index);
  return `<p><strong>Đáp án MEW · ${esc(solved.code)}</strong>${r.group === 'speakers' ? ' · Nữ nói trước' : ''}</p>
  <ol>${solved.rows.map((v) => `<li>${esc(v.question)} · <strong>${esc(v.answer)}</strong></li>`).join('')}</ol>
  <p>${esc(solved.tip)}</p>${sourceLink(r.group, r.index)}`;
}
export function mountCompare(root, [, target]) {
  const rows = compareRows(),
    byId = new Map(rows.map((r) => [r.id, r]));
  const current = byId.get(target);
  let skill = current?.skill || 'Reading',
    status = -1,
    page = 0;
  const size = 12;
  if (current) page = Math.floor(rows.filter((r) => r.skill === skill).indexOf(current) / size);
  root.innerHTML = `<div class="dy dy-compare">
    <a class="textlink" href="#keys">${icon('book')} Aptis Key</a>
    <h1>Sổ đối chiếu Aptis</h1>
    <p>Mở mục để xem câu trả lời của MEW và liên kết đến Aptis Free. Nguồn có thể yêu cầu đăng nhập. Những dấu bên dưới là nhận xét cá nhân của bạn, tách riêng với điểm luyện tập.</p>
    <div class="dy-counts" data-skills></div>
    <div class="dy-pills" data-filters role="group" aria-label="Lọc theo trạng thái"></div>
    <input class="dy-search" type="search" aria-label="Tìm mục đối chiếu" placeholder="Tìm theo tên, mã hoặc phần thi">
    <p class="dy-muted" data-info role="status"></p>
    <section data-compare-list></section><div data-paging class="actions"></div>
    ${!signedIn() && !localMode() ? '<p class="dy-muted">Dấu của khách chỉ được giữ trong thẻ này. <a href="#login" class="textlink">Đăng nhập để lưu</a></p>' : ''}
  </div>`;
  const el = (s) => root.querySelector(s);
  const state = (r) => recap().marks[r.id]?.state || 0;
  function counts() {
    el('[data-skills]').innerHTML = skills
      .map((k) => {
        const entries = rows.filter((r) => r.skill === k),
          checked = entries.filter((r) => state(r) === 1).length;
        return `<button data-skill="${k}" aria-pressed="${skill === k}"><b>${k}</b><strong>${checked}/${entries.length}</strong><span>Đã đối chiếu</span></button>`;
      })
      .join('');
    el('[data-filters]').innerHTML = ['Tất cả', ...labels]
      .map(
        (v, i) => `<button data-status="${i - 1}" aria-pressed="${status === i - 1}">${v}</button>`,
      )
      .join('');
  }
  function list(openId) {
    counts();
    const search = fold(el('input').value.trim());
    const arr = rows.filter(
      (r) =>
        r.skill === skill &&
        (status < 0 || status === state(r)) &&
        fold(r.id + ' ' + r.title + ' ' + r.detail).includes(search),
    );
    const pages = Math.max(1, Math.ceil(arr.length / size));
    page = Math.max(0, Math.min(pages - 1, page));
    el('[data-info]').textContent = arr.length + ' mục · Trang ' + (page + 1) + '/' + pages;
    el('[data-compare-list]').innerHTML =
      arr
        .slice(page * size, (page + 1) * size)
        .map(
          (r) => `<details class="dy-row" data-row="${r.id}" ${r.id === openId ? 'open' : ''}>
      <summary><div><small>${esc(r.detail)}</small><strong>${esc(r.title)}</strong></div>
      <span class="${state(r) === 1 ? 'dy-ok' : state(r) === 2 ? 'dy-bad' : ''}">${labels[state(r)]}</span></summary>
      <div class="dy-comparison">${comparison(r)}
        <a class="textlink" href="${r.link}">Luyện bài trên MEW</a>
        ${states(r, state(r))}</div>
      </details>`,
        )
        .join('') || '<p>Không có mục phù hợp. Hãy đổi bộ lọc hoặc từ khóa.</p>';
    el('[data-paging]').innerHTML =
      pages > 1
        ? `<button class="btn" data-shift="-1" ${page ? '' : 'disabled'}>Trang trước</button><button class="btn" data-shift="1" ${page < pages - 1 ? '' : 'disabled'}>Trang sau</button>`
        : '';
  }
  el('input').oninput = () => {
    page = 0;
    list();
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.setmark !== undefined) {
      const node = b.closest('[data-row]'),
        id = node.dataset.row;
      const saved = updateMark(id, Number(b.dataset.setmark));
      if (status < 0) {
        counts();
        const label = node.querySelector('summary>span'),
          v = state(byId.get(id));
        label.className = v === 1 ? 'dy-ok' : v === 2 ? 'dy-bad' : '';
        label.textContent = labels[v];
        node
          .querySelectorAll('[data-setmark]')
          .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      } else {
        list();
        el('[data-info]').scrollIntoView({ block: 'nearest' });
      }
      if (!saved)
        el('[data-info]').textContent =
          'Chưa ghi vào bộ nhớ trình duyệt. Hãy sao lưu trước khi đóng.';
    } else if (b.dataset.skill) {
      skill = b.dataset.skill;
      page = 0;
      el('input').value = '';
      list();
      el('[data-skill="' + skill + '"]').focus({ preventScroll: true });
    } else if (b.dataset.status !== undefined) {
      status = Number(b.dataset.status);
      page = 0;
      list();
      el('[data-status="' + status + '"]').focus({ preventScroll: true });
    } else if (b.dataset.shift) {
      page += Number(b.dataset.shift);
      list();
      el('[data-info]').scrollIntoView({ block: 'start' });
      el('summary')?.focus({ preventScroll: true });
    }
  };
  list(current?.id);
  if (current) el('details[open] summary')?.focus();
}
