import { bonusSets } from './bonus-exams.mjs';
import { esc, icon } from '../../ui.js';
import { paths, recommendation } from '../../course.mjs';

const link = (href, label, cls = 'btn') => `<a href="#${href}" class="${cls}">${esc(label)}</a>`;
export function setGrid(stages, data, path) {
  const order = [path, ...Object.keys(paths).filter((k) => k !== path)];
  return `<section class="section practice-shelf"><div class="section-head"><h2>Đề theo trình độ</h2>${link('exams/set/placement', 'Kiểm tra Nghe và Đọc · 12 phút', 'subtle-link')}</div>
  <p class="helper">Chọn lộ trình bằng 4 câu nghe và 6 câu đọc có bấm giờ. Muốn thử nhanh? ${link('checkup/toeic', 'Đọc và ngữ pháp · 10 câu, không tính giờ', 'subtle-link')}</p>
  <p class="helper">Mỗi đề cuối chặng gồm 4 câu nghe, 3 câu ngữ pháp, 2 câu điền vào văn bản và 3 câu đọc hiểu. Đề luyện thêm có 4 câu mỗi phần Nghe, Ngữ pháp và Đọc hiểu.</p>
  ${order
    .map(
      (k) => `<h3>${paths[k].title} · ${paths[k].range}</h3>
  <div class="test-shelf">${[
    bonusSets.find((x) => x.path === k),
    ...stages.slice(paths[k].start, paths[k].end),
  ]
    .map((s) => {
      const recent = data.history.find((x) => x.mode === s.id);
      return `<a class="panel test-item" href="#exams/set/${s.id}"><span>${icon('clock')} ${s.path ? 'Luyện thêm' : 'Cuối chặng'} · 15 phút</span><b>${esc(s.title)}</b><small>${recent ? 'Gần nhất · ' + Number(recent.score) + '/12' : s.path ? '12 câu · Âm thanh riêng' : esc(s.focus)}</small></a>`;
    })
    .join('')}</div>`,
    )
    .join('')}</section>`;
}
export function setPage(set, data) {
  const { id, title, bonusPath } = set;
  const placement = id === 'placement';
  const last = data.history.find((x) => x.mode === id);
  return `<div class="exam-intro"><div>${link('exams', 'Phòng luyện đề', 'subtle-link')}<h1>${esc(title)}</h1>
  <p>${placement ? '10 câu · 12 phút · Gợi ý điểm bắt đầu' : bonusPath ? '12 câu · 15 phút · Luyện thêm ' + paths[bonusPath].range : '12 câu · 15 phút · Bài kiểm tra cuối chặng'}</p></div></div>
  <section class="panel exam-brief"><h2 class="small-title">${icon('volume')} Nghe và đọc</h2>
  <p class="helper">${placement ? 'Nghe 4 đoạn ngắn và làm 6 câu đọc. Kết quả dùng để chọn lộ trình, không quy đổi thành điểm TOEIC.' : bonusPath ? 'Nghe 4 đoạn ngắn, hoàn thành 4 câu và trả lời 4 câu đọc hiểu. Đề luyện thêm không ảnh hưởng điều kiện hoàn thành chặng.' : 'Nghe các câu theo ngữ cảnh, sau đó hoàn thành câu và đọc văn bản. Mục tiêu của chặng là 8/12 câu đúng.'} Bạn có thể nghe lại và đánh dấu câu khó. Đồng hồ chạy cả khi chuyển tab.</p>
  <div class="actions">${data.active ? link('exams/run', 'Tiếp tục bài đang làm', 'btn primary') : `<button data-ex="set" data-val="${id}" class="btn primary">${icon('play')}Bắt đầu làm bài</button>`}
  ${last ? link('exams/result/' + encodeURIComponent(last.id), 'Kết quả gần nhất') : ''}
  ${link(placement || bonusPath ? 'plan' : 'plan/' + id, placement || bonusPath ? 'Các lộ trình' : 'Ôn kiến thức chặng')}</div></section>`;
}
export function nextStep(attempt, summary) {
  const listening = summary.byPart[4].correct;
  const reading = summary.correct - listening;
  const placement = attempt.mode === 'placement';
  const key = recommendation(listening, reading);
  const bonus = bonusSets.some((x) => x.id === attempt.mode);
  const note = bonus
    ? summary.correct === 12
      ? 'Bạn đã làm đúng trọn bộ. Hãy thử đề ở mốc tiếp theo.'
      : listening * 2 < reading
        ? 'Ưu tiên nghe lại từng đoạn trước khi mở lời thoại.'
        : 'Xem lại lời giải ngữ pháp và tìm cụm từ làm căn cứ trong bài đọc.'
    : placement
      ? 'Gợi ý ' +
        paths[key].range +
        '. Gợi ý dựa vào tỷ lệ đúng thấp hơn giữa hai kỹ năng, với các ngưỡng 25%, 50%, 75% và 100%. Đây là bài chọn lộ trình, không quy đổi điểm thi.'
      : summary.correct >= 8
        ? 'Bạn đã đạt mốc kiểm tra của chặng.'
        : 'Ôn lại các câu sai và thử lại để đạt 8/12 câu.';
  return `<section class="panel section"><h2 class="small-title">Nghe ${listening}/4 · Đọc ${reading}/${placement ? 6 : 8}</h2>
    <p class="helper">${esc(note)}</p><div class="actions">${placement ? `<button class="btn primary" data-path="${key}">Chọn lộ trình ${paths[key].range}</button>` : bonus ? link('exams', 'Chọn đề khác', 'btn primary') : link('plan/' + attempt.mode, 'Về chặng học', 'btn primary')}
    ${link('exams/set/' + attempt.mode, 'Làm lại')}</div></section>`;
}
