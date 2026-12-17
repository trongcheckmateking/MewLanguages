import { readDoc } from '../account/account.js';
import { esc, dayKey, icon } from '../../ui.js';
import { courses } from '../../course.mjs';
import { dueStory } from './story-model.mjs';
import { cat } from './story-art.js';
export function storyRibbon(t, l, exact = false) {
  const c = courses[t],
    rows = readDoc('journey')?.stories || {};
  if (!c) return '';
  const episode =
    (!exact && c.levels.find((x) => dueStory(rows[x.id], dayKey()))) ||
    c.levels.find((x) => x.id === l) ||
    c.levels[0];
  const row = rows[episode.id];
  const label = dueStory(row, dayKey())
    ? 'Đến ngày ôn'
    : row?.step === 3
      ? 'Đã giải cứu · Xem lại'
      : row?.step
        ? 'Học tiếp bước ' + (row.step + 1) + '/3'
        : 'Chọn câu, nghe và ứng biến';
  return `<a class="tale-ribbon" href="#stories/${t}/${episode.id}">${cat('cake', row?.last ? 'win' : 'ask')}<span><b>Giải cứu Mew</b><small>${esc(c.title)} · ${esc(episode.name)} · ${label}</small></span>${icon('arrow')}</a>`;
}
