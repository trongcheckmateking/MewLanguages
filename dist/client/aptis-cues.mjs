import { guideText, stories } from './aptis-guides.mjs';
import { solutions, solutionNote, rowLabels } from './aptis-solutions.mjs';
// Knowledge checks from the answer view. Mew's prompts and option order
// are separate from the source. Match ideas when letter positions change.
import { keyData, swapVoice } from './key-data.mjs';
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((row) => row.split('|'));
const long = rows(`
not ready for college|experience through travel|Chưa sẵn sàng học tiếp|Đi để tích lũy trải nghiệm
clear explanations|earlier science biography|Giải thích ý khó bằng lời đơn giản|Giống cuốn trước viết về nhà khoa học
thrilling story|non-specialists|Đọc rất cuốn|Viết cho độc giả phổ thông
negative impact|life balance|Tác động có hại|Giúp cân bằng đời sống sinh viên
job competition|life balance|Chuẩn bị cho cạnh tranh khi đi làm|Cân bằng cuộc sống
student wellbeing|life balance|Cải thiện sức khỏe tổng thể|Cân bằng cuộc sống
steady quality|audience habits|Chất lượng ổn định từ đầu đến cuối|Thói quen khán giả ảnh hưởng cách làm phim
strong opening|new clients|Thu hút ngay từ đầu|Tiếp cận khách hàng mới
weak opening|excessive exposure|Đầu phim thiếu hấp dẫn|Xuất hiện quá nhiều làm hại loạt phim
new clients|bad press|Có thêm khách hàng|Môn thể thao bị đưa tin tiêu cực
excessive exposure|bad press|Loạt phim bị khai thác quá mức|Ảnh hưởng xấu đến hình ảnh thể thao
new clients|fans may lose out|Thu hút khách hàng mới|Đôi khi bất lợi cho người hâm mộ
mutual references|hard to interpret|Hai người nhắc đến tác phẩm của nhau|Khó nhận ra thông điệp
few transport options|poor land use|Ít khuyến khích đi lại bằng cách khác|Dùng quỹ đất chưa tốt
few transport options|local opposition|Thiếu lựa chọn thay ô tô|Người dân địa phương có thể phản đối
adaptability|tougher competition|Linh hoạt và cởi mở|Cạnh tranh tăng
needless anxiety|public reassurance|Nhân viên lo lắng quá mức|Mọi người thấy yên tâm
a new direction|listen to reviews|Khác nhiều so với tác phẩm cũ|Nên nghe giới phê bình trước khi viết tiếp
effectiveness|experimentation|Làm một cách hiệu quả|Thử nghiệm
skills and purpose|personal development|Phát triển kỹ năng, đóng góp và sống có mục đích|Tiến bộ trong mọi mặt đời sống
low income|policies unchanged|Nguồn thu không đủ|Tiếp tục chính sách sẵn có
daily conservation|environment and health|Tái chế, giảm rác và tiết kiệm điện mỗi ngày|Tổn hại thiên nhiên, khí hậu và sức khỏe
end of singing career|unfulfilled potential|Có thể sẽ ngừng ca hát|Đáng lẽ có thể thành công hơn
adventurous feeling|one age group|Tạo cảm giác phiêu lưu|Chỉ hợp một thế hệ
misleading coverage|inconclusive research|Truyền thông đưa tin thiếu chính xác|Khó có kết luận dứt khoát
modern skylines|low ambition|Gắn với cảnh quan đô thị hiện đại|Các thiết kế thường thiếu tham vọng
engaging characters|author recognition|Nhân vật thú vị|Giúp tác giả được biết đến
solid plot|familiar style|Cốt truyện chặt chẽ|Rất giống các sách khác của tác giả
hard to relate to|nothing new|Khó đồng cảm|Thiếu nét riêng
protected writing time|ignoring advice|Dành riêng khung giờ để viết|Từ chối tìm lời khuyên
optimism|redefine the idea|Giữ thái độ tích cực|Thay đổi cách định nghĩa
decision support|personal boundaries|Giúp đưa ra quyết định|Cần tự đặt giới hạn
overstatement|low profit margin|Quảng cáo phóng đại|Chi phí cao đến mức khó có lãi
overstatement|low profit margin|Phóng đại công dụng|Quá tốn kém để có lãi
missing backstories|industry pressure|Quá khứ nhân vật chưa được khai thác|Yêu cầu mới của ngành gây tác động xấu
unrealistic scenes|pressure on scripts|Thiếu chân thực|Ảnh hưởng xấu đến việc viết kịch bản
unnatural dialogue|pressure on scripts|Lời thoại thiếu tự nhiên|Đòi hỏi mới ảnh hưởng xấu đến kịch bản
surroundings|attention limits|Môi trường chi phối sự tập trung|Dễ bỏ qua giới hạn tập trung
social commentary|hard to interpret|Phản ánh xã hội hiện đại|Khó nhận ra thông điệp
steady revenue and feedback|keep adapting|Thu nhập đều, ảnh hưởng người khác, góp ý dịch vụ|Linh hoạt và liên tục cải tiến
lost confidence|attainable target|Cả nhóm mất tự tin|Đặt mục tiêu khả thi
joy and cultural learning|broader horizons|Niềm vui và cơ hội học văn hóa khác|Khám phá điều mới và trưởng thành
poor service|make guests feel welcome|Phục vụ chưa tốt|Giúp khách thấy được chào đón và trân trọng
below expectations|individual circumstances|Kém hơn mong đợi|Tùy hoàn cảnh và tính cách mỗi người
weekly budget|experienced adviser|Theo dõi chi tiêu theo tuần|Hỏi người có kinh nghiệm
resource planning|experienced adviser|Tổ chức nguồn lực hợp lý hơn|Hỏi người có kinh nghiệm
resource planning|experienced adviser|Phân bổ nguồn lực hiệu quả|Xin lời khuyên từ người từng trải
dark and quiet|unnoticed fatigue|Loại bỏ ánh sáng và tiếng ồn|Không phải ai cũng nhận ra mình mệt
dark and quiet|too much coverage|Loại bỏ ánh sáng và tiếng ồn|Truyền thông nhấn mạnh quá mức
clear explanations|earlier science biography|Diễn giải ý khó bằng lời đơn giản|Giống cuốn trước viết về nhà khoa học
biology studies|helpline experience|Khi học ngành sinh học|Sau khi tư vấn qua đường dây hỗ trợ
research destinations|people and culture|Tìm hiểu kỹ điểm đến|Biết con người và văn hóa nhiều nước
production methods|release timing|Kỹ thuật sản xuất|Ra mắt đúng thời điểm
focused investment|costs and future growth|Tránh dàn trải vào nơi ít nhu cầu|Đủ bù chi phí và mở cơ hội tăng trưởng
trust musical intuition|career barriers|Tin vào trực giác âm nhạc|Nghệ sĩ khó khởi nghiệp
time management|effort required|Quản lý thời gian hiệu quả|Cần nỗ lực để dùng tốt
a vivid era|unusual biography|Tái hiện tốt một giai đoạn lịch sử|Tiểu sử viết theo cách khác thường
avoid self-promotion|build a community|Người sáng tạo tránh tự quảng bá chương trình|Cơ hội xây dựng cộng đồng
sadness|a glimpse of history|Mang sắc thái buồn|Giúp nhìn lại quá khứ
`);
const pairWords = rows(`
avoid commercial cleaners|donate used goods|eco-friendly purchases|reuse food containers
online shopping|avoid driving to work|save electricity|save water
home delivery|lower price|save time|wider range
relax|after waking up|sing along|study
horse riding|running|climbing|mountain biking
gym|coast|street|running track
dislike exercise|work performance|too tiring|friends
movies|friends|assignments|transport updates
social life|children|work|alone
bus|car|walk alone|walk with a friend
different places|quiet space|music|late at night
café|park|public transport|home
quick visit|lost inside|technology|return visit
`);
const gaps =
  `station stops green dinner movies|morning friends leave good food|home customers easy prepare watch|park classes easy breakfast meditation|friendly walk first speak together|bicycle tall trees breakfast games|visit room hot train speak|farm excited left street drink|home drive friends walk pretty|country clean class other words|small stay garden trees old|love small shop people visit|morning park leave breakfast meet|reads bicycle brush eat watch|rains hot coats cloudy grow|gathers stories draws relatives support|seven uniform explains exams chat|cooks salt bread milk spicy|barks sofa twice carrots walk|shopping discount card vegetables list|football jogging classes fit team|email organize lasts call light|arrives train crowded ticket house|park delicious friendly library clean|meeting report strict eight break|water regularly healthy early eating|piano novel stamps music relaxed|hiking picnic room movie cafe|morning peaceful lake flowers fresh|vacuum trash laundry tidy plants|abroad weather suitcase online relaxing|guitar paintings choir calm lessons|bread salt oven herbs bake|vegetables sunlight morning colorful grass|library review nine notes focused|cafe support plans lies party|seafood table menu music tip|money prices delivery receipts online|recycle trash energy bags clean|sleep nap well bedtime awake|daily messages phone emails short|salt bread boil flour salty|rain umbrella humid wind storm|return discount size cash receipt|exercise water rest energetic stretching`
    .split('|')
    .map((s) => s.split(' '));
