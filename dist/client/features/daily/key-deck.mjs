import { groups, exercise, lengths } from '../../aptis-practice.mjs';
import { practiceSolution } from '../aptis/solution.mjs';
export function keyCards() {
  const rows = [];
  // Interleave the eight groups so even a short set contains different skills.
  const ids = Object.keys(groups).filter((g) => g !== 'grammar');
  for (let i = 0; i < Math.max(...ids.map((g) => lengths[g])); i++) {
    for (const g of ids) {
      if (i >= lengths[g]) continue;
      const q = exercise(g, i);
      const solution = practiceSolution(g, i);
      for (let j = 0; j < q.questions.length; j++) {
        const item = q.questions[j];
        let body =
          q.lines
            ?.map(
              ([voice, line]) =>
                (g === 'speakers' ? (voice === 'slt' ? 'Woman · ' : 'Man · ') : '') + line,
            )
            .join('\n') ||
          q.passage?.join('\n') ||
          '';
        if (q.order) body = [q.intro, ...q.sentences.slice(0, j)].join(' ');
        if (q.memory) body = 'Nhớ mã tiêu đề · ' + q.title;
        if (g === 'pairs') body = q.lines[j][1];
        const tag = groups[g][0];
        const right = item.choices.findIndex(([id]) => id === item.code);
        rows.push({
          id: 'aptis:a-' + g + '-' + i + ':' + j,
          track: 'aptis',
          level: 'keys',
          tag,
          from: tag + ' · Bài ' + (i + 1),
          link: 'keys/' + g + '/' + (i + 1),
          body,
          ask: q.order ? 'Chọn câu tiếp theo · Vị trí ' + (j + 1) : item.question,
          choices: item.choices.map(([, s]) => s),
          right,
          why: solution.tip,
          original: item.code,
          part: j + 1,
        });
      }
    }
  }
  return rows;
}
