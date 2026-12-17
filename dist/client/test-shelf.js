import {esc,icon} from './ui.js';
import {profile} from './account.js';
import {paths,recommendation} from './course.mjs';

const link=(href,label,cls='btn')=>`<a href="#${href}" class="${cls}">${esc(label)}</a>`;
export function setGrid(stages,data) {
  const order=[profile().path,...Object.keys(paths).filter(k=>k!==profile().path)];
  return `<section class="section practice-shelf"><div class="section-head"><h2>Đề theo trình độ</h2>${link('exams/set/placement','Xếp trình độ Nghe và Đọc · 12 phút','subtle-link')}</div>
  <p class="helper">Chọn lộ trình bằng 4 câu nghe và 6 câu đọc có bấm giờ. Muốn thử nhanh? ${link('checkup/toeic','Đọc và ngữ pháp · 10 câu, không tính giờ','subtle-link')}</p>
  <p class="helper">Mỗi đề gồm 4 câu nghe ngắn, 3 câu ngữ pháp, 2 câu điền vào văn bản và 3 câu đọc hiểu.</p>
  ${order.map(k=>`<h3>${paths[k].title} · ${paths[k].range}</h3>
  <div class="test-shelf">${stages.slice(paths[k].start,paths[k].end).map(s=>{
    const recent=data.history.find(x=>x.mode===s.id);
    return `<a class="panel test-item" href="#exams/set/${s.id}"><span>${icon('clock')} 15 phút · 12 câu</span><b>${esc(s.title)}</b><small>${recent?'Gần nhất · '+Number(recent.score)+'/12':esc(s.focus)}</small></a>`;
  }).join('')}</div>`).join('')}</section>`;
}
export function setPage(set,data) {
  const {id,title}=set;
  const placement=id==='placement';
  const last=data.history.find(x=>x.mode===id);
  return `<div class="exam-intro"><div>${link('exams','Phòng luyện đề','subtle-link')}<h1>${esc(title)}</h1>
  <p>${placement?'10 câu · 12 phút · Gợi ý điểm bắt đầu':'12 câu · 15 phút · Bài kiểm tra cuối chặng'}</p></div></div>
  <section class="panel exam-brief"><h2 class="small-title">${icon('volume')} Nghe và đọc</h2>
  <p class="helper">${placement?'Nghe 4 đoạn ngắn và làm 6 câu đọc. Kết quả dùng để chọn lộ trình, không quy đổi thành điểm TOEIC.':'Nghe các câu theo ngữ cảnh, sau đó hoàn thành câu và đọc văn bản. Mục tiêu của chặng là 8/12 câu đúng.'} Bạn có thể nghe lại và đánh dấu câu khó. Đồng hồ chạy cả khi chuyển tab.</p>
  <div class="actions">${data.active?link('exams/run','Tiếp tục bài đang làm','btn primary'):`<button data-ex="set" data-val="${id}" class="btn primary">${icon('play')}Bắt đầu làm bài</button>`}
  ${last?link('exams/result/'+encodeURIComponent(last.id),'Kết quả gần nhất'):''}
  ${link(placement?'plan':'plan/'+id,placement?'Các lộ trình':'Ôn kiến thức chặng')}</div></section>`;
}
export function nextStep(attempt,summary) {
  const listening=summary.byPart[4].correct;
  const reading=summary.correct-listening;
  const placement=attempt.mode==='placement';
  const key=recommendation(listening,reading);
  const note=placement
    ? 'Gợi ý '+paths[key].range+'. Gợi ý dựa vào tỷ lệ đúng thấp hơn giữa hai kỹ năng, với các ngưỡng 25%, 50%, 75% và 100%. Đây là bài chọn lộ trình, không quy đổi điểm thi.'
    : summary.correct>=8?'Bạn đã đạt mốc kiểm tra của chặng.':'Ôn lại các câu sai và thử lại để đạt 8/12 câu.';
  return `<section class="panel section"><h2 class="small-title">Nghe ${listening}/4 · Đọc ${reading}/${placement?6:8}</h2>
    <p class="helper">${esc(note)}</p><div class="actions">${placement?`<button class="btn primary" data-path="${key}">Chọn lộ trình ${paths[key].range}</button>`:link('plan/'+attempt.mode,'Về chặng học','btn primary')}
    ${link('exams/set/'+attempt.mode,'Làm lại')}</div></section>`;
}
