import { questionContext } from '../daily/guide.js';
import { stories } from '../stories/story-content.mjs';
import { lessons as beginner } from '../../intro-words.mjs';
import { byId } from '../../modules.mjs';
import { chapters } from '../../phrases.mjs';
import { packs } from '../../packs.mjs';
import { keyLesson } from '../../aptis-start.js';
import { tracks } from './mentor-model.mjs';
import { check, basic, card, wordCard } from './chat-model.mjs';

// Only built-in course fields. Never read drafts, transcripts, account details or local files.
export function lessonContext(route, track, words, lessons, main) {
  const [page, id, k, n] = route;
  const title = tracks[track],
    base = basic(track, title);
  if (page === 'today') return questionContext(main.querySelector('[data-daily-question]')) || base;
  if (page === 'keys' || page === 'studio') {
    const memory = main.querySelector('#aptis-card[data-kind]')?.dataset;
    const data = memory
      ? { studyGroup: memory.kind, studyIndex: memory.index }
      : main.querySelector('#ak-quiz .ak-paper')?.closest('#ak-quiz').dataset;
    return keyLesson(route, data) || base;
  }
  if (page === 'stories') {
    const s = stories[main.querySelector('[data-story-level]')?.dataset.storyLevel];
    if (s)
      return card(
        s.title,
        s.goal + ' · ' + s.hint,
        s.example,
        check(s.setup, s.choices[0], s.choices[1], s.reasons[0]),
      );
  }
  if (page === 'home') return basic(track, 'Trang chủ · ' + title);
  if (page === 'word' || page === 'review') {
    const i = Number(id),
      w = words[i];
    if (w)
      return wordCard(
        w.word,
        w.vi,
        w.pos,
        w.example + '\n' + w.translation,
        words[(i + 1) % words.length].vi,
      );
  }
  if (page === 'hsk') {
    const h = main.querySelector('.hz-card')?.dataset;
    if (h?.tutorWord) {
      const example = Array.from(
        main.querySelectorAll('.hz-card .hz-example .hz-sample p'),
        (el) => el.textContent,
      ).join('\n');
      return wordCard(
        h.tutorWord,
        h.tutorGloss,
        h.tutorReading,
        example ||
          'Đọc chậm “' + h.tutorWord + '” (' + h.tutorReading + '), rồi che pinyin và thử đọc lại.',
        h.tutorGloss === 'học sinh' ? 'đi bộ' : 'học sinh',
      );
    }
  }
  if (page === 'lesson') {
    const l = lessons[id]?.[k];
    if (l?.title) {
      const quiz = l.choices
        ? check(
            l.prompt,
            l.choices[l.answer],
            l.choices[(l.answer + 1) % l.choices.length],
            l.explanation,
          )
        : base.quiz;
      return card(
        l.title,
        l.type +
          ' · ' +
          l.prompt +
          '\n' +
          (id === 'listening'
            ? 'Nghe kỹ phần đính chính và những từ chỉ thời gian, địa điểm.'
            : 'Gạch chân từ khóa, xác định chủ ngữ và ý chính trước.'),
        l.model || l.stimulus || base.example,
        quiz,
        l.explanation,
      );
    }
  }
  if (page === 'start') {
    const face = main.querySelector('.found-face');
    if (face) {
      const symbol = face.querySelector('.found-big').textContent;
      const reading = face.querySelector('strong').textContent;
      const word = main.querySelector('.found-example b').textContent;
      const meaning = main.querySelector('.found-example span').textContent;
      return card(
        symbol + ' · ' + reading,
        main.querySelector('.found-tip').textContent,
        word + ' · ' + meaning,
        check(
          '“' + word + '” có nghĩa gì?',
          meaning,
          meaning === 'mèo' ? 'nhà ga' : 'mèo',
          word + ' · ' + meaning,
        ),
      );
    }

    const list = beginner[id],
      i = Number(n || 0),
      w = list?.[i];
    if (w && k && k !== 'sound') {
      const c = wordCard(
        w.word,
        w.meaning,
        w.reading,
        w.sentence + '\n' + w.translation,
        list[(i + 1) % list.length].meaning,
      );
      c.guide += '\n' + w.note;
      return c;
    }
  }
  if (page === 'sentences') {
    const item = chapters[id]?.items[main.querySelector('[data-tutor-idx]')?.dataset.tutorIdx];
    if (item) {
      const last = item.parts.at(-1),
        first = item.parts.find((a) => a !== last);
      return card(
        item.word,
        item.why,
        item.text + '\n' + item.vi,
        first ? check('“' + item.vi + '” bắt đầu bằng cụm nào?', first, last, item.why) : base.quiz,
      );
    }
  }
  if (page === 'chess') {
    const block = main.querySelector('.cb-prompt');
    if (block) {
      const task = block.querySelector('h3')?.textContent;
      const name = block.parentElement.querySelector('h1')?.textContent;
      const guide = block.dataset.coachRule;
      const quiz = chessQuestions[id] || base.quiz;
      return {
        ...card(name, guide, block.dataset.coachExample, quiz, task + ' · ' + guide),
        context: task + ' · ' + block.dataset.coachBoard,
      };
    }
  }
  const unit = ['unit', 'quiz', 'drill', 'coach'].includes(page) && byId.get(id);
  if (unit) {
    const [a, b] = unit.words;
    return card(
      unit.title,
      unit.focus + '\n' + unit.task,
      unit.source + '\n' + unit.meaning,
      a && b ? check('“' + a[0] + '” có nghĩa gì?', a[1], b[1], unit.source) : base.quiz,
    );
  }
  if (page === 'sprint' && Object.hasOwn(packs, id)) {
    const pack = packs[id];
    const q = pack.questions[main.querySelector('[data-sprint-item]')?.dataset.sprintItem];
    if (q) {
      const answer = q.piece ? q.right : q.answers[q.right];
      const other = (q.piece ? q.targets : q.answers).find((a) => a !== answer);
      return card(
        pack.title + ' · ' + q.text,
        q.ask + ' · ' + base.guide,
        base.example,
        check(
          q.piece
            ? q.text + ' ở ' + q.from + ' bắt quân ở ô nào khi ' + q.block + ' bị chặn?'
            : q.text + ' · ' + q.ask,
          answer,
          other,
          q.why,
        ),
        q.why,
      );
    }
    return card(pack.title, pack.title + ' · ' + base.guide, base.example, base.quiz);
  }
  const head = main.querySelector(
    '.tale-head h1,.mew-heading h1,.page-head h1,.lesson-title,.found-head h1,.ak-heading h1',
  );
  if (head?.textContent) base.title = head.textContent.trim().slice(0, 100);
  return base;
}

