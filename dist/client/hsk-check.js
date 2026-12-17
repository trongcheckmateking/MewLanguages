import { esc, icon } from './ui.js';
import { levelName, levels, sceneCode } from './hsk-model.mjs';
import { modules, answered, createQuestions, newPaper, result } from './hsk-lab-model.mjs';
import { stopVoice } from './media.js';

const names = ['cards', 'book', 'headphone', 'grid'];
const hints = [
  'Chọn nghĩa của từ được tô màu trong câu.',
  'Chọn từ phù hợp để điền vào chỗ trống.',
  'Nghe rồi chọn đúng câu vừa nghe.',
  'Chạm các cụm từ theo thứ tự để ghép câu theo mẫu.',
];
const nextSteps = [
  ['Ôn từ trong thẻ nhớ', 'vocab', 'Đọc kỹ nghĩa của từ trong câu ví dụ trước khi lật thẻ.'],
  ['Luyện đọc theo ngữ cảnh', 'vocab', 'Che từ đang học và thử điền lại từ đó trong câu mẫu.'],
  ['Luyện nghe chép', 'listen', 'Nghe chậm, viết lại từng cụm rồi so sánh với câu gốc.'],
  ['Ôn mẫu câu', 'grammar', 'Đọc cấu trúc trước khi ghép lại từng cụm từ.'],
];
const label = (t) =>
  new Date(t * 1000).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
const phrase = (q, answer) => [...answer].map((n) => q.options[+n]).join('');
const heading = (title, sub) =>
  `<div class="hz-heading"><h2>${title}</h2><small>${sub}</small></div>`;
