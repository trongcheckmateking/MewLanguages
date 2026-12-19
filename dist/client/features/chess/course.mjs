import { initial, code, legal, play, square } from '../../chess-engine.mjs';
export const stages = [
  ['Làm quen bàn cờ', 'Nhận ra sáu loại quân, hai màu và tọa độ.', 'K'],
  ['Cách đi và bắt quân', 'Thử từng quân trên bàn trống rồi xử lý vật cản.', 'N'],
  ['Luật trong ván đấu', 'Thoát chiếu, nhập thành, bắt tốt qua đường và phong cấp.', 'R'],
  ['Khai cuộc', 'Tranh trung tâm, phát triển quân và giữ an toàn cho vua.', 'B'],
  ['Trung cuộc', 'Tìm đòn đôi, ghim, xiên và phối hợp nhiều quân.', 'Q'],
  ['Tàn cuộc', 'Dùng vua, tốt và xe để chuyển ưu thế thành chiến thắng.', 'P'],
  [
    'Tính sâu và phân tích',
    'Tính các nước ép buộc, thử biến khác rồi phân tích ván của mình.',
    'K',
  ],
];
export const indexOfSquare = (s) => ('8' - s[1]) * 8 + 'abcdefgh'.indexOf(s[0]);
export function position(lesson) {
  if (!lesson.setup) {
    let s = initial();
    for (const token of lesson.start?.split(' ') || []) s = play(s, moveFor(s, token));
    return s;
  }
  const s = {
    ...initial(),
    board: Array(64).fill('.'),
    rights: lesson.rights || '',
    ep: lesson.ep ? indexOfSquare(lesson.ep) : -1,
    turn: lesson.black ? -1 : 1,
  };
  for (const p of lesson.setup.split(' ')) s.board[indexOfSquare(p.slice(1))] = p[0];
  return s;
}
export const moveFor = (state, text) => legal(state).find((m) => code(m) === text);
export function lineFor(lesson) {
  let state = position(lesson);
  return lesson.moves.map((text) => {
    const move = moveFor(state, text);
    if (!move) throw Error('Illegal lesson move ' + lesson.id + ' ' + text);
    const before = state;
    state = play(state, move);
    return { move, before, after: state };
  });
}
const rows = [];
function add(stage, id, title, setup, line, rule, task, why, extra = {}) {
  rows.push({
    stage,
    id,
    title,
    setup,
    moves: line ? line.split(' ') : [],
    rule,
    tasks: task.split('|'),
    why,
    ...extra,
  });
}
add(
  0,
  'squares',
  'Đọc tọa độ',
  '',
  '',
  'Nhìn từ phía Trắng, cột a đến h đi từ trái sang phải. Hàng 1 đến 8 đi từ dưới lên. Ghép tên cột trước, số hàng sau.',
  'Chạm ô a1, góc dưới bên trái.|Chạm ô h8, góc trên bên phải.|Tìm ô e4 gần giữa bàn.|Tìm ô d5, chếch trái phía trên e4.',
  'Bốn ô d4, e4, d5 và e5 là trung tâm. Giữ ô sáng ở góc phải gần mình khi đặt bàn.',
  { targets: ['a1', 'h8', 'e4', 'd5'] },
);
add(
  0,
  'identify',
  'Gọi tên sáu quân',
  '',
  '',
  'Vua có dấu cộng. Hậu đội vương miện. Xe giống tháp, Mã có đầu ngựa, Tượng có đường xẻ trên mũ. Tốt nhỏ nhất.',
  'Chọn Vua trắng.|Chọn Hậu trắng.|Chọn một Xe đen.|Chọn một Tượng trắng.|Chọn một Mã đen.|Chọn một Tốt trắng.',
  'Mỗi bên có 16 quân. Hậu đứng trên ô cùng màu với mình, Vua đứng ngay bên cạnh.',
  { targets: ['K', 'Q', 'r', 'B', 'n', 'P'] },
);
add(
  0,
  'formation',
  'Đội hình xuất phát',
  '',
  '',
  'Ở hàng cuối, hai Xe đứng ngoài cùng. Đi dần vào giữa là Mã rồi Tượng. Tám Tốt xếp thành một hàng phía trước.',
  'Chọn ô xuất phát của Hậu đen.|Tìm ô của Vua đen.|Chọn Mã trắng gần Vua nhất.|Tìm Tốt đứng ngay trước Vua trắng.',
  'Trắng đi trước. Mỗi lượt di chuyển một quân, ngoại lệ là nhập thành với Vua và Xe.',
  { targets: ['d8', 'e8', 'g1', 'e2'] },
);
add(
  1,
  'rook',
  'Xe đi thẳng',
  'Kg1 Ra2 kh8 pa6',
  'a2a6',
  'Xe đi ngang hoặc dọc bao nhiêu ô cũng được nếu đường đi trống. Xe không nhảy qua quân khác.',
  'Dùng Xe trắng bắt Tốt ở a6.',
  'Xe đã thay thế quân bị bắt ở a6. Xe thường mạnh nhất khi có một cột trống để hoạt động.',
);
add(
  1,
  'bishop',
  'Tượng đi chéo',
  'Kg1 Bc1 Pa2 kh8 pg5',
  'c1g5',
  'Tượng chỉ đi chéo và luôn ở trên các ô cùng màu với ô xuất phát.',
  'Bắt Tốt đen ở g5 bằng Tượng.',
  'Đường c1, d2, e3, f4, g5 không có vật cản. Nếu có quân ở e3, Tượng không thể đi xuyên qua.',
);
add(
  1,
  'queen',
  'Hậu kết hợp hai đường',
  'Kg1 Qd2 ka8 ph6',
  'd2h6',
  'Hậu đi như Xe hoặc Tượng. Hậu không được nhảy qua quân đứng chắn.',
  'Dùng Hậu bắt Tốt ở h6.',
  'Mỗi nước Hậu chỉ đi theo một đường thẳng hoặc một đường chéo, không rẽ góc giữa chừng.',
);
add(
  1,
  'knight',
  'Mã nhảy chữ L',
  'Ke1 Nb1 Pa2 Pb2 Pc2 kh8 pd2',
  'b1d2',
  'Mã đi hai ô theo một trục và một ô theo trục kia. Nó là quân duy nhất có thể nhảy qua vật cản.',
  'Nhảy qua hàng Tốt để bắt Tốt đen đang chiếu ở d2.',
  'Mã từ b1 tới d2 mặc dù c2 bị chặn. Mã đổi màu ô sau mỗi nước.',
);
add(
  1,
  'king',
  'Vua đi một ô',
  'Ke1 ka8 rd8',
  'e1f2',
  'Vua đi một ô theo tám hướng nhưng không được vào ô bị tấn công. Hai Vua không được đứng sát nhau.',
  'Đưa Vua trắng đến f2, tránh cột d của Xe đen.',
  'Luôn nhìn đường tấn công của đối thủ trước khi di chuyển Vua.',
);
add(
  1,
  'pawn',
  'Tốt tiến và bắt chéo',
  'Kg1 Pe2 kh8 pd5 pa7',
  'e2e4 a7a6 e4d5',
  'Tốt trắng tiến lên phía hàng 8, Tốt đen về hàng 1. Từ vị trí xuất phát có thể tiến hai ô nếu cả hai ô đều trống. Khi bắt quân, Tốt đi chéo một ô.',
  'Đẩy Tốt e2 hai ô tới e4.|Bắt Tốt ở d5 bằng Tốt vừa tiến.',
  'Tốt không đi lùi. Đừng đẩy Tốt khi chưa biết ô nào phía sau sẽ yếu đi.',
);
add(
  2,
  'escape',
  'Thoát khỏi chiếu',
  'Ke1 Ra2 kh8 re8',
  'a2e2',
  'Khi Vua bị chiếu, bạn phải thoát chiếu ngay. Có thể di chuyển Vua, bắt quân chiếu hoặc chặn đường chiếu của quân tầm xa.',
  'Giữ Vua ở e1. Dùng Xe chắn giữa Vua và Xe đen.',
  'Xe ở e2 đã chặn cột e. Không thể chặn đường chiếu của Mã bằng cách đặt quân ở giữa.',
);
add(
  2,
  'castle',
  'Nhập thành gần',
  'Ke1 Rh1 ke8 ra8',
  'e1g1',
  'Vua và Xe chưa đi, giữa hai quân không có vật cản. Vua không đang bị chiếu và không đi qua hoặc dừng trên ô bị tấn công.',
  'Chọn Vua rồi chọn g1. Xe sẽ tự chuyển tới f1.',
  'Vua đi hai ô về phía Xe. Với nhập thành xa, Vua trắng đến c1 và Xe a1 đến d1.',
  { rights: 'K' },
);
add(
  2,
  'en-passant',
  'Bắt tốt qua đường',
  'Ke1 Pe5 ke8 pd5',
  'e5d6',
  'Đen vừa đi d7–d5 hai ô và dừng cạnh Tốt e5. Ngay lượt kế tiếp, Trắng có thể bắt như thể Tốt đen mới đi một ô.',
  'Dùng Tốt trắng bắt qua đường tại ô trống d6.',
  'Tốt d5 biến mất. Nếu chọn một nước khác, quyền bắt qua đường này sẽ hết.',
  { ep: 'd6' },
);
add(
  2,
  'promote',
  'Phong cấp',
  'Kg2 Pb7 kh7',
  'b7b8q',
  'Khi tới hàng cuối, Tốt phải đổi thành Hậu, Xe, Tượng hoặc Mã cùng màu. Không cần chờ một quân bị bắt.',
  'Đi Tốt đến b8 rồi chọn Hậu.',
  'Bạn có thể có nhiều Hậu. Đôi khi phong Mã đem lại nước chiếu mà Hậu không làm được.',
);
add(
  2,
  'mate',
  'Chiếu hết',
  'Kf6 Qg6 kh8',
  'g6g7',
  'Chiếu hết nghĩa là Vua đang bị chiếu và không còn cách nào thoát hợp lệ. Không có nước bắt Vua.',
  'Dùng Hậu chiếu hết trên một ô được Vua trắng bảo vệ.',
  'Hậu g7 chiếu Vua h8 và khống chế g8, h7. Vua f6 bảo vệ Hậu.',
);
add(
  2,
  'stalemate',
  'Nhận ra hòa bí',
  'Kf7 Qg5 kh8',
  'g5g6',
  'Nếu bên đến lượt không bị chiếu nhưng không có nước hợp lệ, ván cờ hòa. Khi hơn quân, hãy kiểm tra cả các ô thoát.',
  'Thử tạo thế hòa bí để nhận biết nó. Đưa Hậu lên một ô trên cột g.',
  'Vua đen không bị chiếu. Vua f7 giữ g8, g7 và Hậu g6 khống chế h7. Không có nước hợp lệ nên ván đấu hòa.',
);
add(
  3,
  'italian',
  'Đưa quân ra trận',
  '',
  'e2e4 e7e5 g1f3 b8c6 f1c4',
  'Mở đường cho quân nhẹ bằng Tốt trung tâm. Phát triển Mã, Tượng rồi mới cân nhắc đưa Hậu ra.',
  'Mở đường cho Tượng f1 bằng e4.|Dùng Mã tấn công Tốt e5.|Đưa Tượng f1 ra đường chéo nhắm vào f7.',
  'Đây là khai cuộc Ý. Mục tiêu kế tiếp là nhập thành, thay vì tiếp tục đi cùng một quân.',
);
add(
  3,
  'queen-gambit',
  'Gambit Hậu',
  '',
  'd2d4 d7d5 c2c4',
  'Khi hai Tốt d đối đầu, có thể dùng Tốt c để gây sức ép lên trung tâm của đối thủ.',
  'Tiến Tốt d hai ô.|Thách thức Tốt d5 bằng Tốt c.',
  'Nếu Đen bắt ở c4, Trắng có thể phát triển để lấy lại Tốt sau. Đừng vội lao theo vật chất.',
);
add(
  3,
  'sicilian',
  'Chơi phía Đen',
  '',
  'c7c5 g1f3 d7d6',
  'Sau 1.e4, Đen có thể dùng Tốt c để kiểm soát d4 từ cánh Hậu.',
  'Dùng Tốt c đi hai ô để tranh d4.|Hỗ trợ c5 bằng Tốt d và mở đường cho Tượng c8.',
  'Phòng thủ Sicilia tạo thế bất đối xứng. Chú ý phát triển cả hai cánh và an toàn của Vua.',
  { black: true, start: 'e2e4' },
);
add(
  3,
  'castle-early',
  'Hoàn tất khai cuộc',
  '',
  'e1g1',
  'Đừng nhập thành theo thói quen. Xem lại ô đi qua và cánh mà đối phương đang tập trung quân.',
  'Sau khi đã phát triển Mã và Tượng cánh Vua, đưa Vua vào vị trí an toàn.',
  'Xe f1 bắt đầu tham gia. Bạn có thể chuẩn bị c3 rồi d4 khi đủ lực lượng.',
  { start: 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5' },
);
add(
  4,
  'fork',
  'Đòn đôi bằng Mã',
  'Kg1 Nd5 Ph2 ke8 ra8',
  'd5c7 e8d7 c7a8',
  'Tìm một ô để Mã vừa chiếu Vua vừa tấn công Xe. Nước chiếu buộc đối thủ phản ứng.',
  'Tìm ô chiếu và đồng thời nhắm vào Xe a8.|Đen đã tránh chiếu. Thu Xe trong góc.',
  'Sau khi thắng vật chất, hãy tìm đường đưa Mã ra. Vua đi d7 chỉ là một cách đáp của Đen.',
);
add(
  4,
  'pin',
  'Ghim tuyệt đối',
  'Kg1 Bc1 kd8 nf6',
  'c1g5',
  'Một quân bị ghim tuyệt đối không thể rời đường bảo vệ Vua nếu việc đó làm Vua bị chiếu.',
  'Đưa Tượng lên g5 để ghim Mã f6 vào Vua d8.',
  'Mã f6 không thể di chuyển hợp lệ. Hãy cân nhắc tăng thêm lực tấn công vào quân bị ghim.',
);
add(
  4,
  'skewer',
  'Xiên trên hàng ngang',
  'Kg1 Ra1 ke7 qh7',
  'a1a7 e7d6 a7h7',
  'Trong đòn xiên, quân giá trị cao ở phía trước phải rời đi, để lộ mục tiêu ở sau.',
  'Đưa Xe lên hàng 7 để chiếu xuyên qua Vua tới Hậu.|Sau khi Vua rời hàng, bắt Hậu h7.',
  'Khác với ghim, ở đây chính Vua buộc phải tránh để lộ Hậu.',
);
add(
  4,
  'open-file',
  'Chiếm cột mở',
  'Kg1 Ra1 Pf2 Pg2 Ph2 kg8 pf7 pg7 ph7',
  'a1e1',
  'Cột mở là cột không có Tốt của cả hai bên. Xe cần một đường vào hàng cuối hoặc hàng 7.',
  'Đi Xe sang cột e để gây sức ép lên e8.',
  'Khi các Tốt chắn đường thoát của Vua, đòn chiếu hàng cuối có thể trở thành mối đe dọa.',
);
add(
  4,
  'back-rank',
  'Chiếu hết hàng cuối',
  'Kg1 Re1 Pf2 Pg2 Ph2 kg8 pf7 pg7 ph7',
  'e1e8',
  'Vua đối phương không có ô thoát vì bị chính các Tốt che ở phía trước. Kiểm tra xem có quân nào chắn được đường chiếu không.',
  'Dùng Xe đánh vào hàng cuối để kết thúc ván đấu.',
  'Đen không thể bắt, chắn hay chạy. Để tự phòng ngừa, đôi lúc nên tạo một ô thoát cho Vua.',
);
add(
  5,
  'opposition',
  'Thế đối Vua',
  'Ke3 ke6 Pe2',
  'e3e4',
  'Hai Vua cùng cột, cách nhau đúng một ô. Bên phải đi thường phải nhường đường nếu không có nước Tốt chờ.',
  'Tiến Vua trắng tới e4 để giành thế đối trực tiếp.',
  'Vua đứng trước Tốt giúp chiếm các ô quan trọng. Đừng đẩy Tốt quá sớm.',
);
add(
  5,
  'square-rule',
  'Quy tắc hình vuông',
  'Ka1 Pc5 kh8',
  'c5c6 h8g7 c6c7 g7f6 c7c8q',
  'Tốt c5 cần ba nước để phong. Hình vuông từ c5 đến f8 giúp ước tính Vua đen có đuổi kịp không.',
  'Vua đen ngoài hình vuông. Tiến Tốt một ô.|Tiếp tục tới c7.|Phong Hậu để có ưu thế quyết định.',
  'Nếu có quân cản đường, hãy tính từng nước thay vì chỉ dựa vào hình vuông.',
);
add(
  5,
  'rook-mate',
  'Vua và Xe',
  'Kf7 Ra1 kh8',
  'a1h1',
  'Dùng Vua để chiếm các ô sát mép, để Xe chiếu ở khoảng cách xa.',
  'Vua trắng khống chế cột g gần góc. Đưa Xe tới h1 để chiếu hết.',
  'Vua đen không còn ô an toàn ở g7 hay g8. Xe khống chế toàn bộ cột h.',
);
add(
  5,
  'ladder',
  'Hai Xe bậc thang',
  'Kg1 Ra6 Rb7 kg8',
  'a6a8',
  'Hai Xe lần lượt cắt hàng của Vua và chiếu từ hàng kế tiếp. Tránh để Vua bắt Xe.',
  'Xe b7 đã cắt hàng 7. Kết thúc bằng Xe a6.',
  'Một Xe chiếu trên hàng 8, Xe kia giữ toàn bộ hàng 7.',
);
add(
  6,
  'underpromotion',
  'Phong Mã lấy Hậu',
  'Kh1 Pc7 Ph2 ke7 qb6',
  'c7c8n e7d7 c8b6',
  'Liệt kê các nước chiếu trước. Bốn quân phong cấp có đường tấn công khác nhau.',
  'Phong một quân vừa chiếu Vua e7 vừa nhắm vào Hậu b6.|Bắt Hậu đen sau khi Vua rời e7.',
  'Phong Mã tạo đòn đôi. Hậu ở c8 không thể chiếu Vua e7 ngay lúc phong.',
);
add(
  6,
  'deflect',
  'Loại quân phòng thủ',
  'Kg1 Re1 Ra1 kg8 re8 pf7 pg7 ph7',
  'e1e8',
  'Luôn xét nước bắt kèm chiếu. Trên hàng cuối, một quân phòng thủ không đủ nếu có thể bị bắt ngay.',
  'Bắt quân duy nhất bảo vệ hàng cuối để chiếu hết.',
  'Đếm cả lực lượng tấn công và các ô thoát của Vua trước khi quyết định.',
);
add(
  6,
  'finish',
  'Phối hợp hai Xe',
  'Kg1 Re1 Re2 kg8 ra8 pf7 pg7 ph7',
  'e2e8 a8e8 e1e8',
  'Tính nước chiếu, nước bắt bắt buộc của đối thủ và cách tiếp viện. Đừng dừng tính ngay sau nước đầu.',
  'Chiếu bằng Xe cột e để buộc Xe đen phải bắt.|Dùng Xe còn lại bắt Xe đen để chiếu hết.',
  'Hai Xe chồng cột đã loại quân phòng thủ. Xem lại cả ba nửa nước trước khi thử một ván thật.',
);
add(
  6,
  'smother',
  'Chiếu bí thắt cổ',
  'Ka1 Qe6 Nh6 kh8 rf8 pg7 ph7',
  'e6g8 f8g8 h6f7',
  'Khi Vua bị bao vây bởi chính quân mình, một Mã có thể đủ để kết thúc ván đấu. Xem ai bảo vệ ô g8.',
  'Thí Hậu vào g8, một ô được Mã h6 bảo vệ. Đen buộc phải dùng Xe bắt Hậu.|Vua h8 đã hết ô. Tìm nước chiếu Mã kết thúc ngay.',
  'Xe đen ở g8 tự bịt lối thoát. Mã f7 chiếu qua hàng Tốt, không quân nào có thể chặn.',
);
export const lessons = rows;
export const isCorrectTarget = (state, token, idx) =>
  token.length === 1 ? state.board[idx] === token : square(idx) === token;
