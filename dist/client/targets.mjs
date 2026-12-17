import { modules, byId } from './modules.mjs';
import { courses } from './course.mjs';

export const nativeTracks = ['aptis', 'hsk', 'jlpt'];
export const languageOf = (t) => (t === 'hsk' ? 'zh' : t === 'jlpt' ? 'ja' : 'en');
export const languageInfo = {
  en: { title: 'Tiếng Anh', native: 'English', tracks: ['toeic', 'aptis'], art: 0 },
  zh: { title: 'Tiếng Trung', native: '中文', tracks: ['hsk'], art: 1 },
  ja: { title: 'Tiếng Nhật', native: '日本語', tracks: ['jlpt'], art: 2 },
};
export const levelName = (u) => courses[u.track].levels.find((x) => x.id === u.level).name;
export const forLevel = (t, level) => modules.filter((u) => u.track === t && u.level === level);
export const focusSkills = { speaking: 'Nói', writing: 'Viết', vocab: 'Từ vựng' };
const goals = {
  a1: [
    'Nói 2–3 câu ngắn về bản thân.',
    'Viết hai câu có chủ ngữ và động từ.',
    'Dùng từ quen thuộc chỉ người, nơi ở và thời gian.',
    'I live … / Every morning, I …',
  ],
  a2: [
    'Nói 20–30 giây. Nêu sự việc, giải thích ngắn rồi đề nghị một phương án.',
    'Viết tin nhắn 25–40 từ. Ghi rõ lý do, nơi hẹn và thời gian mới.',
    'Dùng từ mới trong một câu đơn giản, thêm chi tiết về sự việc hoặc nhu cầu của bạn.',
    'I couldn’t … because … / Could we … instead?',
  ],
  b1: [
    'Nói 30–45 giây. Kể tình huống, nêu lý do và thêm một ví dụ.',
    'Viết 35–50 từ. Nối các ý và giải thích lựa chọn.',
    'Đặt câu có ngữ cảnh cụ thể và thêm nguyên nhân hoặc kết quả.',
    'I decided to … because … / For example, …',
  ],
  b2: [
    'Trình bày 60–90 giây. Cân nhắc hai phía, dẫn chứng và bảo vệ quan điểm.',
    'Viết 120–150 từ. Chia đoạn, phản hồi ý kiến khác và chốt đề xuất.',
    'Chọn cụm từ tự nhiên, phân biệt sắc thái và diễn đạt có điều kiện.',
    'Although … / A practical alternative would be …',
  ],
  c1: [
    'Trong hai phút, trình bày quan điểm, cân nhắc phản biện và nêu giới hạn của bằng chứng.',
    'Viết email trang trọng 120–150 từ. Thừa nhận ý kiến khác, giải thích hệ quả và kết bằng một đề xuất cụ thể.',
    'Đặt câu có sắc thái dè dặt hoặc nhấn mạnh và chú ý kết hợp từ.',
    'While I appreciate …, it would be premature to … / A more viable alternative would be …',
  ],
  1: [
    'Nói chậm hai câu ngắn, chú ý thanh điệu của tên và từ mới.',
    'Viết hai câu giới thiệu bản thân bằng chữ Hán.',
    'Đặt câu ngắn theo thứ tự chủ ngữ, động từ và tân ngữ.',
    '我叫… / 我在…学习…',
  ],
  2: [
    'Nói rõ giờ, địa điểm và hoạt động hẹn gặp.',
    'Viết lời mời và câu dặn ngắn, đặt thời gian trước hành động.',
    'Kết hợp từ mới với nơi chốn hoặc thời gian cụ thể.',
    '明天下午… / 我们一起…吧。',
  ],
  3: [
    'Kể lý do và so sánh hai cách đi lại trong 30 giây.',
    'Viết 3–4 câu. Dùng 比 để so sánh và nêu lý do.',
    'Đặt câu có quan hệ nguyên nhân hoặc so sánh.',
    '因为…所以… / A 比 B 快。',
  ],
  4: [
    'Kể lại một trở ngại và cách bạn vượt qua.',
    'Viết một đoạn có khó khăn, hành động và kết quả.',
    'Kết hợp trạng từ với động từ đúng vị trí.',
    '虽然…但是… / 终于…',
  ],
  5: [
    'Trình bày một ý kiến kèm lý do và ví dụ.',
    'Viết đoạn lập luận, chỉ ra một cách làm kém hiệu quả và cách thay thế.',
    'Dùng cụm từ phù hợp trong một nhận xét có lý do.',
    '与其…不如… / 只有…才…',
  ],
  6: [
    'Tóm tắt vấn đề và diễn đạt lại bằng lời của bạn.',
    'Viết phần tóm tắt và đánh giá riêng. Phân biệt dữ kiện và ý kiến.',
    'Đặt từ trong câu có hai ý đối chiếu, tránh lặp từ.',
    '关键在于… / 并非…而是…',
  ],
  '7-9': [
    'Đánh giá giới hạn của bằng chứng, nêu điều kiện và phản biện.',
    'Viết nhận xét học thuật có luận điểm, giới hạn và đề xuất cải thiện.',
    'Dùng từ đúng sắc thái học thuật và giữ mức độ khẳng định phù hợp.',
    '固然…却… / 倘若…未免…',
  ],
  n5: [
    'Nói hai câu lịch sự về sinh hoạt thường ngày.',
    'Viết 2–3 câu có giờ và nơi diễn ra hoạt động.',
    'Dùng đúng trợ từ に, で hoặc と trong câu ngắn.',
    '毎朝…に起きます。 / …で勉強します。',
  ],
  n4: [
    'Trình bày dự định cuối tuần và giải thích lý do.',
    'Nối lý do với kế hoạch bằng ので.',
    'Kết hợp từ mới với động từ ở dạng phù hợp trước つもり.',
    '…ので、…つもりです。',
  ],
  n3: [
    'Mô tả thói quen mới và điều đã thay đổi.',
    'Viết ba câu theo trình tự trước đây, thay đổi và kết quả.',
    'Dùng từ trong câu kể về một thay đổi có chủ đích.',
    '…ようにしています。 / 最近は…',
  ],
  n2: [
    'Tóm tắt một thông báo rõ ràng, lịch sự.',
    'Viết thông báo nêu nguyên nhân, phạm vi và ngoại lệ.',
    'Giữ văn phong thông báo và dùng đúng cụm danh từ.',
    '…に伴い、… / ただし、…に限り…',
  ],
  n1: [
    'Phân tích ẩn ý và đưa phản ví dụ thuyết phục.',
    'Viết lập luận có nhượng bộ, chỉ ra rủi ro rồi nêu giải pháp.',
    'Dùng từ diễn tả mức độ chắc chắn và sắc thái của lập luận.',
    '…からといって…とは限らない。',
  ],
};
// Prompts are data. The server picks one by ID; the browser never supplies an instruction.
const specificGoals = {
  a22: [
    'Nói 20–30 giây. Gọi món rõ ràng và hỏi lịch sự.',
    'Viết lời nhắn 25–40 từ để đặt món, nêu yêu cầu đặc biệt và cách trả tiền.',
    'I’d like … / Could I have … without …?',
  ],
  a23: [
    'Nói 20–30 giây. Dùng hiện tại đơn và nêu một lý do.',
    'Viết 25–40 từ về ngày thường, giờ bắt đầu và điều bạn thích.',
    'I usually … at … / I like … because …',
  ],
  a24: [
    'Nói 20–30 giây. Giải thích vấn đề và đề nghị đổi hàng lịch sự.',
    'Viết 25–40 từ cho cửa hàng. Nêu thời điểm mua, vấn đề và cách giải quyết.',
    'I bought … but … / Could I change it for …?',
  ],
};
const situations = {
  a11: 'Giới thiệu nơi bạn ở và một việc thường làm vào buổi sáng.',
  a21: 'Bạn lỡ xe nên không đến được cuộc hẹn. Nhắn cho bạn mình để đổi sang một ngày khác, nói rõ giờ và nơi gặp.',
  a22: 'Bạn đang ở một quán ăn. Gọi hai món, yêu cầu thay đổi thành phần và hỏi cách thanh toán.',
  a23: 'Giới thiệu công việc hoặc việc học của bạn, giờ bắt đầu và một điều bạn thích.',
  a24: 'Bạn mua áo nhưng không vừa. Hãy giải thích với nhân viên và đề nghị đổi áo.',
  b11: 'Giới thiệu một câu lạc bộ bạn từng tham gia. Điều gì khiến bạn muốn quay lại?',
  b12: 'Nhóm của bạn muốn tổ chức lớp học trực tuyến. Hãy nêu ý kiến và cách giúp người bận.',
  b13: 'Kể về một chuyến đi thay đổi bất ngờ vì thời tiết và cách bạn xử lý.',
  b21: 'Câu lạc bộ tăng phí để mở cửa lâu hơn. Góp ý với ban tổ chức và đề xuất mức phí phù hợp cho sinh viên.',
  b22: 'So sánh làm việc ở nhà và tại văn phòng. Hãy đề xuất lịch làm việc phù hợp với cả nhóm.',
  b23: 'Nhận xét về một thay đổi giao thông trong khu phố. Cân nhắc lợi ích, vấn đề còn lại và giải pháp.',
  c11: 'Nhiều người đến thư viện hơn sau khi miễn phí và mở tuyến xe buýt. Hãy nhận xét mối liên hệ và đề nghị cách xác minh nguyên nhân.',
  c12: 'Thư viện muốn bỏ giờ mở cửa buổi tối. Hãy đề xuất một giải pháp tiết kiệm có lợi cho người làm theo ca và cách đánh giá kết quả.',
  c13: 'Một ứng dụng đặt chỗ đẹp nhưng buộc người dùng qua sáu bước để sửa lịch. Hãy phản hồi cho nhóm thiết kế và đề xuất cải tiến.',
  h1: 'Chào một người bạn mới, giới thiệu tên và nơi học tiếng Trung của bạn.',
  h2: 'Rủ bạn đi xem phim, nêu thời gian, địa điểm và nơi đợi nhau.',
  h3: 'Hôm nay trời mưa. Bạn chọn phương tiện nào và vì sao?',
  h4: 'Bạn và đồng đội đã làm gì để hoàn thành một nhiệm vụ khó đúng hạn?',
  h5: 'Bạn sẽ chọn đọc nhanh hay đọc kỹ? Đưa ra lý do và một ví dụ.',
  h6: 'Đánh giá một dự án cải tạo đô thị. Làm sao để biết người dân có hưởng lợi?',
  h79: 'Một khảo sát có nhiều người tham gia nhưng chỉ ở một vùng. Hãy nhận xét độ tin cậy và đề xuất cách lấy mẫu tốt hơn.',
  j5: 'Giới thiệu giờ thức dậy, nơi học và người cùng học với bạn.',
  j4: 'Trời có thể mưa vào cuối tuần. Hãy nói về kế hoạch ở nhà của bạn.',
  j3: 'Kể lại một thói quen giúp bạn khỏe hơn và sự khác biệt so với trước đây.',
  j2: 'Thư viện tạm đóng để sửa chữa. Thông báo nơi nhận các tài liệu đã đặt trước.',
  j1: 'Có phải tăng hiệu suất luôn làm chất lượng tốt hơn? Trình bày ý kiến và đưa ra phản ví dụ.',
};
export function targetFor(id, kind, word = 0) {
  const u = byId.get(id);
  if (!u || !nativeTracks.includes(u.track) || !Object.hasOwn(focusSkills, kind)) return null;
  if (
    !Number.isInteger(word) ||
    word < 0 ||
    word >= u.words.length ||
    (kind !== 'vocab' && word !== 0)
  )
    return null;
  const [baseSpeech, baseWriting, vocab, baseFrame] = goals[u.level],
    term = u.words[word];
  const [speech, writing, frame] = specificGoals[id] || [baseSpeech, baseWriting, baseFrame];
  const target = levelName(u),
    lang = courses[u.track].language;
  return {
    unit: id,
    language: lang,
    locale: u.locale,
    target,
    goal: { speaking: speech, writing, vocab }[kind],
    frame,
    prompt:
      kind === 'vocab'
        ? 'Đặt một câu với “' + term[0] + '” (' + term[1] + ') trong tình huống “' + u.title + '”.'
        : situations[id] || u.task,
    terms: (kind === 'vocab' ? [term] : u.words).map(([t, meaning]) => t + ' · ' + meaning),
    sample: u.source,
    skill: focusSkills[kind],
    kind,
    word,
    key: id + '.' + kind + (kind === 'vocab' ? '.' + word : ''),
  };
}
export function checklist(task, input) {
  const text = input.normalize('NFC').trim(),
    en = task.locale.startsWith('en');
  const size = en
    ? (text.match(/[a-z]+(?:['’][a-z]+)*/gi) || []).length
    : Array.from(text.replace(/[\s。！？、，.?!]/g, '')).length;
  const checks = [];
  const check = (label, pass) => checks.push({ label, pass: !!pass });
  if (task.kind === 'vocab') {
    const term = byId.get(task.unit).words[task.word][0];
    const exact = en
      ? (
          ' ' +
          text
            .toLowerCase()
            .replace(/[^a-z]+/g, ' ')
            .trim() +
          ' '
        ).includes(' ' + term.toLowerCase() + ' ')
      : text.includes(term);
    check('Có từ “' + term + '” đúng dạng trong bài', exact);
    check(
      'Từ được dùng trong một cụm hoặc câu dài hơn',
      size > (en ? term.split(' ').length + 1 : Array.from(term).length + 1),
    );
  } else if (en) {
    const limits = {
      A1: 6,
      A2: task.kind === 'writing' ? 25 : 15,
      B1: task.kind === 'writing' ? 35 : 30,
      B2: task.kind === 'writing' ? 120 : 55,
      C1: task.kind === 'writing' ? 120 : 80,
    };
    check('Mốc luyện tập gợi ý là ' + limits[task.target] + ' từ', size >= limits[task.target]);
    if (task.unit === 'a21') {
      check(
        'Có lý do lỡ hẹn',
        /\b(because|missed|late|delayed|delay|couldn['’]t|broke|stuck)\b/i.test(text),
      );
      check(
        'Có nơi hẹn mới',
        /\b(outside|inside|library|school|station|cinema|cafe|café|park|office|street|entrance|gate|home|restaurant|near|front|shop)\b/i.test(
          text,
        ),
      );
      check(
        'Có lời đề nghị đổi lịch',
        /\b(could|can|how about|what about|shall|let['’]s|would)\b/i.test(text),
      );
      check(
        'Có ngày hoặc giờ mới',
        /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|tomorrow|[a-z]+day|morning|afternoon|evening)\b/i.test(
          text,
        ),
      );
    } else if (task.unit === 'a22') {
      check('Có yêu cầu lịch sự', /\b(please|could|would|can i)\b/i.test(text));
      check('Có yêu cầu riêng về món ăn', /\b(without|no|less|extra|instead)\b/i.test(text));
      check('Có hỏi cách thanh toán', /\b(pay|bill|card|cash)\b/i.test(text));
    } else if (task.unit === 'a23') {
      check(
        'Có hoạt động thường ngày',
        /\b(usually|every|often|work|study|start|go)\b/i.test(text),
      );
      check('Có nêu lý do', /\b(because|as|since)\b/i.test(text));
    } else if (task.unit === 'a24') {
      check('Có nêu vấn đề', /\b(too|small|large|wrong|fit|big|tight)\b/i.test(text));
      check('Có đề nghị đổi hàng', /\b(change|exchange|replace|another|return)\b/i.test(text));
    } else if (task.target === 'C1') {
      check(
        'Có cân nhắc một góc nhìn khác',
        /\b(while|although|whereas|nevertheless|yet|however|admittedly|despite|even though|on the other hand)\b/i.test(
          text,
        ),
      );
      check(
        'Có diễn đạt mức độ chắc chắn hoặc đề xuất',
        /\b(might|could|would|arguably|may|perhaps|likely|recommend|suggest|propose)\b/i.test(text),
      );
    } else if (task.target !== 'A1')
      check(
        'Có từ nối để giải thích hoặc đối chiếu',
        /\b(while|because|but|so|although|since|however|whereas|yet|for example|therefore|when)\b/i.test(
          text,
        ),
      );
  } else {
    check(
      'Có chữ viết của ngôn ngữ đang học',
      task.locale === 'ja-JP'
        ? /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
        : /\p{Script=Han}/u.test(text),
    );
    check('Có ít nhất hai ý', text.split(/[。！？、，,.!?]/u).filter((s) => s.trim()).length >= 2);
  }
  if (task.kind !== 'speaking') check('Kết thúc câu bằng dấu câu', /[。！？.?!]$/.test(text));
  return { checks, size, measure: en ? 'từ' : 'ký tự' };
}