export async function quickCheck(c) {
  const {
    l,
    show,
    q,
    el,
    active,
    signal,
    lab,
    patch,
    wordFile,
    corpus,
    getFile,
    scene,
    talk,
    recordDay,
    button,
    link,
  } = c;
  const pending = () => lab().pending?.[l],
    past = () => lab().history?.[l] || [];
  let bank,
    paper,
    questions,
    current,
    answers,
    solo = false,
    loading = false,
    round = 0,
    view = 'menu';
  function menu() {
    stopVoice();
    view = 'menu';
    const history = past(),
      saved = pending(),
      best = Math.max(0, ...history.map((p) => p.score));
    show(`<section class="panel test-intro">
  <div class="test-welcome"><div><small>${levelName(l)} · Bài tự luyện</small>
  <h2>${saved ? 'Tiếp tục bài đang làm' : 'Bạn nhớ được bao nhiêu?'}</h2>
  <p>${saved ? 'Đang ở câu ' + (saved.position + 1) + '/12. Bạn có thể sửa câu trả lời trước khi nộp.' : 'Mỗi phần có 3 câu. Bạn có thể dừng giữa bài và quay lại sau.'}</p></div>
  ${button('begin', saved ? 'Làm tiếp' : 'Bắt đầu', 'play', 'primary')}</div>
  <div class="test-categories">${modules.map((m, i) => `<div>${icon(names[i])}<strong>${m}</strong><small>${hints[i]}</small></div>`).join('')}</div>
  <p class="test-info">Tính 1 điểm mỗi câu đúng. Kết quả giúp bạn chọn bài ôn và không quy đổi sang điểm thi HSK chính thức.</p>
  <div role="status"></div></section>
  ${heading('Lịch sử làm bài', history.length ? 'Cao nhất trong 5 lượt gần đây · ' + best + '/12' : '')}
  ${history.length ? history.map((item, i) => `<div class="panel test-past"><div><strong>${item.score} / 12 câu đúng</strong><small>${label(item.date)}</small></div>${button('past-' + i, 'Xem lại', 'book')}</div>`).join('') : '<p>Chưa có bài đã nộp ở cấp này.</p>'}`);
  }
  async function open(index) {
    if (loading) return;
    loading = true;
    const status = q('[role=status]');
    status.textContent = 'Đang chuẩn bị câu hỏi…';
    try {
      if (!bank) {
        const [words, scenes, all] = await Promise.all([
          wordFile(l),
          corpus(l),
          getFile('grammar'),
        ]);
        bank = { words, scenes, patterns: all.filter((p) => p.level === l) };
      }
      if (!active()) return;
      const review = index !== undefined;
      paper = review
        ? past()[index]
        : pending() || newPaper(crypto.getRandomValues(new Uint32Array(1))[0]);
      questions = createQuestions(bank, paper.seed);
      await Promise.all(
        questions.map(async (task) => {
          const { kind, i } = task;
          if (kind === 'order') {
            const item = bank.patterns[Math.floor(i / 2)],
              line = item.lines[i % 2];
            task.row = [line[0].join(''), line[1], line[2]];
            task.tip = item.note;
            task.pattern = item.pattern;
            task.url = '#hsk/pattern/' + l + '/' + i;
          } else if (kind === 'listen') {
            task.row = bank.scenes[i];
            task.url = '#hsk/sentence/' + l + '/' + i;
            task.audio = sceneCode((levels.indexOf(l) + 1) * 10000 + i + 1).id;
          } else {
            task.word = bank.words[i];
            task.row = await scene(task.word[5]);
            task.url = '#hsk/study/' + l + '/w' + i;
            if (typeof task.word[5] === 'number') task.audio = sceneCode(task.word[5]).id;
          }
        }),
      );
      if (!active()) return;
      current = paper.position || 0;
      solo = false;
      round = 0;
      answers = paper.answers.map((answer, i) =>
        [...answer].every((n) => +n < questions[i].options.length) ? answer : '',
      );
      if (review) summary();
      else {
        save();
        draw(true);
      }
    } catch {
      if (active()) status.textContent = 'Chưa tải đủ câu hỏi. Kiểm tra kết nối rồi thử lại.';
    } finally {
      loading = false;
    }
  }
  function save() {
    if (!solo)
      patch({
        pending: {
          ...lab().pending,
          [l]: { ...paper, position: current, answers: answers.slice() },
        },
      });
  }
  function prompt(task) {
    const { kind, row, word, audio } = task;
    if (kind === 'order')
      return `<p class="test-pattern">${esc(task.pattern)}</p><h2>${esc(row[2])}</h2>`;
    if (kind === 'listen')
      return `<div class="hz-actions">${talk(row[0], 'Nghe câu', audio)}${talk(row[0], 'Nghe chậm', audio, true)}</div>`;
    const text = esc(row[0])
      .split(esc(word[1]))
      .join(kind === 'gap' ? '<mark>____</mark>' : '<mark>' + esc(word[1]) + '</mark>');
    return `<div lang="zh-Hans" class="test-text">${text}</div><p>${esc(kind === 'gap' ? word[3] : word[2])}</p>`;
  }
  function order(task, a) {
    const chip = (s, picked) =>
      `<button type="button" lang="zh-Hans" data-chip="${s}" ${picked ? 'aria-label="Bỏ ' + esc(task.options[+s]) + '"' : a.includes(s) ? 'disabled' : ''}>${esc(task.options[+s])}</button>`;
    return `<div class="hz-tiles hz-slots">${a ? [...a].map((s) => chip(s, true)).join('') : 'Chạm từng cụm để xếp. Chạm lại để bỏ.'}</div>
  <div class="hz-tiles">${task.options.map((_, i) => chip(String(i), false)).join('')}</div>`;
  }
  function draw(move = false) {
    if (move) stopVoice();
    view = 'paper';
    const task = questions[current],
      a = answers[current],
      n = questions.length;
    const part = ['vocab', 'gap', 'listen', 'order'].indexOf(task.kind);
    const done = questions.map((t, i) => answered(t, answers[i]));
    const count = done.filter(Boolean).length;
    const ready = count === n;
    show(`<section class="panel test-paper">
   <div class="test-head"><div><small>${solo ? 'Luyện lại' : levelName(l)} · Câu ${current + 1} / ${n}</small><h2>${modules[part]}</h2></div>
   ${button('menu', solo ? 'Kết thúc ôn' : 'Tạm dừng')}</div>
   <p class="test-task">${hints[part]}</p>
   <div class="test-prompt">${prompt(task)}</div>
   ${task.kind === 'order' ? order(task, a) : `<div class="hz-answers ${task.kind === 'listen' ? 'test-lines' : ''}">${task.options.map((s, i) => `<button type="button" data-ans="${i}" aria-pressed="${a === String(i)}"><b>${'ABCD'[i]}</b><span ${task.kind !== 'vocab' ? 'lang="zh-Hans"' : ''}>${esc(s)}</span></button>`).join('')}</div>`}
   <div class="test-controls"><button type="button" class="btn" data-lab="prev" ${current ? '' : 'disabled'}>Câu trước</button>
   ${task.kind === 'order' && a ? button('undo', 'Xếp lại', 'repeat') : ''}
   ${current < n - 1 ? button('next', 'Câu tiếp', '', 'primary') : !ready ? (done.some((v, i) => !v && i !== current) ? button('missing', 'Câu chưa làm', '', 'primary') : '<button class="btn" type="button" disabled>Nộp bài</button>') : ''}
   ${ready ? button('submit', solo ? 'Chấm lại' : 'Nộp bài', 'check', 'primary') : ''}</div>
   <div class="test-tracker"><p role="status">Đã trả lời ${count}/${n}</p><div>${questions.map((_, i) => `<button type="button" data-index="${i}" ${i === current ? 'aria-current="step"' : ''} class="${done[i] ? 'done' : ''}" aria-label="Câu ${i + 1}${done[i] ? ', đã trả lời' : ''}">${i + 1}</button>`).join('')}</div></div>
   </section>`);
    if (move) el.scrollIntoView({ block: 'start' });
  }
  function submit() {
    if (!questions.every((t, i) => answered(t, answers[i]))) return;
    if (!solo) {
      const waiting = { ...lab().pending };
      delete waiting[l];
      const attempt = {
        seed: paper.seed,
        version: 1,
        answers: answers.slice(),
        date: Math.floor(Date.now() / 1000),
        score: result(questions, answers).score,
      };
      patch({
        pending: waiting,
        history: { ...lab().history, [l]: [attempt, ...past()].slice(0, 5) },
      });
      recordDay('hsk:check:' + l);
    }
    summary();
  }
  function summary() {
    stopVoice();
    view = 'result';
    const { groups, missed, score } = result(questions, answers);
    const weak = groups
      .map((g, i) => ({ ...g, i }))
      .filter((g) => g.total > g.score)
      .sort((a, b) => a.score / a.total - b.score / b.total)[0];
    const advise = weak ? nextSteps[weak.i] : null;
    const review = [...missed, ...questions.map((_, i) => i).filter((i) => !missed.includes(i))];
    show(`<section class="panel test-summary">
   <div class="test-welcome"><div><small>${levelName(l)} · ${solo ? 'Ôn lại lần ' + round : 'Kết quả của bạn'}</small>
    <h2>${score} / ${questions.length} câu đúng</h2><p>${weak ? 'Nên ôn ' + modules[weak.i].toLowerCase() + ' trước. ' + advise[2] : 'Tốt lắm! Bạn đã làm đúng cả lượt này.'}</p></div>
    <div class="test-ring" style="--pct:${(score * 100) / questions.length}%"><strong>${Math.round((score * 100) / questions.length)}%</strong></div></div>
   <div class="test-categories">${groups.map((g, i) => (g.total ? `<div>${icon(names[i])}<strong>${modules[i]}</strong><small>${g.score}/${g.total} câu đúng</small></div>` : '')).join('')}</div>
   <div class="hz-actions">${weak ? button('retry', 'Làm lại ' + missed.length + ' câu sai', 'repeat', 'primary') + link('#hsk/' + advise[1] + '/' + l, advise[0]) : ''}
    ${button('menu', 'Về danh sách', 'list')}</div>
   ${solo ? '<p class="test-info">Điểm lượt ôn được tính riêng. Lịch sử giữ nguyên điểm bài đầu tiên.</p>' : ''}
  </section>
  ${heading('Chữa bài', missed.length ? 'Câu sai xếp trước' : 'Tất cả câu')}
  ${review
    .map((i) => {
      const t = questions[i],
        ok = answers[i] === t.key,
        [zh, py, tr] = t.row;
      const intro = t.word
        ? `<strong>${esc(t.word[1])} · ${esc(t.word[2])} · ${esc(t.word[3])}</strong>`
        : '';
      return `<details class="panel test-review" ${i === missed[0] ? 'open' : ''}>
    <summary>Câu ${i + 1} · <b class="${ok ? '' : 'miss'}">${ok ? 'Đúng' : 'Chưa đúng'}</b> · ${esc(phrase(t, t.key))}</summary>
    <div>${ok ? '' : `<p>Bạn chọn <s>${esc(phrase(t, answers[i]))}</s></p>`}${intro}
    <p lang="zh-Hans">${esc(zh)}</p><small>${esc(py)}</small><p>${esc(tr)}</p>${t.tip ? `<p>${esc(t.tip)}</p>` : ''}
    <div class="hz-actions">${talk(zh, 'Nghe câu', t.audio || '')}${link(t.url, t.word ? 'Ôn thẻ từ' : 'Mở bài luyện', 'book')}</div></div></details>`;
    })
    .join('')}`);
    el.scrollIntoView({ block: 'start' });
  }
  el.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || loading) return;
      const { lab: action, ans, chip, index } = b.dataset;
      if (action === 'menu') {
        menu();
        el.scrollIntoView({ block: 'start' });
        return;
      }
      if (view === 'menu') {
        if (action === 'begin') open();
        if (action?.startsWith('past-')) open(+action.slice(5));
        return;
      }
      if (view === 'result' && action === 'retry') {
        const { missed } = result(questions, answers);
        questions = missed.map((i) => questions[i]);
        answers = questions.map(() => '');
        current = 0;
        solo = true;
        round++;
        draw(true);
        return;
      }
      if (view !== 'paper') return;
      if (action === 'submit') {
        submit();
        return;
      }
      let move = false;
      if (ans !== undefined) answers[current] = ans;
      else if (chip !== undefined) {
        const a = answers[current];
        answers[current] = a.includes(chip) ? a.replace(chip, '') : a + chip;
      } else if (action === 'undo') answers[current] = '';
      else if (index !== undefined) {
        current = +index;
        move = true;
      } else if (action === 'next' || action === 'prev') {
        current += action === 'next' ? 1 : -1;
        move = true;
      } else if (action === 'missing') {
        current = questions.findIndex((t, i) => !answered(t, answers[i]));
        move = true;
      } else return;
      save();
      draw(move);
      if (!move) {
        const selector =
          ans !== undefined
            ? '[data-ans="' + ans + '"]'
            : chip !== undefined
              ? '[data-chip="' + chip + '"]:not(:disabled)'
              : '[data-chip]';
        q(selector)?.focus({ preventScroll: true });
      }
    },
    { signal },
  );
  menu();
}
