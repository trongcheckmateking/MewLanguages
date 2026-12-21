import { dueStory } from '../stories/story-model.mjs';
import { sessionInfo } from '../../sentence-model.mjs';
import { packs } from '../../packs.mjs';
import { courses, levelOf, paths, wordAtStep } from '../../course.mjs';
import { forLevel, targetFor } from '../../targets.mjs';
import { wordLevel } from '../../hsk-model.mjs';
export const tracks = { toeic: 'TOEIC', aptis: 'Aptis', hsk: 'HSK', jlpt: 'JLPT', chess: 'Cờ vua' };
export const focusNames = {
  auto: 'Tự điều chỉnh',
  speaking: 'Nói',
  writing: 'Viết',
  vocab: 'Từ vựng',
  review: 'Ôn lỗi',
  play: 'Thực chiến',
};
export const options = (t) =>
  t === 'chess' ? ['auto', 'review', 'play'] : ['auto', 'speaking', 'writing', 'vocab', 'review'];
const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const validMemory = (d) =>
  obj(d) &&
  Object.entries(d).every(
    ([t, m]) =>
      Object.hasOwn(tracks, t) &&
      obj(m) &&
      Object.keys(m).every((k) => ['focus', 'note', 'days'].includes(k)) &&
      options(t).includes(m.focus) &&
      typeof m.note === 'string' &&
      m.note.length <= 180 &&
      obj(m.days) &&
      Object.keys(m.days).length <= 31 &&
      Object.entries(m.days).every(
        ([k, v]) =>
          /^\d{4}-\d\d-\d\d$/.test(k) &&
          Array.isArray(v) &&
          v.length <= 12 &&
          new Set(v).size === v.length &&
          v.every((item) => typeof item === 'string' && /^[a-z0-9/-]{1,48}$/.test(item)),
      ),
  );
