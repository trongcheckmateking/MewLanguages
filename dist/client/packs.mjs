import { extraPacks } from './extra-packs.mjs';
// Stable IDs keep saved attempts aligned. Change the ID when reordering questions.
function lesson(track, level, title, label, voice, questions) {
  return {
    track,
    level,
    title,
    label,
    voice,
    questions: questions.map(([text, ask, answers, right, why, reading]) => ({
      text,
      ask,
      answers,
      right,
      why,
      reading,
    })),
  };
}

export const packs = {
  office: lesson('toeic', 't0', 'Ngày đầu đi làm', 'TOEIC · 0 – 200', 'en-US', [
    [
      'Please sign in at the front desk.',
      'Bạn cần làm gì ở quầy lễ tân?',
      ['Nhận bưu kiện', 'Đăng ký khi đến', 'Trả phòng'],
      1,
      '“Sign in” là ghi tên khi đến. “Front desk” là quầy lễ tân.',
    ],
    [
      'Your badge is in the blue envelope.',
      'Thẻ nhân viên nằm ở đâu?',
      ['Trong phong bì xanh', 'Trên bàn làm việc', 'Trong túi áo'],
      0,
      '“Badge” là thẻ đeo. “In the blue envelope” cho biết vị trí.',
    ],
    [
      'The staff meeting starts at a quarter past nine.',
      'Cuộc họp bắt đầu lúc mấy giờ?',
      ['8 giờ 45', '9 giờ 45', '9 giờ 15'],
      2,
      '“A quarter” là 15 phút. “Past nine” nghĩa là sau 9 giờ.',
    ],
    [
      'Please bring your laptop, but leave the charger here.',
      'Bạn nên mang theo gì?',
      ['Cả máy tính và sạc', 'Chỉ máy tính xách tay', 'Chỉ bộ sạc'],
      1,
      '“Bring” là mang theo, còn “leave … here” là để lại đây.',
    ],
    [
      'The printer is out of paper.',
      'Máy in gặp vấn đề gì?',
      ['Hết giấy', 'Mất điện', 'Kẹt mực'],
      0,
      '“Out of” đi cùng vật tư diễn tả tình trạng đã dùng hết.',
    ],
  ]),
  club: lesson('aptis', 'b1', 'Một lời mời cuối tuần', 'Aptis · B1', 'en-GB', [
    [
      'I was wondering if you could help with the book fair.',
      'Người nói muốn làm gì?',
      ['Từ chối lời mời', 'Đổi địa điểm hội sách', 'Nhờ giúp đỡ một cách lịch sự'],
      2,
      'Cấu trúc “I was wondering if you could …” giúp lời nhờ nhẹ nhàng hơn.',
    ],
    [
      'I would love to, but I have a shift that morning.',
      'Người nhận đang làm gì?',
      ['Khéo léo từ chối', 'Xác nhận tham gia', 'Xin nghỉ ca'],
      0,
      'Sau “but” là lý do người nói khó nhận lời.',
    ],
    [
      'How about coming along after lunch instead?',
      '“Instead” báo hiệu điều gì?',
      ['Lời cảnh báo', 'Một phương án thay thế', 'Lời xin lỗi'],
      1,
      'Họ đề xuất buổi chiều thay cho buổi sáng.',
    ],
    [
      'That works for me. Shall I bring anything?',
      'Chọn câu trả lời tự nhiên nhất.',
      ['I agree with that time.', 'No, we have everything we need.', 'I went there last year.'],
      1,
      '“Shall I bring anything?” hỏi có cần mang gì theo hay không.',
    ],
    [
      'I am looking forward to ___ everyone again.',
      'Chọn dạng đúng của động từ.',
      ['meet', 'met', 'meeting'],
      2,
      '“To” trong “look forward to” là giới từ. Sau đó dùng danh từ hoặc V-ing.',
    ],
  ]),
  nuance: lesson('aptis', 'c1', 'Đọc giữa những dòng chữ', 'Aptis · C1', 'en-GB', [
    [
      'Attendance rose, albeit at a slower rate than anticipated.',
      'What does “albeit” introduce?',
      ['A qualification', 'A result', 'A prediction'],
      0,
      '“Albeit” đưa vào một ý nhượng bộ. Số người tham dự tăng, nhưng chậm hơn dự kiến.',
    ],
    [
      'The findings are by no means conclusive.',
      'Which statement preserves the meaning?',
      [
        'The findings settle the matter.',
        'There is no evidence at all.',
        'The evidence does not settle the matter.',
      ],
      2,
      '“By no means conclusive” bác bỏ tính kết luận của chứng cứ, vẫn thừa nhận có chứng cứ.',
    ],
    [
      'Had the survey included commuters, the outcome might have differed.',
      'What is implied about the survey?',
      ['Only commuters answered.', 'Commuters were left out.', 'The survey is still open.'],
      1,
      '“Had … included” đảo ngữ cho điều kiện trái với điều đã xảy ra trong quá khứ.',
    ],
    [
      'The proposal is viable, provided that costs are capped.',
      'Which condition matters?',
      ['A ceiling on expenditure', 'A rise in revenue', 'A delay in delivery'],
      0,
      '“Capped” nghĩa là đặt mức trần. “Provided that” nêu điều kiện bắt buộc.',
    ],
    [
      'I would be reluctant to endorse the scheme outright.',
      'Which paraphrase best captures the tone?',
      [
        'I reject the whole scheme.',
        'I welcome it unconditionally.',
        'I have reservations about giving it full support.',
      ],
      2,
      'Người nói còn dè dặt. “Outright” ở đây là hoàn toàn, không kèm điều kiện.',
    ],
  ]),
  cafe: lesson('hsk', '1', 'Gặp nhau ở quán trà', 'HSK 1', 'zh-CN', [
    [
      '你好！',
      'Chọn lời chào tương ứng.',
      ['Cảm ơn!', 'Xin chào!', 'Tạm biệt!'],
      1,
      '你 là bạn, 好 là tốt. 你好 là lời chào thông dụng.',
      'Nǐ hǎo!',
    ],
    [
      '你喝茶吗？',
      'Người nói đang hỏi gì?',
      ['Bạn uống trà không?', 'Bạn thích ăn gì?', 'Bạn mua bao nhiêu?'],
      0,
      '喝 là uống, 茶 là trà. 吗 biến câu kể thành câu hỏi có hoặc không.',
      'Nǐ hē chá ma?',
    ],
    [
      '我要一杯水。',
      'Người nói muốn gì?',
      ['Một tách trà', 'Hai cốc nước', 'Một cốc nước'],
      2,
      '一杯水 là một cốc nước. 杯 là lượng từ chỉ cốc.',
      'Wǒ yào yì bēi shuǐ.',
    ],
    [
      '多少钱？',
      'Bạn vừa hỏi về điều gì?',
      ['Thời gian', 'Giá tiền', 'Tên người'],
      1,
      '多少 là bao nhiêu, 钱 là tiền. Ghép lại để hỏi giá.',
      'Duōshao qián?',
    ],
    [
      '谢谢！',
      'Chọn câu đáp lại tự nhiên.',
      ['不客气。', '我喝茶。', '早上好。'],
      0,
      '不客气 (bú kèqi) nghĩa là không có gì, thường dùng đáp lại 谢谢.',
      'Xièxie!',
    ],
  ]),
  tokyo: lesson('jlpt', 'n5', 'Buổi sáng ở Tokyo', 'JLPT N5', 'ja-JP', [
    [
      'おはようございます。',
      'Lời chào này dùng vào lúc nào?',
      ['Buổi tối', 'Trước khi ngủ', 'Buổi sáng'],
      2,
      'Đây là cách chào buổi sáng lịch sự. Nói với bạn thân có thể dùng おはよう.',
      'Ohayō gozaimasu.',
    ],
    [
      '七時に起きます。',
      'Người nói thức dậy lúc mấy giờ?',
      ['7 giờ', '8 giờ', '9 giờ'],
      0,
      '七時 là 7 giờ, に đánh dấu thời điểm, 起きます là thức dậy.',
      'しちじに おきます。',
    ],
    [
      'パンを食べます。',
      'Chọn nghĩa đúng.',
      ['Tôi mua bánh mì.', 'Tôi ăn bánh mì.', 'Tôi nướng bánh mì.'],
      1,
      'パン là bánh mì. を đánh dấu đối tượng của hành động 食べます.',
      'パンを たべます。',
    ],
    [
      '電車で学校に行きます。',
      'Người nói đến trường bằng cách nào?',
      ['Đi xe buýt', 'Đi bộ', 'Đi tàu điện'],
      2,
      '電車 là tàu điện. Trợ từ で ở đây chỉ phương tiện.',
      'でんしゃで がっこうに いきます。',
    ],
    [
      '友達と勉強します。',
      'Người nói học cùng ai?',
      ['Thầy giáo', 'Bạn bè', 'Anh trai'],
      1,
      '友達 là bạn bè. と sau danh từ chỉ người cùng thực hiện hành động.',
      'ともだちと べんきょうします。',
    ],
  ]),
};

