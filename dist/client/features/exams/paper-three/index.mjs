import { photographs, responses, conversations, talks } from './listening.mjs';
import { grammar, completions, passages, bundles } from './reading.mjs';
import { indexBank, optionOrder } from '../exam-engine.mjs';

const packId = 'p03';
const numbered = (part, index) => packId + '-' + part + '-' + String(index + 1).padStart(2, '0');
const rows = (text) => text.trim().split('\n');
const groups = (text) =>
  text
    .trim()
    .split('\n')
    .reduce((all, row) => {
      if (row.startsWith('@')) all.push([row.slice(1)]);
      else all.at(-1).push(row);
      return all;
    }, []);

function choice(prompt, choices, explanation, key, fixed = false) {
  const order = fixed ? choices.map((_, i) => i) : optionOrder(key, choices.length);
  return {
    prompt,
    choices: order.map((i) => choices[i]),
    answer: order.indexOf(0),
    explanation,
    tag: 'Bộ đề độc lập 03',
  };
}

function question(row, key) {
  const [prompt, ...fields] = row.split('|');
  const explanation = fields.pop();
  return choice(prompt, fields, explanation, key);
}

const photos = rows(photographs).map((row, i) => {
  const id = numbered(1, i);
  const [scene, ...fields] = row.split('|');
  const explanation = fields.pop();
  const item = choice(
    'Select the statement that best describes the illustration.',
    fields,
    explanation,
    id,
  );
  return {
    id,
    part: 1,
    title: 'Quan sát hình',
    stimulus: item.choices.join('\n'),
    image: '/assets/p03/' + scene + '.svg',
    alt: 'Hình minh họa tình huống cho câu nghe. Đáp án và lời giải mở sau khi nộp.',
    speech: item.choices.map((text, j) => ({
      voice: 'kal',
      text: String.fromCharCode(65 + j) + '. ' + text,
    })),
    questions: [item],
  };
});

const short = rows(responses).map((row, i) => {
  const id = numbered(2, i);
  const item = question(row, id);
  const text = item.prompt;
  item.prompt = 'Select the best response.';
  return {
    id,
    part: 2,
    title: 'Hỏi và đáp',
    stimulus: [text, ...item.choices].join('\n'),
    speech: [
      { voice: i % 2 ? 'slt' : 'kal', text },
      ...item.choices.map((answer, j) => ({
        voice: i % 2 ? 'kal' : 'slt',
        text: String.fromCharCode(65 + j) + '. ' + answer,
      })),
    ],
    questions: [item],
  };
});

function passagesByPart(text, part) {
  return groups(text).map(([header, ...questions], i) => {
    const id = numbered(part, i);
    const [title, raw] = header.split('|');
    const speaking = part === 3 || part === 4;
    const lines = speaking ? raw.split('~') : raw.split(' ## ');
    return {
      id,
      part,
      title,
      stimulus: lines.join(speaking ? '\n' : '\n\n'),
      ...(speaking
        ? {
            speech: lines.map((line, j) => ({
              voice: part === 4 ? ['slt', 'kal', 'rms'][i % 3] : ['kal', 'slt'][j % 2],
              text: line,
            })),
          }
        : {}),
      questions: questions.map((row, j) => question(row, id + '-' + j)),
    };
  });
}

const sentences = rows(grammar).map((row, i) => {
  const id = numbered(5, i);
  return { id, part: 5, title: 'Hoàn thành câu', stimulus: '', questions: [question(row, id)] };
});

export const paperThreeGroups = [
  ...photos,
  ...short,
  ...passagesByPart(conversations, 3),
  ...passagesByPart(talks, 4),
  ...sentences,
  ...passagesByPart(completions, 6),
  ...passagesByPart(passages + '\n' + bundles, 7),
];

export const paperThreeIds = () => [...indexBank(paperThreeGroups).keys()];