const chessQuestions = {
  squares: check('Bàn cờ tiêu chuẩn có bao nhiêu ô?', '64', '81', '8 hàng nhân với 8 cột.'),
  formation: check(
    'Hậu trắng bắt đầu ở ô nào?',
    'd1',
    'e1',
    'Hậu trắng đứng trên ô trắng d1, cạnh Vua ở e1.',
  ),
  rook: check('Xe ở a1 có thể đi đến đâu trên bàn trống?', 'a8', 'b2', 'Xe đi ngang hoặc dọc.'),
  bishop: check(
    'Tượng xuất phát từ ô trắng có thể đến ô đen không?',
    'Không',
    'Có',
    'Mỗi bước chéo giữ nguyên màu ô.',
  ),
  queen: check(
    'Hậu có thể di chuyển như hai quân nào?',
    'Xe và Tượng',
    'Xe và Mã',
    'Hậu đi ngang, dọc hoặc chéo.',
  ),
  pawn: check('Tốt trắng ở e4 bắt quân ở ô nào?', 'd5', 'e5', 'Tốt thường bắt chéo về phía trước.'),
  castle: check(
    'Có thể nhập thành khi Vua đang bị chiếu không?',
    'Không',
    'Có',
    'Phải thoát chiếu trước và Vua không được đi qua ô bị tấn công.',
  ),
  fork: check(
    'Một quân tấn công đồng thời hai mục tiêu gọi là gì?',
    'Đòn đôi',
    'Ghim',
    'Một nước tạo hai mối đe dọa.',
  ),
  stalemate: check(
    'Không bị chiếu và không còn nước đi hợp lệ. Kết quả là gì?',
    'Hòa',
    'Thua',
    'Đây là thế hòa bí.',
  ),
  promote: check(
    'Tốt đến hàng cuối có thể phong thành Mã không?',
    'Có',
    'Không',
    'Có thể chọn Hậu, Xe, Tượng hoặc Mã.',
  ),
};
