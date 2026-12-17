// Original paired questions on one situation. Canonical choice 0 is shuffled
// for display. Keep stable IDs across edits, issuing new IDs for new material.
const scenes = {
  t0: [
    'Đơn hàng đầu tiên',
    'We need six blue pens for the front desk. Leave them in the red box.',
    [
      'How many pens do we need?',
      'Six',
      'Two',
      'Ten',
      'Six là sáu. Con số này đứng ngay trước blue pens.',
    ],
    [
      'What is red?',
      'The box',
      'The desk',
      'The pens',
      'Red bổ nghĩa cho box. Những chiếc bút có màu xanh.',
    ],
  ],
  t200: [
    'Một bưu kiện thất lạc',
    'The courier left your parcel with the guard because the mailroom was closed. Please bring your staff card when you collect it.',
    [
      'Where should you pick up the parcel?',
      'At the security desk',
      'At the post office',
      'In the mailroom',
      'With the guard cho biết bảo vệ đang giữ bưu kiện. Phòng thư đã đóng.',
    ],
    [
      'Which item must you show?',
      'An employee ID',
      'A receipt',
      'A business card',
      'Staff card là thẻ nhân viên, tương đương employee ID.',
    ],
  ],
  t400: [
    'Tách hóa đơn',
    'A receipt for the entire meal is acceptable. However, the company reimburses only the cost of food. Please circle all beverages before submitting the receipt.',
    [
      'Which purchase qualifies for reimbursement?',
      'A vegetable sandwich',
      'A cup of tea',
      'A bottle of water',
      'Only the cost of food giới hạn khoản chi được hoàn. Hai lựa chọn còn lại đều là đồ uống.',
    ],
    [
      'Why must some items be circled?',
      'To identify excluded costs',
      'To request a second receipt',
      'To indicate a dietary preference',
      'Phải khoanh đồ uống để kế toán loại chúng khỏi số tiền hoàn.',
    ],
  ],
  t600: [
    'Hẹn giao máy in',
    'Installation is included, provided that a power outlet is already in place. If our engineer has to return because the site is unprepared, a second visit will be billed separately.',
    [
      'Which condition is attached to the offer?',
      'An outlet must be ready',
      'The client must collect the printer',
      'The engineer must supply wiring',
      'Provided that đưa ra điều kiện. Ổ điện phải có sẵn khi kỹ sư đến.',
    ],
    [
      'What expense could preparation prevent?',
      'An additional call-out fee',
      'A monthly maintenance charge',
      'The cost of the printer itself',
      'A second visit will be billed separately là khoản phí gọi kỹ sư đến lần nữa.',
    ],
  ],
  t800: [
    'Đọc kỹ điều khoản',
    'The supplier waived the usual deposit in light of our payment record. This concession is confined to the pilot order and is without prejudice to the payment terms of any subsequent contract.',
    [
      'What prompted the concession?',
      'The buyer’s history of settling invoices',
      'A reduction in the order quantity',
      'A competing bid',
      'In light of our payment record cho biết nhà cung cấp đã cân nhắc lịch sử thanh toán.',
    ],
    [
      'What does the writer imply about future orders?',
      'A deposit may still be required',
      'The pilot fixes all future terms',
      'Every deposit will be refunded',
      'Confined to the pilot order giới hạn ưu đãi ở đơn thử. Các hợp đồng sau vẫn có điều khoản riêng.',
    ],
  ],
  a1: [
    'Ai lấy ghế của Mew?',
    'My cat is on my chair. I am on the floor. We are both happy.',
    [
      'Where is the speaker?',
      'On the floor',
      'On the chair',
      'Outside',
      'I là người kể. My cat mới là chủ nhân tạm thời của chiếc ghế.',
    ],
    [
      'Choose the missing word. My cat ___ happy.',
      'is',
      'are',
      'am',
      'My cat là chủ ngữ số ít ngôi thứ ba, đi với is.',
    ],
  ],
  a2: [
    'Hẹn ở quán cà phê',
    'Hi Ben! I missed the bus, so I’ll be ten minutes late. Could you order a hot chocolate for me? I’ll pay you back.',
    [
      'Why is the writer late?',
      'The bus left without them',
      'The café is closed',
      'They lost their wallet',
      'Missed the bus nghĩa là lỡ xe buýt. Từ so nối nguyên nhân với kết quả.',
    ],
    [
      'Which reply accepts the request?',
      'Sure, I’ll get you one.',
      'Sorry, I can’t order for you.',
      'No, I’m leaving now.',
      'Sure thể hiện đồng ý. One thay cho a hot chocolate để tránh lặp từ.',
    ],
  ],
  b1: [
    'Câu lạc bộ sách',
    'I nearly left the club after the first meeting. Everyone had read the novel except me. Then Jo lent me her copy, and now I run the discussion group.',
    [
      'What happened first?',
      'The writer considered quitting',
      'Jo lent the writer a book',
      'The writer led a discussion',
      'Nearly left cho biết người viết đã định rời đi. Then và now đánh dấu hai sự kiện sau.',
    ],
    [
      'Which sentence has the same meaning as “Jo lent me her copy”?',
      'I borrowed a book from Jo.',
      'Jo borrowed a book from me.',
      'I bought a book for Jo.',
      'Lend là cho mượn. Khi đổi sang phía người nhận, dùng borrow something from someone.',
    ],
  ],
  b2: [
    'Góp ý cho ban tổ chức',
    'While the workshops have been well received, several members who work shifts say that the timetable rules them out. Would the committee consider alternating between mornings and evenings?',
    [
      'What is the main concern?',
      'Access for people with changing work hours',
      'A shortage of qualified teachers',
      'The cost of membership',
      'Work shifts là làm việc theo ca. Rules them out cho thấy lịch hiện tại khiến họ khó tham gia.',
    ],
    [
      'Which closing best matches the tone of this request?',
      'I would welcome your thoughts on this proposal.',
      'Fix it by tomorrow, will you?',
      'Anyway, see you around!',
      'Would the committee consider là cách đề xuất lịch sự, phù hợp với lời mời phản hồi trang trọng.',
    ],
  ],
  c1: [
    'Một kết luận hơi vội',
    'It is tempting to credit the surge in attendance to our new speaker series. Yet free transport was introduced in the very same week. The figures are encouraging, if hardly conclusive.',
    [
      'What reservation does the writer express?',
      'Two simultaneous changes make attribution difficult',
      'Attendance figures have been falsified',
      'Transport had no effect whatsoever',
      'Hai thay đổi diễn ra cùng lúc nên khó tách riêng tác động của chuỗi diễn giả.',
    ],
    [
      'How does “if hardly conclusive” modify the claim?',
      'It qualifies the positive assessment',
      'It establishes a necessary condition for attendance',
      'It withdraws the attendance figures',
      'Ở đây if mang sắc thái nhượng bộ, gần với although. Tín hiệu tích cực vẫn chưa đủ để kết luận.',
    ],
  ],
  1: [
    'Bát cơm của ai?',
    '我有一只猫。它叫小白。它喜欢吃鱼。',
    [
      '这只猫叫什么名字？',
      '小白',
      '小明',
      '小王',
      '它叫小白 (tā jiào Xiǎobái) có nghĩa là nó tên Tiểu Bạch.',
    ],
    ['Mèo thích ăn gì?', '鱼', '米饭', '苹果', '鱼 (yú) là cá. 喜欢吃鱼 nghĩa là thích ăn cá.'],
  ],
  2: [
    'Cơn mưa nhỏ',
    '今天下雨了。我不想骑自行车去学校，想坐公共汽车去。',
    [
      'Bạn ấy muốn đến trường bằng gì?',
      '公共汽车',
      '自行车',
      '出租车',
      '不想 phủ định phương án xe đạp, còn 想坐公共汽车 là muốn đi xe buýt.',
    ],
    [
      'Điền từ vào câu. 因为今天下雨，___ 我想坐车。',
      '所以',
      '但是',
      '或者',
      '因为…所以… (yīnwèi…suǒyǐ…) nối nguyên nhân với kết quả.',
    ],
  ],
  3: [
    'Đón bạn ở ga',
    '姐姐的火车本来下午三点到，后来晚了半个小时。我两点半就到车站了。',
    [
      'Tàu thực tế đến lúc nào?',
      '三点半',
      '两点半',
      '三点',
      '本来 cho biết giờ dự kiến. 晚了半个小时 nghĩa là muộn nửa tiếng.',
    ],
    [
      'Người kể đã đợi bao lâu đến khi tàu tới?',
      '一个小时',
      '半个小时',
      '两个小时',
      'Từ 两点半 đến 三点半 là tròn một giờ. 就 nhấn mạnh người kể đã tới sớm.',
    ],
  ],
  4: [
    'Góc đổi sách',
    '这家书店每周六都举办旧书交换活动。只要带来两本旧书，就能从书架上选一本带走，不用另外付钱。',
    [
      'Điều kiện đổi sách là gì?',
      '带来两本旧书',
      '买一本新书',
      '先交报名费',
      '只要…就… cho biết chỉ cần mang hai cuốn cũ là đủ điều kiện.',
    ],
    [
      '不用另外付钱 nghĩa là gì?',
      'Không cần trả thêm tiền',
      'Phải đặt cọc trước',
      'Chỉ nhận tiền mặt',
      '另外 là thêm, ngoài ra. 不用 phủ định việc phải trả thêm tiền.',
    ],
  ],
  5: [
    'Thử làm việc từ xa',
    '公司原以为远程办公会降低效率。试行三个月后，项目反而提前完成了。不过，新员工普遍反映，他们很难及时得到指导。',
    [
      'Điều gì trái với dự đoán ban đầu?',
      '项目提前完成了',
      '员工纷纷辞职了',
      '试行期被取消了',
      '反而 đánh dấu kết quả ngược dự đoán. Dự án đã hoàn thành sớm.',
    ],
    [
      'Biện pháp nào giải quyết đúng vướng mắc còn lại?',
      '为新人安排定期答疑',
      '取消所有培训',
      '延长项目期限',
      '很难及时得到指导 là khó được chỉ dẫn kịp thời. Buổi giải đáp định kỳ hỗ trợ trực tiếp nhân viên mới.',
    ],
  ],
  6: [
    'Đo sức sống thư viện',
    '若仅以借阅量衡量图书馆的价值，许多看似冷清的分馆恐怕都难逃关门的命运。然而，它们为附近居民提供的那片安静的自习空间，恰恰是统计表上看不见的。',
    [
      'Tác giả phê bình cách đánh giá nào?',
      '把借阅量当作唯一标准',
      '关注居民的自习需求',
      '保留社区分馆',
      '仅以 và 然而 đối chiếu một chỉ số hẹp với lợi ích rộng hơn của không gian tự học.',
    ],
    [
      '恐怕 có tác dụng gì ở đây?',
      'Đưa ra dự đoán có phần lo ngại',
      'Xác nhận việc đóng cửa đã diễn ra',
      'Yêu cầu người đọc đóng cửa',
      '恐怕 đi với hệ quả của một giả định, thể hiện phỏng đoán đáng lo.',
    ],
  ],
  '7-9': [
    'Lập luận về phố cổ',
    '老街的修缮若一味追求整齐划一，难免落入千街一面的窠臼。与其把居民迁出后再请演员重现市井生活，不如给原有的小店留一条生路。',
    [
      '主张最接近哪一项？',
      '让现有商户继续经营以延续街区特色',
      '将老街全部改造成露天剧场',
      '停止任何形式的建筑修缮',
      '与其…不如… đặt trọng tâm ở vế sau. Tác giả ưu tiên duy trì sinh hoạt thực của phố.',
    ],
    [
      '“千街一面”在这里指什么？',
      '不同街区失去了各自的辨识度',
      '每一条街都保留了历史风貌',
      '居民对修缮方案意见一致',
      '整齐划一 và 窠臼 cùng gợi sự rập khuôn, khiến các khu phố trông giống hệt nhau.',
    ],
  ],
  n5: [
    'Bữa sáng của Mew',
    'あさ、パンをたべます。コーヒーはのみません。みずをのみます。',
    [
      'Người kể uống gì?',
      'みず',
      'コーヒー',
      'おちゃ',
      'みず là nước. Đuôi ません ở câu trước cho biết người kể không uống cà phê.',
    ],
    [
      'Điền trợ từ. パン___たべます。',
      'を',
      'に',
      'で',
      'を đánh dấu tân ngữ trực tiếp của động từ たべます (ăn).',
    ],
  ],
  n4: [
    'Lời nhắn ở cửa',
    '今日は帰りが遅くなるので、先にご飯を食べてください。ねこにはもうご飯をあげました。',
    [
      'Người nhận lời nhắn cần làm gì?',
      '先に食べる',
      '帰るまで待つ',
      'ねこにもう一度ご飯をあげる',
      '先に (さきに) nghĩa là trước. Người viết nhờ cả nhà ăn trước.',
    ],
    [
      'Vì sao chú mèo không cần thêm bữa nữa?',
      'もう食事をもらったから',
      'まだ帰っていないから',
      'ご飯が好きではないから',
      'もう…ました diễn tả việc đã hoàn tất. Mew xin bữa hai cũng đừng vội tin nhé.',
    ],
  ],
  n3: [
    'Mượn ô ở ga',
    '駅で傘を借りた。借りた駅でなくても、同じマークのある駅なら、どこで返してもいいそうだ。',
    [
      'Có thể trả ô ở đâu?',
      '同じ印のある駅',
      '借りた駅だけ',
      'どのコンビニでも',
      'なら đặt điều kiện là ga có cùng biểu tượng. Không bắt buộc trở lại ga ban đầu.',
    ],
    [
      'いいそうだ thể hiện điều gì?',
      'Người nói thuật lại thông tin',
      'Trời có vẻ sắp mưa',
      'Người nói ra lệnh trả ô',
      'Thể thông thường đi với そうだ cho biết thông tin được nghe lại. Dạng chỉ vẻ ngoài của いい là よさそうだ.',
    ],
  ],
  n2: [
    'Đổi lịch triển lãm',
    '会場の都合により、展示会の開始を一週間延期します。なお、すでにお持ちの入場券は、日付にかかわらずそのままご利用いただけます。',
    [
      'Người đã có vé cần làm gì?',
      '今の券で入場する',
      '必ず券を交換する',
      'もう一枚購入する',
      'そのまま là giữ nguyên hiện trạng. Vé đã mua vẫn có giá trị.',
    ],
    [
      '日付にかかわらず gần nghĩa nhất với cụm nào?',
      '日付を問わず',
      '日付に応じて',
      '日付に限って',
      'にかかわらず và を問わず đều mang nghĩa bất kể ngày ghi trên vé.',
    ],
  ],
  n1: [
    'Giữa hai bản dịch',
    '逐語訳が原文に忠実だとは限らない。あえて一語を補うことで、原文の読者には説明するまでもない含意が、ようやく訳文の読者にも伝わることがある。',
    [
      '筆者が一語を補う目的は何か。',
      '読み手の前提知識の差を埋めるため',
      '原文の曖昧さをすべて取り除くため',
      '訳文を原文より格調高くするため',
      '原文の読者には説明するまでもない cho thấy có hàm ý người đọc bản gốc vốn đã hiểu.',
    ],
    [
      '「とは限らない」の働きはどれか。',
      '一般的な見方に例外を認める',
      '逐語訳を全面的に否定する',
      '忠実な翻訳を義務づける',
      'とは限らない nghĩa là không nhất thiết. Tác giả chỉ giới hạn phạm vi của nhận định.',
    ],
  ],
  ch0: [
    'Mã nhảy qua hàng rào',
    'Ở thế xuất phát, Trắng đi trước. Mew muốn phát triển mã g1 mà chưa đẩy tốt.',
    [
      'Mã g1 có thể đến ô nào ngay?',
      'f3',
      'g3',
      'e2',
      'Mã đi hình chữ L và nhảy qua quân. Ô e2 còn tốt trắng, g3 lại nằm thẳng phía trước.',
    ],
    [
      'Sau khi mã đến f3, ô trung tâm nào được mã bảo vệ?',
      'd4',
      'e4',
      'd5',
      'Từ f3 sang trái hai cột và lên một hàng là d4. Tốt d2 sau này có thể tiến lên đó.',
    ],
  ],
  ch1: [
    'Một nước, hai mục tiêu',
    'Trắng có vua a1 và mã e5. Đen có vua h8 và xe d8. Không còn quân nào khác. Trắng đi.',
    [
      'Nước nào vừa chiếu vua vừa tấn công xe?',
      'Nf7+',
      'Nc6',
      'Ng6+',
      'Từ f7, mã khống chế cả h8 lẫn d8. Đen phải dời vua, sau đó mã có thể ăn xe trên d8.',
    ],
    [
      'Tên của đòn tấn công đồng thời hai quân là gì?',
      'Đòn chĩa đôi',
      'Đòn ghim',
      'Nhập thành',
      'Mã có thể tấn công nhiều mục tiêu cùng lúc. Khi một trong hai là vua, đối phương phải xử lý nước chiếu.',
    ],
  ],
  ch2: [
    'Đường đua phong cấp',
    'Trắng có vua a1 và tốt e6. Đen chỉ còn vua h6. Trắng đi và tốt tiến về hàng 8.',
    [
      'Nước nào giúp tốt về đích nhanh nhất?',
      'e7',
      'Kb2',
      'Ka2',
      'Sau e7, vua đen chỉ có thể đến cột g trong một nước, chưa thể kiểm soát e8.',
    ],
    [
      'Sau 1.e7 Kg7, nước nào cho Trắng một hậu ngay?',
      'e8=Q',
      'e8=N',
      'e8=R',
      'Ký hiệu Q là hậu, N là mã, R là xe. Hậu và vua có thể chiếu hết vua đơn độc.',
    ],
  ],
};
export function caseStudy(track, level) {
  const [title, context, ...questions] = scenes[level];
  return {
    title,
    context,
    items: questions.map(([prompt, a, b, c, explanation], i) => ({
      id: 'mew-' + level + '-' + (i + 1),
      version: 1,
      track,
      level,
      prompt,
      choices: [a, b, c],
      answer: 0,
      explanation,
    })),
  };
}
import { initial, square, legal, play, code } from './chess-engine.mjs';

// The second prompt in the endgame starts two plies further along.
export function sceneBoard(level, second = false) {
  let s = initial();
  if (level !== 'ch0') {
    const setup =
      level === 'ch1' ? { a1: 'K', e5: 'N', d8: 'r', h8: 'k' } : { a1: 'K', e6: 'P', h6: 'k' };
    s = { ...s, rights: '', board: s.board.map((_, i) => setup[square(i)] || '.') };
  }
  const moves = level === 'ch0' ? ['g1f3'] : level === 'ch2' ? ['e6e7', 'h6g7'] : [];
  if (second)
    for (const move of moves)
      s = play(
        s,
        legal(s).find((m) => code(m) === move),
      );
  return s;
}
