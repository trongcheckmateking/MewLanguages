import { story } from './aptis-stories.mjs';
import { keyData } from './key-data.mjs';
import { listening, listeningGroups } from './aptis-audio.mjs';
import { modules } from './modules.mjs';
import { questionsFor } from './drills.mjs';

const grammar = modules
  .filter((m) => m.track === 'aptis')
  .flatMap((m) => questionsFor(m.id, 'grammar'));
export const groups = {
  short: ['Listening 1–13', 'Đọc lời thoại và chọn đáp án', 'listening_question1_13'],
  pairs: ['Listening 14', 'Ghép bốn người nói', 'listening_question14'],
  speakers: ['Listening 15', 'Ai đồng ý với nhận định?', 'listening_meo_cau15_method2'],
  long: ['Listening 16–17', 'Đọc lời thoại và chọn hai ý', 'listening_question16_17'],
  gaps: ['Reading 1', 'Chọn từ điền vào chỗ trống', 'reading_question1'],
  order: ['Reading 2–3', 'Sắp xếp câu thành đoạn văn', 'reading_question2'],
  people: ['Reading 4', 'Ghép ý với người viết', 'reading_question4'],
  headings: ['Reading 5', 'Ghép ý với mã tiêu đề', 'reading_question5'],
  grammar: ['Grammar', 'Ngữ pháp A1–C1', 'grammar_bode'],
};
export const lengths = Object.fromEntries(
  Object.keys(groups).map((g) => [g, g === 'grammar' ? grammar.length : keyData[g].length]),
);
const abc = 'ABCDEF';
const gapLetters = [
  [
    'Club visit',
    'Thank you ___ joining our club.|for|about|of',
    'Our first meeting ___ on Friday.|is|be|are',
    'Please bring ___ notebook.|a|an|any',
    'You can ___ a friend.|invite|inviting|invited',
  ],
  [
    'A new job',
    'I ___ a new job last week.|started|starting|start',
    'My office is close ___ the station.|to|on|for',
    'I travel there ___ train.|by|with|at',
    'My manager ___ very helpful.|is|are|be',
  ],
  [
    'An invitation',
    'Would you ___ to come to dinner?|like|likes|liked',
    'We are meeting ___ seven.|at|on|to',
    'My sister will ___ the meal.|cook|cooked|cooking',
    'I have already ___ a cake.|made|make|making',
  ],
  [
    'A lost item',
    'I left my bag ___ the bus.|on|to|between',
    'It ___ a small blue pocket.|has|is|have',
    'There ___ two keys inside.|are|is|be',
    'Have you ___ it?|seen|saw|see',
  ],
  [
    'Library closure',
    'The library is ___ for repairs.|closed|close|closes',
    'It will reopen ___ Monday.|on|of|to',
    'You do not ___ to return books today.|need|needs|needed',
    'All loans have ___ extended.|been|be|being',
  ],
  [
    'Study group',
    'Our exam is only a week ___.|away|along|across',
    'We should ___ together.|revise|revises|revised',
    'Can we meet ___ the library entrance?|at|to|for',
    'I have ___ notes to share.|some|much|a',
  ],
  [
    'A trip',
    'We are planning ___ trip to York.|a|an|many',
    'It takes less ___ an hour.|than|then|that',
    'The return fare ___ lunch.|includes|include|including',
    'You must ___ your own ticket.|buy|buys|bought',
  ],
  [
    'Moving house',
    'I have just ___ house.|moved|move|moving',
    'My new place is ___ than my old one.|bigger|big|biggest',
    'There is a garden ___ the kitchen window.|outside|while|among',
    'The spare room is ready ___ guests.|for|by|into',
  ],
  [
    'Weekend event',
    'The concert will ___ at noon.|begin|begins|beginning',
    'Entry is free ___ children.|for|about|of',
    'Adults must show ___ tickets.|their|they|them',
    'Please arrive as early ___ possible.|as|so|that',
  ],
];
const endings = [
  'Please let ___ know if you have questions.|me|my|mine',
  'I look forward to ___ from you.|hearing|hear|heard',
  'You can call me ___ the morning.|in|on|by the time',
  'I hope to ___ you soon.|see|seeing|saw',
  'Please reply ___ this evening.|by|until to|at',
];
const topics = [
  'playing games as a child',
  'trying extreme sports',
  'going to music festivals',
  'using computers as a child',
  'discovering technology',
  'balancing work and family',
  'remembering childhood',
  'attending outdoor concerts',
  'trying adventure sports',
  'using free time',
  'learning on the job',
  'enjoying live music',
  'volunteering',
  'choosing a career',
];
const opinions = [
  ['My sister first got me interested.', 'Who was encouraged by a relative?'],
  ['I used to think it was a waste of time, but now I enjoy it.', 'Who has changed their mind?'],
  ['I wish it cost less.', 'Who mentions a financial concern?'],
  ['I would love to introduce my friends to it.', 'Who wants to share the experience?'],
  ['There is hardly any room for it in my weekly schedule.', 'Who struggles to find time?'],
  ['I found it much easier than I had imagined.', 'Who was surprised by how simple it was?'],
  ['I learned a lot by getting things wrong.', 'Who benefited from making mistakes?'],
  ['I first read about it in a magazine.', 'Who got the idea from a publication?'],
  ['I get the most out of it when I am on my own.', 'Who prefers doing things alone?'],
  ['I feel much more confident now.', 'Who has gained self-belief?'],
  ['It is a great way to get to know new people.', 'Who values the social side?'],
  ['I wish my school had covered this.', 'Who would like to see this taught?'],
  ['The advice I found online was very useful.', 'Who recommends information from the internet?'],
  ['It helps me forget a stressful day.', 'Who finds it relaxing?'],
  ['I prefer the way we used to do things.', 'Who misses the old approach?'],
  ['I am thinking about writing an article about it.', 'Who might publish their own account?'],
];
function reading(g, i) {
  const [title, key, extra] = keyData[g][i];
  if (g === 'gaps') {
    const [subject, ...sentences] = gapLetters[i % 9];
    sentences.push(endings[Math.floor(i / 9)]);
    return {
      title: subject,
      questions: sentences.map((s, j) => {
        const [question, answer, ...others] = s.split('|');
        others.splice(abc.indexOf(key[j]), 0, answer);
        return { question, code: key[j], choices: others.map((label, k) => [abc[k], label]) };
      }),
    };
  }
  if (g === 'people') {
    const accounts = ['A', 'B', 'C', 'D'].map((label) => [label, []]);
    const questions = [...key].map((code, j) => {
      const [statement, question] = opinions[(i * 3 + j * 5) % opinions.length];
      accounts[abc.indexOf(code)][1].unshift(statement);
      return { question, code, choices: accounts.map(([name]) => [name, name]) };
    });
    return {
      title,
      passage: [
        'Four people discuss ' + topics[i] + '.',
        ...accounts.map(([name, lines]) => name + '. ' + lines.join(' ')),
      ],
      questions,
    };
  }
  const tokens = key.split(' '),
    hints = extra?.split(' · ');
  if (g === 'order') {
    const { topic, intro, sentences, why } = story(i);
    const choices = tokens.map((code, j) => [code, sentences[j]]);
    const questions = tokens.map((code, j) => ({ code, question: 'Vị trí ' + (j + 1), choices }));
    return { title: topic, order: true, intro, sentences, why, questions };
  }
  const choices = tokens.map((s) => [s, s]).sort(([a], [b]) => a.localeCompare(b));
  return {
    title,
    memory: true,
    questions: tokens.map((code, j) => ({
      question: hints?.[j] || 'Câu ' + (j + 1),
      choices,
      code,
    })),
  };
}
export function exercise(group, i, male = false) {
  if (!Object.hasOwn(lengths, group) || !Number.isInteger(i) || i < 0 || i >= lengths[group])
    return null;
  if (listeningGroups.includes(group)) return listening(group, i, male);
  if (group === 'grammar') {
    const { label, choices, answer, why } = grammar[i];
    return {
      clue: why,
      questions: [
        { question: label, choices: choices.map((v, k) => [abc[k], v]), code: abc[answer] },
      ],
    };
  }
  return reading(group, i);
}
export const standardSets = { listen: 15, read: 14 };
function standardSequence(mode, set) {
  const n = set - 1;
  if (mode === 'listen')
    return [
      ...Array.from({ length: 14 }, (_, i) => ['short', 14 * n + i]),
      ['pairs', n % 13],
      ['speakers', n],
      ['long', 2 * n],
      ['long', 2 * n + 1],
    ];
  return [
    ['gaps', n],
    ['order', 2 * n],
    ['order', 2 * n + 1],
    ['people', n],
    ['headings', n % lengths.headings],
  ];
}
// Keep every existing set and position stable. Only new review sets draw
// from the complement, so opening an old bookmark still targets the same item.
function extraSets(mode, groups, size) {
  const seen = new Set();
  for (let set = 1; set <= standardSets[mode]; set++) {
    for (const [g, i] of standardSequence(mode, set)) seen.add(g + '-' + i);
  }
  const remaining = groups.flatMap((g) =>
    Array.from({ length: lengths[g] }, (_, i) => [g, i]).filter(([, i]) => !seen.has(g + '-' + i)),
  );
  return Array.from({ length: Math.ceil(remaining.length / size) }, (_, i) =>
    remaining.slice(i * size, (i + 1) * size),
  );
}
const extra = {
  listen: extraSets('listen', listeningGroups, 8),
  read: extraSets('read', ['gaps', 'order', 'people', 'headings'], 7),
};
export const series = {
  listen: standardSets.listen + extra.listen.length,
  read: standardSets.read + extra.read.length,
};
export function sequence(mode, set) {
  if (Object.hasOwn(lengths, mode))
    return Array.from({ length: lengths[mode] }, (_, i) => [mode, i]);
  if (!Object.hasOwn(series, mode) || !Number.isInteger(set) || set < 1 || set > series[mode])
    return [];
  return set <= standardSets[mode]
    ? standardSequence(mode, set)
    : extra[mode][set - standardSets[mode] - 1].map((item) => [...item]);
}

export function gradeExercise({ questions, order, memory }, picks) {
  const marks = questions.map(({ code }, i) => picks[i] === code);
  const correct = marks.filter(Boolean).length;
  return {
    correct,
    marks,
    perfect: correct === marks.length,
    key: questions.map((q) => q.code).join(memory || order ? ' · ' : ''),
  };
}