const keywords = rows(`
mountain|achievement|publicity|mistake|worrying|stability|relationships
out of date|benefits|undesirable|challenges|difficult|unfair|solutions
redefining|productivity|digital skills|over-reliance|risks|building|development
redefining|mental health|fitness|overemphasis|misinformation|community|lifestyle
mathematics|computers|space|motion|connections|diversity|education
human and technology|automation|education|interfaces|access|innovation|digital solutions
global|festivals|language|overemphasis|preservation|building|authenticity
sustainability|urban areas|housing|buildings|traffic|community|energy
digital age|mobile apps|digital literacy|risks|data privacy|online communities|priorities
obscured|pioneering|unfairness|long career|labels|gender balance|disadvantage
definition|feeling|publicity|wrong priority|relevance|stability|close relationships
`);
// Short bilingual retrieval cues, independent of wording in Mew's audio tracks.
const short =
  `furniture|transfer request|6:30 pm|new mall|theatre|football|35 minutes|Thursday morning|three o'clock|red
play football|art|two weeks|Thursday the 13th|iced tea|afternoons|train|visit family|photography|big rock
Wednesday afternoon|2000|teacher|meet without him|10:15|offer a drink|eggs|10:00|work late|action movie
town hall|bus|morning|quiet time|drive to work|clothing|university area|convince family|1,500 years|first floor
£250|town hall|food|10,000|park|black|business|Saturday|computer|mountain views
ending|thanks|over 300,000 copies|market|glasses|girls’ team|15 minutes|a walk|long and red|bathroom
at home|kitchen|cold and wet|three|on foot|9:15|short|tea|outside the shop|seven o'clock
conference speaker|history lessons|south|words|rural fires|£3,250|room 301|21|ill|9:30
plan later|mountains|main hotel entrance|riverboat|city's favourite group|201030|phone|7:45|camping|£1.50
where to buy a table|east|bad weather|platform 2|Sunday 9 am|20 minutes|too few people|cycling|opposite the hotel|practical
opposite the gift shop|sister and children|best friends|help others|become a writer|water|drive for pleasure|alike in character|office suit|group protection
£1.50|2 pm|2 pm|park|fish|chocolate|learned a lot from him|a walk|Tuesday|irregular hours
new mall|1 pm|tea|white|£2.50|on foot|clothing|thin|one|two weeks
theatre and sports|visit a park|golf|college|20|corner|main entrance|dress|order food|Friday
France|windows|drawing|performance area|cook your own meals|enjoys the job|private lessons|big rock|15 minutes|bus
a walk|history lessons|words|9:15|alike in character|transfer request|40 minutes|£350|$50|missed train
running|7 pm|ask for more money|surprise act|drawer|coffee|shared hobbies|commute|left of the square|public transport
£2.50|city tour|outside the station|5:30|bank|front door|10 minutes|6:40|beside the park|traffic lights
£135|department store|electrician|help others|bag|Miss Brown|size|slow service|townhouse|town hall
inside the town hall|three o'clock|another country|eight|another appointment|meeting room|£10|railway station|5:30 pm|second floor
three days|eat something|7:30 pm|$20|land|report writing|games|cold place|historian|submit work on time`.split(
    /[|\n]/,
  );
