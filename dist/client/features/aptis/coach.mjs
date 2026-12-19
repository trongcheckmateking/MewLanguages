import { card, check, basic } from '../mentor/chat-model.mjs';
import { topicFor, clubs } from './catalog.mjs';
import { writingKey } from '../../writing-keys.mjs';
import { cue } from '../../aptis-cues.mjs';
import { groups, exercise } from '../../aptis-practice.mjs';
import { spoken, tips } from '../../aptis-guides.mjs';

const strategies = {
  gaps: [
    'Đọc cả câu và xác định từ loại còn thiếu.',
    '“She ___ the bus every day.”',
    'takes',
    'taking',
    'Sau chủ ngữ cần một động từ đã chia.',
  ],
  order: [
    'Tìm câu giới thiệu chủ đề trước. Nối “it”, “they” hoặc “this” với danh từ hay sự việc đã xuất hiện.',
    'Câu nào thường mở đoạn?',
    'I bought a camera.',
    'It was on sale.',
    'It chỉ chiếc máy ảnh đã được giới thiệu.',
  ],
  people: [
    'Tìm ý đồng nghĩa, lưu ý các từ phủ định.',
    'Ai thích làm việc một mình?',
    'I prefer working alone.',
    'I enjoy teamwork.',
    'Alone là một mình.',
  ],
  headings: [
    'Đọc câu mở và câu chốt để tìm ý bao quát.',
    'Đoạn nói về giá vé, tiền ăn và khách sạn. Chọn tiêu đề nào?',
    'Travel costs',
    'Hotel rooms',
    'Chi phí đi lại bao quát cả ba ý.',
  ],
  short: [
    'Đọc câu hỏi để biết cần nghe giờ, địa điểm hay con số. Chú ý lời đính chính.',
    'Nghe “at three, sorry, at four”. Mấy giờ?',
    '4 giờ',
    '3 giờ',
    'Sorry báo hiệu người nói sửa lại giờ.',
  ],
  pairs: [
    'Ghi một động từ đặc trưng cho từng người nói.',
    '“I cycle to work.” Người nói đi bằng gì?',
    'Xe đạp',
    'Xe buýt',
    'Cycle là đi xe đạp.',
  ],
  speakers: [
    'Theo dõi riêng thái độ từng người, nhất là phần sau “but”.',
    '“I see your point, but I disagree.” Người nói có đồng ý?',
    'Không',
    'Có',
    'Disagree thể hiện ý kiến trái ngược.',
  ],
  long: [
    'Ghi hai ý chính rồi đối chiếu với đáp án sau khi nghe.',
    'Cụm nào thường mở đầu ý bổ sung?',
    'In addition',
    'In contrast',
    'In addition bổ sung ý, còn in contrast nêu sự đối lập.',
  ],
};
const speakingQuiz = [
  [
    'Cách nào mở rộng câu trả lời về sở thích?',
    'I love painting because it relaxes me.',
    'Painting.',
    'Thêm lý do để nói thành câu hoàn chỉnh.',
  ],
  [
    'Đang tả hành động trong ảnh, chọn câu nào?',
    'They are smiling.',
    'They smiled yesterday.',
    'Dùng hiện tại tiếp diễn để tả điều đang diễn ra.',
  ],
  [
    'Cụm nào giới thiệu điểm chung của hai ảnh?',
    'In both pictures',
    'Unlike the first picture',
    'Both chỉ cả hai. Unlike nhấn vào khác biệt.',
  ],
  [
    'Kể một trải nghiệm đã kết thúc, chọn cách mở nào?',
    'Last year, I went…',
    'Tomorrow, I will go…',
    'Dùng quá khứ cho sự kiện đã xảy ra.',
  ],
];
const writingQuiz = [
  ['Biểu mẫu hỏi “Occupation”, bạn điền gì?', 'Student', 'Hanoi', 'Occupation hỏi nghề nghiệp.'],
  [
    'Nêu lý do tham gia câu lạc bộ thế nào?',
    'I joined to meet new people.',
    'On Friday.',
    'To meet nêu mục đích tham gia.',
  ],
  [
    'Cụm nào thích hợp để phản hồi ý kiến một thành viên?',
    'I agree with you because…',
    'Yours faithfully,',
    'Nêu quan điểm và lý do khi trả lời thành viên.',
  ],
  [
    'Viết cho quản lý CLB, chọn lời mở đầu nào?',
    'Dear Club Manager,',
    'Hey mate!',
    'Dùng lời chào trang trọng cho thư gửi quản lý.',
  ],
];
export function aptisLesson([page, tab, n, sub], data) {
  const t = tab === 'topics' ? topicFor(n, sub) : null;
  const title = t?.title || '';
  if (tab === 'writing')
    return card(
      'Writing · 40 câu lạc bộ',
      'Chọn một câu lạc bộ. Đi từ năm câu ngắn đến đoạn văn, ba lượt trò chuyện và hai email.',
      'Who told you about us? A close friend.',
      check(...writingQuiz[0]),
    );
  if (page === 'studio' || t?.k >= 4 || (tab === 'topics' && /^w[1-4]$/.test(n))) {
    const i = page === 'studio' && clubs[Number(tab)] ? Number(tab) : t ? t.index - 1 : 0;
    const [name, proposal] = clubs[i],
      w = writingKey(i, proposal);
    const k = page === 'studio' ? 3 : Number(n[1]) - 1;
    const samples = [
      'Occupation: Student.',
      'I joined the ' + name + ' Club to learn from other members.',
      'I like the idea. Could we ' + w.idea + '?',
      'Perhaps we could ' + w.idea + '. ' + w.reason,
    ];
    return card(
      'Writing · Part ' + (k + 1) + (t || page === 'studio' ? ' · ' + name + ' Club' : ''),
      t?.tip ||
        [
          'Đọc kỹ từng trường thông tin.',
          'Giới thiệu ngắn lý do tham gia.',
          'Phản hồi từng ý và giải thích lý do.',
          'Giữ cùng một đề xuất cho hai thư. Dùng giọng thân mật với bạn, lịch sự với quản lý.',
        ][k],
      samples[k],
      check(...writingQuiz[k]),
      k === 3 ? w.hook : '',
    );
  }
  if (tab === 'speak' || tab === 'speaking' || (tab === 'topics' && /^s[1-4]$/.test(n))) {
    const k = t?.k ?? Number(String(n).slice(-1)) - 1,
      i = speakingQuiz[k] ? k : 0;
    return card(
      'Speaking' + (tab === 'speaking' ? '' : ' · Part ' + (i + 1)) + (title ? ' · ' + title : ''),
      t?.tip || tips.speaking[i][1],
      t?.phrase ? 'Thử dùng cụm “' + t.phrase + '” trong câu trả lời của bạn.' : spoken[i],
      check(...speakingQuiz[i]),
    );
  }
  const g = data?.studyGroup || (tab === 'memo' ? n : tab),
    idx = data ? Number(data.studyIndex) : Number(tab === 'memo' ? sub : n) - 1;
  if (Object.hasOwn(strategies, g)) {
    const c = cue(g, idx, data?.studyMale === 'true');
    if (c) {
      const [guide, q, a, b, why] = strategies[g];
      const task = exercise(g, idx, data?.studyMale === 'true');
      const context = [
        task.title,
        task.intro,
        ...(task.passage || []),
        ...(task.questions || []).map((row) => row.question),
      ]
        .filter(Boolean)
        .join(' ')
        .slice(0, 300);
      return {
        ...card(
          groups[g][0] + ' · ' + (idx + 1) + ' · ' + c.title,
          guide,
          q + ' ' + a + ' — ' + why,
          check(q, a, b, why),
          c.tip || guide,
        ),
        context,
      };
    }
  }
  const base = basic('aptis', 'Aptis Key');
  if (tab === 'reading' || tab === 'listening') {
    const part = Object.keys(strategies).filter((g) => groups[g][0].toLowerCase().startsWith(tab));
    const g = part[Number(n) - 1] || part[0];
    const [guide, q, a, b, why] = strategies[g];
    return card(groups[g][0] + ' · ' + groups[g][1], guide, q + ' ' + a, check(q, a, b, why));
  }
  return base;
}