Object.assign(packs, extraPacks(lesson));

// Piece-movement exercises use isolated pieces, not a tournament game.
const moves = [
  [
    'R',
    'd2',
    'h2 b2 f5',
    'c2',
    'Xe',
    'Xe đi theo hàng ngang hoặc cột dọc.',
    'Đi ngang từ d2 đến h2. Quân chắn ở c2 chỉ cản phía trái.',
  ],
  [
    'B',
    'c1',
    'g5 a3 f5',
    'b2',
    'Tượng',
    'Tượng luôn ở trên các ô cùng màu khi đi chéo.',
    'Từ c1 đi chéo qua d2, e3, f4 rồi đến g5.',
  ],
  [
    'N',
    'd4',
    'f5 c5 f6',
    'e4',
    'Mã',
    'Mã đi theo hình chữ L và có thể nhảy qua quân khác.',
    'Từ d4 qua hai cột sang phải và lên một hàng là f5.',
  ],
  [
    'Q',
    'b3',
    'f7 b7 d4',
    'b5',
    'Hậu',
    'Hậu đi ngang, dọc hoặc chéo, không nhảy qua quân.',
    'Đường chéo b3, c4, d5, e6, f7 thông suốt.',
  ],
  [
    'K',
    'e1',
    'd2 g3 b4',
    'f1',
    'Vua',
    'Vua đi một ô theo mọi hướng đến nơi an toàn.',
    'Sau khi vua đi từ e1 đến d2, cả hai tốt đen còn lại đều không tấn công d2.',
  ],
  [
    'P',
    'e4',
    'd5 e6 f4',
    'e5',
    'Tốt',
    'Tốt trắng bắt chéo lên một ô.',
    'Tốt e4 bắt chéo đến d5. Nó không thể tiến thẳng khi e5 bị chặn.',
  ],
];
const tactics = [
  [
    'N',
    'e5',
    'd7 g7 d4',
    'e6',
    'Mã',
    'Tìm nước bắt quân khi đường thẳng bị chặn.',
    'Từ e5, đi lên hai hàng và sang trái một cột. Mã nhảy qua quân chắn.',
  ],
  [
    'B',
    'f1',
    'b5 h3 e3',
    'g2',
    'Tượng',
    'Tìm quân có thể bắt trên đường chéo dài.',
    'Đi theo đường f1, e2, d3, c4, b5. Tượng vẫn ở ô sáng.',
  ],
  [
    'R',
    'a7',
    'a2 g7 b3',
    'd7',
    'Xe',
    'Tìm hướng có thể đi khi một bên bị chắn.',
    'Cột a thông từ a7 đến a2, không cần vượt qua quân chắn ở d7.',
  ],
  [
    'Q',
    'f6',
    'd4 f2 c4',
    'f5',
    'Hậu',
    'Chọn đường chéo khi cột f bị chắn.',
    'Hậu đi chéo qua e5 rồi bắt tốt ở d4.',
  ],
  [
    'P',
    'h5',
    'g6 h7 f5',
    'h6',
    'Tốt',
    'Tốt ở biên chỉ có một hướng bắt chéo.',
    'Từ h5, tốt trắng bắt chéo sang trái tại g6.',
  ],
];
function puzzles(title, items) {
  return {
    track: 'chess',
    level: 'basic',
    title,
    label: 'Cờ vua · Nhập môn',
    questions: items.map(([piece, from, to, block, text, ask, why]) => ({
      piece,
      from,
      block,
      text,
      ask,
      why,
      targets: to.split(' '),
      right: to.split(' ')[0],
    })),
  };
}
packs.pieces = puzzles('Cách đi của 6 quân cờ', moves);
packs.capture = puzzles('Bắt quân trong một nước', tactics);

export function mark(id, answers) {
  const pack = packs[id];
  return answers.reduce((score, a, i) => score + (pack.questions[i].right === a ? 1 : 0), 0);
}