// Original memory images for the female-first deck. The four digits are a mnemonic, not dates of actual events.
const pictures = [
  'Tưởng tượng vé liveshow của ca sĩ in năm 2010.',
  'Hãy hình dung biển khánh thành trung tâm ghi 2011.',
  'Vườn trên sân thượng có 10 luống, mỗi luống 20 cây.',
  'Nhớ một chiếc máy tính chạy bản cập nhật lúc 21 giờ 10.',
  'Vé triển lãm nghệ thuật ghi ngày 21 tháng 01.',
  'Phiên họp bắt đầu ngày 02 tháng 10.',
  'Nhóm thiết kế dựng mô hình tỉ lệ 1 trên 20. Viết 01 rồi 20.',
  'Thẻ sinh viên bắt đầu bằng 01, kết thúc bằng 21.',
  'Buổi học về cái đẹp rơi vào ngày 12 tháng 02.',
  'Ngày chuyển văn phòng là 12 tháng 01.',
  'Diễn viên đến phim trường đúng 12 giờ 00.',
  'Mạng tạm ngắt để bảo trì lúc 02 giờ 00.',
  'Buổi học tại nhà kết thúc lúc 12 giờ 20.',
  'Thông báo trên máy tính bảng đến lúc 00 giờ 21.',
  'Trồng cây ngày 02 tháng 12.',
  'Lễ hội văn hóa đầu tiên trong trí tưởng tượng của bạn diễn ra năm 2011.',
  'Hãy hình dung danh thiếp của đối tác ghi phòng 10, bàn 22.',
];
const role = ['cả hai', 'nam', 'nữ'];
const roleEN = ['both', 'man', 'woman'];
const groups = {
  short: 'Nghe 1–13',
  pairs: 'Nghe 14',
  speakers: 'Nghe 15',
  long: 'Nghe 16–17',
  gaps: 'Đọc 1',
  order: 'Đọc 2–3',
  people: 'Đọc 4',
  headings: 'Đọc 5',
};
export const names = groups;
export const directions = {
  short: 'Từ nghĩa tiếng Việt, chọn từ khóa tiếng Anh. Nhớ cả đơn vị và buổi trong ngày.',
  pairs: 'Đọc tên chủ đề, nhẩm bốn ý theo thứ tự người nói. Vị trí A–F có thể đổi.',
  speakers: 'Nhớ 1 là nam, 2 là nữ, 0 là cả hai. Đảo 1 và 2 khi đổi bản, giữ nguyên số 0.',
  long: 'Nhớ hai ý theo thứ tự câu hỏi. Chọn theo nghĩa vì thứ tự đáp án có thể đổi.',
  gaps: 'Nhìn hai từ đầu, nhớ ba từ còn lại. Đọc cả chuỗi rồi kiểm tra năm vị trí.',
  order: 'Mỗi cụm gồm tối đa năm chữ đầu của một câu. Tìm câu dẫn rồi nối mốc thời gian và đại từ.',
  people: 'Nhớ bảy người theo ba cụm 2, 2 và 3. Đối chiếu lại với thứ tự nhận định ở đề.',
  headings:
    'Chọn chuỗi từ khóa theo thứ tự bảy tiêu đề. Mỗi mã giữ tối đa năm chữ đầu, tách cả từ có gạch nối.',
};
export const shuffledLetters = (g) => g === 'pairs' || g === 'long';
export const cardUrl = (g, i) => '#keys/memo/' + g + '/' + (i + 1);
export function cue(g, i, male = false) {
  if (!Object.hasOwn(groups, g) || !Number.isInteger(i) || i < 0 || i >= keyData[g].length)
    return null;
  const [title, base, hint] = keyData[g][i];
  const code = g === 'speakers' && male ? swapVoice(base) : base;
  let terms = [],
    translations = [],
    prompt = title,
    voice = '',
    tip = '';
  switch (g) {
    case 'short':
      terms = [short[i]];
      translations = [title];
      tip = [8, 69, 191].includes(i)
        ? 'O’clock chỉ giờ trên đồng hồ. Hours diễn tả khoảng thời gian.'
        : 'Đọc lại từ tiếng Anh, che đáp án rồi nhớ lại từ nghĩa tiếng Việt.';
      break;
    case 'long':
      terms = long[i].slice(0, 2);
      translations = long[i].slice(2);
      tip = 'Gắn mỗi ý với một câu hỏi. Đề cùng tên có thể chỉ đổi một trong hai ý.';
      break;
    case 'pairs':
      terms = pairWords[i];
      translations = hint.split(' • ');
      tip = 'Mỗi người một ý. Khi nghe lại, loại hai đáp án nhiễu sau khi ghép đủ bốn người.';
      break;
    case 'gaps':
      terms = gaps[i];
      prompt = terms.slice(0, 2).join('  ·  ') + '  ·  …';
      tip = 'Nhóm hai từ đầu và ba từ cuối. Kiểm tra từ loại theo câu trước khi chọn.';
      break;
    case 'speakers':
      terms = [...code].map((n) => roleEN[n]);
      translations = [...code].map((n) => role[n]);
      tip =
        'Mẹo cho bản nữ trước · ' +
        pictures[i] +
        ' Nếu nam trước, đổi 1 và 2, giữ số 0. Mã đổi từ ' +
        base +
        ' thành ' +
        swapVoice(base) +
        '.';
      break;
    case 'headings':
      terms = keywords[i];
      translations = hint.split(' · ');
      tip = stories[i];
      break;
    case 'order':
      terms = base.split(' ');
      tip = 'Đọc bằng nghĩa trước. Mở bài xếp câu để luyện tìm mối liên hệ giữa hai câu liền nhau.';
      break;
    case 'people':
      terms = [code.slice(0, 2), code.slice(2, 4), code.slice(4)];
      tip = 'Đọc theo nhịp ' + terms.join(' · ') + '. Một người có thể xuất hiện nhiều lần.';
      break;
  }
  voice = (g === 'order' || g === 'people' ? terms.map((s) => s.split('').join(' ')) : terms).join(
    '. ',
  );
  const answer =
    g === 'speakers' ? code : g === 'gaps' ? terms.slice(2).join(' · ') : terms.join(' · ');
  return { g, i, title, code, terms, translations, prompt, tip, answer, voice };
}
export function alternatives(g, i, male = false, rand = Math.random) {
  const correct = cue(g, i, male).answer;
  const pool = [
    ...new Set(keyData[g].map((_, j) => (j === i ? correct : cue(g, j, male).answer))),
  ].filter((s) => s !== correct);
  const take = () => pool.splice(Math.floor(rand() * pool.length), 1)[0];
  const options = [take(), take()];
  options.splice(Math.floor(rand() * 3), 0, correct);
  return options;
}
export function studyText() {
  const lines = [
    'Mew Languages · Aptis · 408 mục',
    'Bản ôn tập ngày 14/12/2026. Mã và gợi nhớ được đối chiếu với các bài tự luyện. Từ khóa Anh – Việt do Mew tóm tắt.',
    'Học bằng thẻ tại https://mew-languages.im-trong-0113.chatgpt.site/#keys/memo',
    'Mã của bài luyện chỉ áp dụng cho đúng thứ tự lựa chọn. Với phần Nghe 14 và 16–17, dùng chuỗi ý thay cho chữ cái.',
    'Đối chiếu trên https://aptis.aixstores.com/home.html',
  ];
  for (const g of Object.keys(groups)) {
    lines.push('', groups[g], directions[g]);
    keyData[g].forEach((_, i) => {
      const c = cue(g, i);
      const raw = shuffledLetters(g)
        ? ''
        : g === 'speakers'
          ? 'Nữ trước ' + c.code + ' / Nam trước ' + swapVoice(c.code)
          : c.code;
      lines.push(
        [
          i + 1 + '. ' + c.title,
          raw,
          ['order', 'people'].includes(g) ? '' : c.terms.join(' · '),
          g === 'short' ? '' : c.translations.join(' · '),
          g === 'speakers'
            ? pictures[i] + ' ' + c.terms.map((t) => t[0].toUpperCase()).join('–')
            : g === 'headings'
              ? c.tip
              : '',
        ]
          .filter((v, n, a) => v && a.indexOf(v) === n)
          .join('  |  '),
      );
    });
  }
  lines.push(
    '',
    'MẸO VÀ BÀI MẪU DO MEW BIÊN SOẠN',
    ...guideText(),
    '',
    'PHỤ LỤC · LỜI GIẢI GỢI Ý GRAMMAR & VOCABULARY',
    solutionNote,
  );
  for (const { label, title, rows, notes, source } of solutions) {
    lines.push(
      '',
      label + ' · ' + title,
      'https://aptis.aixstores.com/' + source + '.html',
      ...rows.map((r, i) => 'Câu ' + rowLabels[i] + ' | ' + r.join(' · ')),
      ...notes,
    );
  }
  return lines.join('\n');
}