export const emptyMemory = () => ({ focus: 'auto', note: '', days: {} });
export function markDay(memory, day, url) {
  const days = { ...memory.days };
  const items = days[day] || [];
  days[day] = items.includes(url) ? items.filter((v) => v !== url) : [url, ...items].slice(0, 12);
  if (!days[day].length) delete days[day];
  return {
    ...memory,
    days: Object.fromEntries(
      Object.entries(days)
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 31),
    ),
  };
}
export function summaryFor(t, level, d) {
  let attempted = 0,
    missed = 0,
    lastError = null;
  const sets = Object.entries(packs).filter(([, p]) => p.track === t && p.level === level);
  for (const [id] of sets) {
    const run = d.journey?.runs?.[id];
    if (!Array.isArray(run?.votes) || !Array.isArray(run.order)) continue;
    run.votes.forEach((v, i) => {
      const idx = run.order[i],
        q = packs[id].questions[idx];
      if (!q) return;
      attempted++;
      if (v !== q.right) {
        missed++;
        lastError = { id, idx };
      }
    });
  }
  return { attempted, missed, lastError };
}
export function dailyPlan(t, p, d, day, now = Date.now()) {
  const chess = t === 'chess',
    level = chess ? 'basic' : levelOf(p, t);
  const goal = d.goals?.[t];
  const current = d.mentor?.[t] || { ...emptyMemory(), focus: goal?.focus || 'auto' };
  const band = chess ? goal?.start || d.placement?.level || 'ch0' : level;
  const label = chess
    ? { ch0: 'Căn bản', ch1: 'Chiến thuật', ch2: 'Tàn cuộc' }[band]
    : courses[t].levels.find((x) => x.id === level)?.name;
  const { attempted, missed, lastError } = summaryFor(t, level, d);
  const id =
    lastError?.id ||
    Object.keys(packs).find((k) => packs[k].track === t && packs[k].level === level);
  const units = chess ? [] : forLevel(t, level);
  const score = (u) => quizScore(u, d.languages?.[u.id]);
  const weak = units
    .filter((u) => score(u) != null && score(u) < 5)
    .sort((a, b) => score(a) - score(b))[0];
  const unit = weak || units.find((u) => !d.languages?.[u.id]?.done) || units[0];
  const minutes = goal?.minutes || p.minutes,
    focus = current.focus;
  const dayIndex = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  const part = t === 'toeic' ? paths[level] : null;
  const index = part ? part.start + (dayIndex % (part.end - part.start)) : 0;
  const seq = Object.entries(d.study?.lessons || {}).filter(([name, result]) => {
    const [skill, num] = name.split('-');
    return (
      part &&
      ['reading', 'listening'].includes(skill) &&
      +num >= part.start &&
      +num < part.end &&
      result?.correct === false
    );
  });
  const examErrors = Object.keys(d.exams?.mistakes || {}).length;
  const due =
    t === 'hsk'
      ? Object.entries(d.hsk?.cards || {}).filter(
          ([k, v]) => wordLevel(+k) === level && v[1] * 1000 <= now,
        ).length
      : t === 'toeic'
        ? Object.values(d.study?.reviews || {}).filter((v) => v?.due <= day).length
        : 0;
  const low = recentFeedback(part, units, d.feedback)
    .filter((f) => f.score < 70)
    .sort((a, b) => a.score - b.score)[0];
  const auto = ['auto', 'review'].includes(focus);
  const skill = auto ? low?.skill || ['vocab', 'speaking', 'writing'][dayIndex % 3] : focus;
  const practiceUnit = (auto && low?.unit) || unit;
  const push = (title, url, detail) => ({ title, url, detail });
  const remedial = missed
    ? 'Bạn còn ' + missed + ' câu sai trong ' + attempted + ' câu đã trả lời ở lượt gần nhất.'
    : weak
      ? 'Bài “' + weak.title + '” đạt ' + score(weak) + '/7. Mốc ôn tiếp là 5/7.'
      : seq.length
        ? 'Bạn còn ' + seq.length + ' bài nghe hoặc đọc làm sai ở chặng này.'
        : t === 'toeic' && examErrors
          ? 'Sổ lỗi có ' + examErrors + ' câu cần xem lại.'
          : due
            ? 'Có ' + due + ' từ đến lịch ôn.'
            : attempted
              ? 'Bạn đã trả lời đúng ' +
                attempted +
                ' câu trong lượt hiện tại. Hãy thử áp dụng vào tình huống mới.'
              : 'Bắt đầu bằng một bài ngắn để Mew biết bạn cần ôn phần nào.';
  const tasks = [
    push(
      missed ? 'Chữa lỗi · ' + packs[id].title : packs[id].title,
      'sprint/' + id,
      missed
        ? 'Mở lời giải. Khi kết thúc lượt, chọn ôn câu sai.'
        : chess
          ? 'Quan sát đường đi, tìm quân chắn rồi mới bắt quân.'
          : 'Nghe từng câu và chọn nghĩa trước khi xem giải thích.',
    ),
  ];
  let advice = '';
  if (chess) {
    tasks.push(
      push(
        'Bắt quân trong một nước',
        'sprint/capture',
        'Kiểm tra đường đi của từng quân và các ô bị chặn.',
      ),
      push(
        d.chess?.moves?.length ? 'Tiếp tục ván cờ' : 'Chơi một ván tập',
        'board',
        'Chọn một nước đi rồi thử đoán nước đáp trả trước khi xem gợi ý.',
      ),
    );
    if (id === 'capture')
      tasks[1] = push(
        'Ôn đường đi của sáu quân',
        'sprint/pieces',
        'Tập phân biệt đường chéo, đường thẳng và nước nhảy của mã.',
      );
    advice =
      'Trước mỗi nước, tự hỏi vua mình có đang bị chiếu không, quân nào đang bị đe dọa và đối thủ sẽ đáp thế nào.';
  } else if (part) {
    const firstWord = wordAtStep(part.start * 50 + (dayIndex % ((part.end - part.start) * 50)));
    const middle = seq.length
      ? push(
          'Sửa câu đã làm sai',
          'lesson/' + seq[0][0].replace('-', '/'),
          'Đọc lời giải rồi thử lại mà không nhìn đáp án.',
        )
      : examErrors
        ? push('Chữa đề TOEIC', 'exams/mistakes', 'Tìm cụm từ khiến bạn chọn nhầm.')
        : due
          ? push('Ôn từ đến hạn', 'vocab-due', 'Tự đặt lại một câu trước khi xem nghĩa.')
          : push(
              'Nghe và chép lại',
              'dictation/listening/' + index,
              'Chép một lượt rồi so từng từ với lời mẫu.',
            );
    tasks.push(middle);
    advice =
      skill === 'speaking'
        ? 'Nói một câu nêu ý chính, thêm lý do và thu lại lần hai với tốc độ tự nhiên.'
        : skill === 'writing'
          ? 'Viết một câu chính rõ chủ ngữ, thêm lý do rồi rà lại động từ.'
          : 'Dùng từ mới trong một tình huống đi làm rồi thay thời gian hoặc địa điểm.';
    tasks.push(
      push(
        'Áp dụng · ' + focusNames[skill],
        skill === 'vocab'
          ? 'word/' + firstWord
          : 'lesson/' + skill + '/' + (auto && low ? low.index : index),
        advice,
      ),
    );
  } else {
    const target = targetFor(practiceUnit.id, skill, 0);
    advice = target.goal;
    tasks.push(
      weak
        ? push(
            'Kiểm tra lại · ' + unit.title,
            'quiz/' + unit.id,
            'Cố gắng đạt ít nhất 5 câu đúng trên 7.',
          )
        : due
          ? push('Ôn từ đến hạn', 'hsk/review/' + level, 'Tự đọc trước khi mở phiên âm.')
          : push(unit.title, 'unit/' + unit.id, 'Đọc đoạn mẫu, học 5 từ và tự đặt câu.'),
      push(
        'Áp dụng · ' + focusNames[skill],
        'coach/' + practiceUnit.id + '/' + skill + (skill === 'vocab' ? '/0' : ''),
        advice,
      ),
    );
  }
  const [sprint, review, practice] = tasks;
  const sentenceInfo = chess ? null : sessionInfo(level, d.sentences?.[level], day);
  // Rank evidence for the selected band. Never turn a tick or a visit into a score.
  const curriculum = d.curriculum?.[band],
    wrong = curriculum?.wrong?.length || 0;
  const results = curriculum?.attempts > 0;
  const url = 'curriculum/' + t + '/' + band;
  const week = goal?.reports?.find((r) => r.kind === 'weekly' && r.stage === band);
  const missedKeys = new Set();
  let practiceErrors = false;
  if (t === 'aptis') {
    for (const [key, done] of Object.entries(d.aptis || {})) {
      const match = /^(result|recall)-([a-z0-9]+-\d+)$/.exec(key);
      if (!match || done !== false) continue;
      missedKeys.add(match[2]);
      if (match[1] === 'result') practiceErrors = true;
    }
  }
  const mistakes = missedKeys.size;
  const interrupted = t === 'toeic' && d.exams?.active?.deadline > now;
  const explicit = !auto;
  const queue = [];
  const offer = (task, reason) => {
    if (task && !queue.some((x) => x.url === task.url))
      queue.push({ ...task, reason: reason || task.detail });
  };
  if (interrupted)
    offer(
      push(
        'Tiếp tục đề đang làm',
        'exams/run',
        'Đồng hồ vẫn chạy. Trở lại bài thi trước khi hết giờ.',
      ),
    );
  if (explicit)
    offer(practice, 'Bạn chọn ưu tiên ' + focusNames[focus].toLowerCase() + '. ' + practice.detail);
  if (curriculum?.run)
    offer(push('Học tiếp · ' + label, url, 'Bạn còn một lượt đang làm. Tiếp tục từ câu đã lưu.'));
  else if (wrong)
    offer(
      push(
        'Sửa ' + wrong + ' câu · ' + label,
        url,
        'Ôn lại từng câu sai rồi giải thích vì sao bạn đổi đáp án.',
      ),
      'Bạn còn ' + wrong + ' câu sai trong bài 6 câu ở mốc ' + label + '.',
    );
  else if (results && curriculum.best < 5)
    offer(
      push('Thử lại · ' + label, url, 'Làm lại một lượt đủ 6 câu. Hãy nhắm tới 5 câu đúng.'),
      'Kết quả tốt nhất của bạn ở mốc ' + label + ' là ' + curriculum.best + '/6. Hãy thử đạt 5/6.',
    );
  if (missed) offer(sprint, remedial);
  if (sentenceInfo?.due.length)
    offer(
      push(
        'Ôn câu đã ghép',
        'sentences/' + level + '/' + sentenceInfo.next,
        'Còn ' + sentenceInfo.due.length + ' câu cần ôn. Thử ghép lại mà không dùng gợi ý.',
      ),
    );
  if (weak || seq.length || due || (t === 'toeic' && examErrors))
    offer(review, missed ? undefined : remedial);
  if (mistakes)
    offer(
      push(
        'Ôn lại key Aptis',
        practiceErrors ? 'keys/wrong' : 'keys/round',
        practiceErrors
          ? 'Làm lại câu sai trong bài luyện, sau đó ôn thẻ còn nhầm.'
          : 'Nhớ lại từ khóa trước khi mở mẹo. Ưu tiên các thẻ bạn từng nhầm.',
      ),
      'Kho Aptis còn ' + mistakes + ' key bạn đã chọn sai.',
    );
  if (low && !explicit)
    offer(
      practice,
      'Bài ' +
        focusNames[low.skill].toLowerCase() +
        ' gần nhất đạt ' +
        low.score +
        '/100. Hãy sửa một điểm và thử lại.',
    );
  if (!chess && dueStory(d.journey?.stories?.[band], day))
    offer(
      push(
        'Kể lại chuyện · ' + label,
        'stories/' + t + '/' + band,
        'Đến lịch ôn truyện. Hãy thử kể lại ý chính bằng lời của bạn.',
      ),
    );
  const mastered = results && curriculum.best >= 5 && !wrong && !curriculum.run;
  if (mastered && d.milestone) {
    const { next, target } = d.milestone;
    if (!week || Date.parse(day) - Date.parse(week.day) >= 7 * 86400000) {
      offer(
        push(
          'Kiểm tra tuần · ' + label,
          'checkup/' + t + '/weekly',
          'Bạn đã đạt ' +
            curriculum.best +
            '/6. Hãy kiểm tra lại trước khi ' +
            (next ? 'thử mốc ' + next : 'đánh giá tiến độ tới ' + target) +
            '.',
        ),
      );
    } else if (week.score / week.count >= 0.8 && next) {
      offer(
        push(
          'Thử mốc ' + next,
          'goals/' + t,
          'Bạn đã đạt ' +
            curriculum.best +
            '/6 và ' +
            week.score +
            '/' +
            week.count +
            ' câu tuần này. Chọn thử mốc ' +
            next +
            ' trong lịch học để tiến tới ' +
            target +
            '.',
        ),
      );
    }
  }
  const signal = week || (!mastered && d.placement?.atBand);
  const weakArea = signal?.weak;
  const reason = weakArea
    ? (week ? 'Bài kiểm tra tuần' : 'Phần xếp lớp ở mốc này') +
      ' đạt ' +
      signal.score +
      '/' +
      signal.count +
      ' câu đúng. '
    : '';
  const method = weakArea || goal?.method;
  if (chess && band === 'ch2')
    offer(
      push(
        'Luyện thế tàn cuộc',
        'endgame/chess',
        reason + 'Xác định ô thoát của vua đối thủ trước mỗi nước chiếu.',
      ),
    );
  else if (chess && (band === 'ch1' || weakArea === 'chess'))
    offer(
      push(
        'Luyện chiến thuật · ' + label,
        url,
        reason + 'Tìm nước chiếu, nước bắt quân và đòn đe dọa.',
      ),
    );
  else if (!chess && method === 'listen')
    offer(
      push(
        'Nghe và ghép câu',
        'sentences/' + level + '/' + sentenceInfo.next,
        reason + 'Nghe một lượt không nhìn chữ. Nghe lại để kiểm tra rồi đọc theo.',
      ),
    );
  else if (!chess && method === 'apply')
    offer(
      push(
        'Tập đối thoại',
        'talk/' + t + '/' + level,
        'Bạn muốn học bằng thực hành. Hãy trả lời một lượt rồi đổi một chi tiết.',
      ),
    );
  else if (!chess && (method === 'vocab' || method === 'read')) {
    const vocab = part
      ? 'word/' + wordAtStep(part.start * 50 + (dayIndex % ((part.end - part.start) * 50)))
      : 'coach/' + unit.id + '/vocab/0';
    offer(
      push(
        'Học từ qua ví dụ',
        vocab,
        reason + 'Đọc câu mẫu, che nghĩa và đổi một chi tiết trong câu.',
      ),
    );
  } else if (!chess && method === 'context')
    offer(
      push(
        'Chọn theo ngữ cảnh · ' + label,
        url,
        reason + 'Tìm chi tiết quyết định đáp án, rồi thử giải thích bằng lời của bạn.',
      ),
    );
  if (t === 'aptis' && !queue.length)
    offer(
      push(
        'Học 8 dạng key Aptis',
        'keys/round',
        'Mỗi dạng một câu. Tìm dấu hiệu trong câu trước khi mở mẹo ghi nhớ.',
      ),
    );
  if (!queue.length) offer(sprint, remedial);
  if (!mastered)
    offer(
      push(
        'Chinh phục · ' + label,
        url,
        'Làm 6 câu và kiểm tra lời giải. Đạt 5/6 để sẵn sàng cho mốc mới.',
      ),
    );
  else if (!chess)
    offer(
      push(
        'Thực hành · ' + label,
        'talk/' + t + '/' + level,
        'Bạn đã đạt ' + curriculum.best + '/6. Hãy dùng lại một cấu trúc trong hội thoại.',
      ),
    );
  offer(practice);
  tasks.forEach((v) => offer(v));
  const done = current.days[day] || [];
  const schedule = queue.slice(0, 3).map((task, i) => ({
    ...task,
    minutes: { 15: [5, 5, 5], 30: [15, 10, 5], 45: [20, 15, 10] }[minutes][i],
    checked: done.includes(task.url),
  }));
  const next = schedule.find((v) => !v.checked);
  return {
    t,
    label,
    level,
    band,
    current,
    attempted,
    missed,
    lastError,
    remedial:
      next?.reason || 'Đã hoàn thành lịch hôm nay. Hãy tự giải thích lại một câu trước khi nghỉ.',
    advice,
    id,
    minutes,
    day,
    sentenceInfo,
    tasks: schedule,
    next,
    practice,
    week,
    mistakes,
    weakUnit: weak?.id,
  };
}

export function quizScore(unit, row) {
  if (Array.isArray(row?.last) && row.last.length === unit.questions.length) {
    return row.last.reduce((n, v, i) => n + Number(v === unit.questions[i].answer), 0);
  }
  return row?.best;
}
// The latest result for a skill supersedes older grades within that band.
function recentFeedback(part, units, feedback = {}) {
  const entries = [];
  for (const skill of ['speaking', 'writing']) {
    const attempts = part
      ? Array.from({ length: part.end - part.start }, (_, n) => {
          const index = part.start + n;
          const { score, at } = feedback?.[skill + '-' + index] || {};
          return { skill, index, score, at };
        })
      : units.map((unit) => {
          const { score, at } = feedback?.['coach:' + unit.id + '.' + skill] || {};
          return { skill, unit, score, at };
        });
    const latest = attempts
      .filter((v) => Number.isFinite(v.score))
      .sort((a, b) => (b.at || 0) - (a.at || 0))[0];
    if (latest) entries.push(latest);
  }
  return entries;
}
