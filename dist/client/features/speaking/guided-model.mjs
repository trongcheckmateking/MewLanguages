import { compareExample, scenes } from './dialogue-model.mjs';
import { readingFor } from './dialogue-reading.mjs';
import { chapters } from '../../phrases.mjs';

export const maxReplyLength = 380;

export function guidedTopics(level) {
  if (!Object.hasOwn(chapters, level)) return [];
  return scenes(level).filter((topic) => topic.id !== 'lesson');
}

export function guidedSpec(level, scene) {
  const topics = guidedTopics(level);
  const topic = topics.find((item) => item.id === scene) || topics[0];
  return topic ? { topics, topic, locale: chapters[level].locale } : null;
}

export function guidedTurn(spec, index) {
  const turn = spec?.topic.items[index];
  if (!turn) return null;
  const reading = readingFor(spec.locale, spec.topic.id, index);
  return {
    ask: turn.ask,
    example: turn.text,
    goal: turn.vi,
    stretchGoal: turn.criterion || '',
    reading,
  };
}

export function compareReply(turn, value) {
  const text = typeof value === 'string' ? value.trim().slice(0, maxReplyLength) : '';
  if (!turn || !text || !/[\p{L}\p{N}]/u.test(text)) return null;

  return {
    text,
    missing: compareExample(turn.example, text)
      .filter((token) => !token.found)
      .map((token) => token.word),
  };
}

export function guidedHelp(turn, question) {
  const query = String(question || '')
    .trim()
    .slice(0, 100)
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('đ', 'd');
  if (!turn || !query) return null;
  if (/^(?:dich|translate|nghia(?: la gi)?|yeu cau)[?.! ]*$/.test(query)) {
    return { kind: 'goal', label: 'Việc cần nói', text: turn.goal };
  }
  if (/^(?:goi y|hint|sample|mau|cau mau)[?.! ]*$/.test(query)) {
    return { kind: 'example', label: 'Một cách trả lời', text: turn.example };
  }
  if (/^(?:cach doc|doc|phat am|pronunciation)[?.! ]*$/.test(query)) {
    return turn.reading
      ? {
          kind: 'reading',
          label: turn.reading.name,
          text: turn.reading.ask,
          lang: turn.reading.lang,
        }
      : {
          kind: 'instructions',
          label: 'Cách luyện',
          text: 'Bấm Nghe chậm để nghe từng cụm trước khi nói.',
        };
  }
  return {
    kind: 'instructions',
    label: 'Mew hướng dẫn',
    text: 'Trong phòng theo kịch bản, hãy hỏi “Yêu cầu”, “Gợi ý” hoặc “Cách đọc”.',
  };
}
