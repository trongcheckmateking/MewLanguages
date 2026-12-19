import { fold } from '../../ui.js';

// A quiz is chosen on the device. No timers trigger network requests.
export function check(q, correct, distractor, why) {
  const right = Array.from(q).reduce((sum, c) => sum + c.codePointAt(0), 0) % 2;
  return { q, answers: right ? [distractor, correct] : [correct, distractor], right, why };
}
export function card(title, guide, example, quiz, detail = '') {
  return { title, guide, example, quiz, detail };
}
const english = () =>
  check(
    '“She ___ every morning.” Điền từ nào?',
    'reads',
    'read',
    'She là ngôi thứ ba số ít nên read thêm s ở hiện tại đơn.',
  );
export function basic(track, title) {
  switch (track) {
    case 'chess':
      return card(
        title,
        'Trước mỗi nước đi, tìm quân đang bị tấn công. Sau đó thử nghĩ xem đối thủ sẽ đáp lại thế nào.',
        'Nếu Xe đang chiếu dọc cột, hãy thử dời Vua, chắn đường chiếu hoặc bắt quân chiếu.',
        check(
          'Quân nào có thể nhảy qua quân khác trong nước đi thông thường?',
          'Mã',
          'Tượng',
          'Mã đi hình chữ L và có thể vượt qua vật cản.',
        ),
      );
    case 'hsk':
      return card(
        title,
        'Đọc từng âm tiết kèm thanh điệu, rồi ghép hai tiếng và nói lại cả câu.',
        '我喜欢茶。 Wǒ xǐhuan chá. Mình thích trà.',
        check('Trong 我喜欢茶, từ nào là “trà”?', '茶', '我', '茶 (chá) là trà. 我 (wǒ) là tôi.'),
      );
    case 'jlpt':
      return card(
        title,
        'Tách câu theo cụm, tìm trợ từ rồi đọc động từ ở cuối.',
        '水を飲みます。みずをのみます。 Tôi uống nước.',
        check(
          'Trợ từ nào đánh dấu thứ được uống trong 水＿飲みます?',
          'を',
          'に',
          'を (đọc là o) đánh dấu tân ngữ trực tiếp của 飲みます.',
        ),
      );
    case 'aptis':
      return card(
        title,
        'Chọn một Part, thử trả lời trước, rồi mở key để tìm điểm mình còn vướng. Che key và làm lại sau một phút.',
        'I enjoy cycling because it helps me relax. Nêu ý chính rồi thêm một lý do cụ thể.',
        check(
          'Từ nào mở đầu phần giải thích lý do?',
          'because',
          'although',
          'Because đưa ra lý do. Although diễn tả sự tương phản.',
        ),
      );
    default:
      return card(
        title,
        'Tìm ai làm gì, rồi để ý các từ chỉ thời gian và địa điểm. Đọc to một lần và thay một chi tiết.',
        'The team meets on Friday. Nhóm họp vào thứ Sáu. Thử đổi Friday thành Monday.',
        english(),
      );
  }
}
export function wordCard(word, meaning, reading, example, other) {
  const phrase = [word, reading].filter(Boolean).join(' · ');
  const guide = phrase + ' — ' + meaning + '. Che nghĩa và thử đọc lại từ này trong một câu.';
  return card(
    word,
    guide,
    example || guide,
    check(
      '“' + word + '” có nghĩa gì?',
      meaning,
      other && other !== meaning ? other : meaning === 'nhà ga' ? 'cây bút' : 'nhà ga',
      phrase + ' nghĩa là “' + meaning + '”.',
    ),
  );
}
export function lookup(input, words) {
  const query = fold(input)
    .trim()
    .replace(/[?!.“”"']/g, '')
    .replace(/^(dich|giai thich|cho vi du (ve|voi)|nghia cua|tu)\s+/, '')
    .replace(/\s+(co nghia la gi|nghia la gi|la gi|tieng anh la gi|dich the nao)$/, '')
    .trim();
  if (!query) return;
  const exact = input.trim().replace(/[?!.“”"']/g, '');
  const direct = words.find((w) => w && (w.word === exact || w.vi === exact));
  if (direct) return direct;
  return words.find(
    (w) =>
      w &&
      (fold(w.word) === query || fold(w.vi) === query || (w.reading && fold(w.reading) === query)),
  );
}
export function localAnswer(text, lesson, words = []) {
  const q = fold(text).trim(),
    found = lookup(text, words);
  if (found)
    return [found.word + ' · ' + found.vi, found.example, found.translation]
      .filter(Boolean)
      .join('\n');
  if (/do minh|kiem tra|do vui|cau hoi nho|quiz/.test(q)) return lesson.quiz;
  if (
    /^(dich|dat cau voi|cho vi du (voi|ve))\s+/.test(q) &&
    !q.includes(fold(lesson.title)) &&
    !/tu nay|cau nay|bai nay/.test(q)
  )
    return null;
  if (/vi du|dat cau|bai mau|mau cau|example|dich/.test(q)) return lesson.example;
  if (
    /giai thich|tai sao|vi sao|phan tich|nghia|la gi/.test(q) &&
    (!q.includes('la gi') || q.includes(fold(lesson.title)) || /tu nay|cau nay|bai nay/.test(q))
  )
    return lesson.detail || lesson.guide;
  if (/goi y|hoc sao|hoc the nao|cach (hoc|lam)|meo|giup minh|huong dan|tiep theo/.test(q))
    return lesson.guide;
  if (/^(hi|hey|xin chao|chao|hello)\b/.test(q))
    return 'Chào bạn! Mình có thể gợi ý, đưa ví dụ hoặc đố bạn một câu về ' + lesson.title + '.';
  return null;
}
export function aiMessage(track, level, lesson, question, turns) {
  return {
    consent: true,
    track,
    level,
    focus: 'auto',
    question,
    chat: {
      topic: [lesson.title, lesson.context, lesson.guide, lesson.example]
        .filter(Boolean)
        .join('\n')
        .slice(0, 480),
      history: turns
        .slice(-2)
        .map((t) => ({ ask: t.ask.slice(0, 220), reply: t.reply.slice(0, 350) })),
    },
  };
}
// Count actual time studying, not wall time spent in background tabs or asleep.
export function reminderClock() {
  let last = 0,
    active = 0,
    after = 0;
  const seen = new Set();
  return {
    tick(now, topic, ready) {
      const passed = last ? Math.max(0, Math.min(3000, now - last)) : 0;
      last = now;
      if (!ready || !topic) {
        active = 0;
        return false;
      }
      active += passed;
      if (active < 90000 || now < after || seen.has(topic)) return false;
      seen.add(topic);
      after = now + 480000;
      active = 0;
      return true;
    },
    reset() {
      active = 0;
      last = 0;
    },
  };
}
