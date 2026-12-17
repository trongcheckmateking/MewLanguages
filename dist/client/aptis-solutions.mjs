// Solved from the visible practice questions. No test submitted to obtain scores.
// Keep the words instead of option numbers. Some prompts allow more than one answer.
export const solutionNote =
  'Mew tự giải từ câu hỏi hiển thị trên Aptis Free ngày 14/12/2026. Chưa đối chiếu với kết quả sau khi nộp. Dấu * chỉ câu cần đọc chú thích. Đối chiếu theo nội dung nếu thứ tự phương án thay đổi.';
export const rowLabels = [
  '01–05',
  '06–10',
  '11–15',
  '16–20',
  '21–25',
  '26 · Gần nghĩa',
  '27 · Định nghĩa',
  '28 · Điền từ',
  '29 · Gần nghĩa',
  '30 · Ghép cụm',
];
const make = (title, notes, raw) => ({
  title,
  notes,
  rows: raw
    .trim()
    .split('\n')
    .map((r) => r.split('|')),
});
export const solutions = [
  make(
    'Trường học',
    [
      'Câu 11 dùng will complete. Nếu muốn nhấn mạnh hoàn tất trước hạn, dạng chuẩn là will have completed. Phương án will have complete thiếu đuôi -ed.',
      'Câu 20 dùng let khi thầy cô cho phép uống nước. Make đổi nghĩa thành bắt buộc.',
      'Câu 23 không có lựa chọn phù hợp sau It is. Viết lại thành “Teaching is a great passion of mine.”',
    ],
    `
were|easier|where|waking|whose
taken|has taught|is being studied|to do|went
will complete*|so|told|Unless|mustn’t
on|come|could|how|let*
listening|không mạo từ|đề lỗi*|will call|some
show|understand|inspire|command|make
learn|evaluate|review|tidy|communicate
curriculum|quiz|cooperation|textbook|puzzles
self-sufficient|satisfying|busy|technique|success
attire|bus|degree|room|exam`,
  ),
  make(
    'Sinh hoạt hằng ngày',
    [
      'Câu 14 chọn động từ số nhiều theo his friends, thành phần gần nhất sau nor. Câu 16 suy đoán việc đã xảy ra bằng must have + phân từ.',
      'Câu 30 có nhiều cách ghép. Ở đây dùng strong coffee, fast food và make progress. Fast asleep và strong evidence cũng là cụm tự nhiên.',
    ],
    `
have|goes|were|have lived|had
had finished|rains|in|to clean|shall we
used to play|for|best|are|to
have left|was taking|were|could|at
was sent|many|too|stole|otherwise
help|decline|start|fix|find
search|recycle|deliver|boil|whisper
passport|refund|forecast|helmet|deadline
mad|courageous|cautious|humorous|tiny
footprint|card|coffee*|food*|progress`,
  ),
  make(
    'Kể chuyện và trải nghiệm',
    [
      'Câu 13 chọn neither khi nói cả hai người đều vắng. Câu 21 giả định một việc quá khứ có hệ quả ở hiện tại.',
      'Câu 26 ghép fight với argue nếu nói về cãi nhau. Câu 30 đọc đầy đủ thành minimum wage, hard work, pay raise, thick accent và first class.',
    ],
    `
went|am taking|told|go|absolutely
had eaten|an|largest|Could|can’t
was written|enough|Neither*|on|is
which|will|since|got used|would
had asked|be travelling|should|the price is|let
hide|pull|argue*|hop|attempt
lend|babysit|dive|wrap|budget
skip|garden|afford|noisy|tricky
sleepy|distant|disorganized|simple|complex
wage|work|raise|accent|class`,
  ),
  make(
    'Gia đình và trường lớp',
    [
      'Câu 6 dùng go off để nói đồ ăn đã hỏng. Câu 7 học cả cụm cut down on. Câu 20 và 23 dùng V-ing sau mind và suggest.',
      'Câu 30 ghép business card khi muốn nói danh thiếp. Business opportunity cũng dùng được với nghĩa cơ hội kinh doanh.',
    ],
    `
have to|any|They’re|couldn’t|but
off|on|which|used to|am going
smaller|moved|speak|When|However
was making|Isn’t|had|to go|waiting
haven’t seen|the|going|was cut|shouldn’t
prohibit|provide|aid|scrap|hate
buy|persuade|postpone|vanish|withdraw
forbidden|ceilings|stamp|rumour|curious
relaxed|rich|weird|idea|gadget
hunt|habit|card*|talk|friendly`,
  ),
  make(
    'Thói quen và sự kiện',
    [
      'Câu 6 dùng although để nối hai mệnh đề sau dấu phẩy. Câu 22 chọn is being nếu buổi phát đang diễn ra. Cách viết tự nhiên là is being broadcast.',
      'Câu 27 chọn decide theo danh sách, nhưng select sát nghĩa choose hơn. Câu 28 ô 4 có thể dùng rewarding để khen buổi diễn. Không có lựa chọn thật tự nhiên sau absolutely.',
    ],
    `
goes|were|used to|shouldn’t|không mạo từ
although*|had sent|is going to|any|told
such|much|aren’t|absolutely|was watching
should|would|what|waiting|to help
must|is being*|after|already|on
disagree|exchange|fall|possess|happen
improve|decide*|earn|assist|employ
muddy|boring|messy|rewarding*|luxurious
run|influence|see|use|hide
price|value|family|rafting|jewels`,
  ),
  make(
    'Du lịch',
    [
      'Câu 11 có to trong look forward to nhưng sau đó là V-ing. Câu 22 dùng hiện tại đơn sau as soon as khi nói về tương lai.',
      'Câu 28 gợi ý passport ở ô 1 và visa ở ô 4 để không lặp từ. Câu 30 có thể ghép travel insurance, travel agency hoặc travel budget tùy ý định.',
    ],
    `
had|has been|was built|whose|used to
must|narrower|had|The|have you
seeing|will be flying|had told|much|must be
for|fill in|have been studying|rains|the worst
must|get|are|could|therefore
schedule|lodging|keepsake|trip|baggage
passport|currency|guide|accommodation|cancel
passport*|book|luggage|visa*|overview
tired|stunning|packed|cheap|isolated
route|transport|heritage|insurance*|attraction`,
  ),
  make(
    'Sức khỏe',
    [
      'Câu 10 giả định về quá khứ để giải thích cảm giác bây giờ. Câu 14 dùng fewer với calories vì đếm được.',
      'Câu 17 theo phương án cho sẵn, cách tự nhiên hơn là is planning to run. Câu 26 ghép theo nghĩa gần nhất. Treat là điều trị, cure hàm ý chữa khỏi. Câu 30 cũng có thể ghép mental wellbeing và chronic condition.',
    ],
    `
will have practised|drank|goes|was examined|since
gets|gave up|Have|so|had slept
should be|who|waking|fewer|had
some|is planning*|shouldn’t|had|cleaner
just|will|to|prefer|for
exhaustion|heal|identify|avoid|cure*
recover|diet|examine|medicine|exercise
prescription|exercise|diet|injury|hydrated
drained|lively|healthy|frail|relaxed
diet|fitness|health*|system|pain*`,
  ),
  make(
    'Công nghệ',
    [
      'Câu 15 dùng was để nói trạng thái đã cài xong, had cũng có thể dùng khi phần mềm tự cài. Câu 17 thường viết is planning to launch. Câu 18 chọn mustn’t cho quy định cấm và shouldn’t cho lời khuyên.',
      'Câu 26 chọn secure theo nghĩa gần nhất với encrypt. Câu 28 có phương án backup, nhưng động từ chuẩn viết tách thành back up. Câu 29 compact chỉ kích thước nhỏ, gần nhất với portable trong danh sách. Câu 30 cũng có thể ghép wireless connection và data breach.',
    ],
    `
will have transformed|goes|is used|had forgotten|for
becomes|upgraded|Have|so|had kept
should be|who|typing on|less|was*
some|is planning*|mustn’t*|had|faster
just|will|to|prefer|for
send|secure*|recover|surf|communicate
download|upload|uninstall|router|malware
backup*|breach|password|traffic|connection
dependable|obsolete|effective|compact*|protected
media|intelligence|footprint|network*|storage*`,
  ),
  make(
    'Môi trường',
    [
      'Câu 10 dùng had planted khi giả định trước đây đã trồng cây. Câu 14 dùng less với rainfall vì không đếm được. Câu 17 thường viết is planning to build.',
      'Câu 18 chọn mustn’t nếu là nội quy, shouldn’t nếu là lời khuyên. Câu 26 và 29 ghép sustainable với renewable theo danh sách. Hai từ này khác nghĩa, lần lượt là bền vững và có thể tái tạo. Câu 30 có thể ghép carbon emissions hoặc carbon footprint.',
    ],
    `
will have risen|used|has been protected|had flooded|since
continues|introduced|Have|so|had planted*
should be|whose|seeing|less|had
some|is planning*|mustn’t*|had|drier
just|will|to|prefer|for
preserve|contaminate|vanished|renewable*|environment
conserve|habitat|emissions|restore|extinct
emissions|deforestation|extinct|sustainable|drought
poisonous|threatened|plentiful|delicate|sustainable*
resources|change|energy|species|footprint*`,
  ),
  make(
    'Ẩm thực',
    [
      'Câu 10 dùng bought cho giả định hiện tại, had bought nếu đang nói về lần đi chợ trước. Câu 17 thường viết is planning to open. Câu 18 dùng shouldn’t để khuyên, mustn’t để cấm.',
      'Câu 26 ghép simmer với boil theo lựa chọn gần nhất, nhưng simmer là đun liu riu. Roast và bake đều có thể dùng lò. Câu 30 đọc liền balanced diet, home-cooked meal, fine dining, fast food và organic produce.',
    ],
    `
will have prepared|added|has been used|had burned|since
simmer|tried|Have|so|bought*
should be|whose|cooking|less|had
some|is planning*|shouldn’t*|had|cheaper
just|will|to|prefer|for
boil*|decorate|mix|flavor|bake*
chop|bake|blend|marinate|steam
chop|simmer|garnish|marinate|grate
tasty|flavorless|crisp|hot|creamy
diet|meal|dining|food|produce`,
  ),
].map((s, i) => ({
  ...s,
  label: (i < 5 ? 'Bộ đề ' : 'Grammar Test ') + ((i % 5) + 1),
  source: 'grammar_' + (i < 5 ? 'key' : 'test') + '00' + ((i % 5) + 1),
}));
