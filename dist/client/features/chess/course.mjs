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
add(
  0,
  'centre',
  'Bốn ô trung tâm',
  '',
  '',
  'Vẽ một hình vuông nhỏ ở chính giữa bàn cờ. Cột d ở bên trái cột e, hàng 5 ở phía trên hàng 4.',
  'Chạm d4.|Sang phải một ô tới e4.|Đi thẳng lên e5.|Khép hình vuông ở d5.',
  'Tốt ở e4 sẽ kiểm soát d5, còn Tốt d4 kiểm soát e5. Hình dung các đường chéo này khi khai cuộc.',
  { targets: ['d4', 'e4', 'e5', 'd5'] },
);
add(
  0,
  'diagonal',
  'Đọc đường chéo dài',
  '',
  '',
  'Mỗi bước chéo đổi cả cột và hàng nhưng luôn giữ nguyên màu ô.',
  'Xuất phát ở a1.|Tìm ô thứ ba trên đường chéo đó.|Qua d4 đến e5.|Kết thúc ở góc đối diện.',
  'Tượng trên đường a1–h8 chỉ kiểm soát các ô tối. Thử đọc ngược từ h8 về a1.',
  { targets: ['a1', 'c3', 'e5', 'h8'] },
);
add(
  1,
  'blocker',
  'Quân cản và đường mở',
  'Kg1 Ra1 Pa3 kh8 ra8 pb4',
  'a3b4 h8g7 a1a8',
  'Xe không thể nhảy qua Tốt cùng màu. Tận dụng một nước bắt chéo để mở cột.',
  'Dùng Tốt a3 bắt quân cản bên phải.|Đen vừa đi Vua. Đi hết cột vừa mở và bắt Xe.',
  'Khi một quân rời cột, hãy nhìn cả hai đầu cột. Xe ở a1 đã tấn công a8 ngay sau nước bắt Tốt.',
);
add(
  1,
  'knight-route',
  'Đổi màu sau mỗi bước Mã',
  'Ka1 Nb1 kh8 rd6',
  'b1c3 h8g7 c3e4 g7h6 e4d6',
  'Mã đổi màu ô ở mỗi nước. Hãy chia đường đi dài thành hai chữ L.',
  'Nhảy tới c3 để kiểm soát trung tâm.|Đặt Mã lên e4 để tấn công Xe.|Đen bỏ qua lời đe dọa. Nhảy Mã bắt Xe.',
  'Mã tới e4 sau hai nước. Nước nhảy thứ ba tới d6 lại đổi màu ô.',
);
add(
  2,
  'long-castle',
  'Nhập thành xa',
  'Ke1 Ra1 kh8 pf7',
  'e1c1',
  'Muốn nhập thành bên Hậu, ba ô giữa Xe và Vua phải trống. Vua không được đứng, đi qua hoặc đến ô bị tấn công.',
  'Chọn Vua rồi đi hai ô về phía Xe a1.',
  'Vua đến c1, Xe qua d1. Ô b1 phải trống nhưng có thể bị tấn công vì Vua không đi qua đó.',
  { rights: 'Q' },
);
add(
  2,
  'interpose',
  'Chặn đường chiếu',
  'Kg1 Bf1 kh8 rg8 ph7',
  'f1g2',
  'Khi Xe chiếu dọc cột, có thể đưa quân vào giữa để ngắt đường chiếu.',
  'Dùng Tượng chặn ở ô ngay trước Vua trắng.',
  'Tượng chặn ở g2 và được Vua bảo vệ. Đòn chặn không áp dụng được với chiếu Mã vì Mã có thể nhảy qua quân.',
);
add(
  2,
  'capture-checker',
  'Bắt quân đang chiếu',
  'Ke1 Qd1 kh8 nf3 pg7',
  'd1f3',
  'Đòn chiếu bằng Mã không có ô trung gian để chặn. Hãy tìm quân bắt được Mã.',
  'Dùng Hậu bắt Mã đang chiếu ở f3.',
  'Đường chéo d1–e2–f3 thông thoáng. Sau khi bắt Mã, Vua e1 không còn bị tấn công.',
);
add(
  2,
  'black-ep',
  'Bắt qua đường từ phía Đen',
  'Ka1 Pd4 kh8 pe4',
  'e4d3',
  'Trắng vừa đẩy Tốt từ d2 lên d4. Đen chỉ được bắt qua đường ngay ở lượt này.',
  'Từ e4, đi chéo xuống ô mà Tốt trắng vừa đi qua.',
  'Tốt đen đến d3 và Tốt trắng ở d4 biến mất. Nếu Đen đi quân khác, quyền bắt này sẽ mất.',
  { ep: 'd3', black: true },
);
add(
  3,
  'spanish',
  'Tây Ban Nha · gây sức ép',
  '',
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4',
  'Trong khai cuộc Tây Ban Nha, Tượng trắng nhắm vào Mã đang giữ e5.',
  'Tiến Tốt Vua hai ô.|Dùng Mã cánh Vua tấn công e5.|Đặt Tượng lên b5 để gây sức ép lên Mã.|Bị Tốt a6 đuổi, lùi Tượng về a4.',
  'Tượng vẫn nhìn về c6. Trắng đã dọn đường nhập thành. Bắt Mã sớm không đồng nghĩa với việc thắng Tốt e5.',
);
add(
  3,
  'french',
  'Phòng thủ Pháp · phá trung tâm',
  '',
  'e7e6 d2d4 d7d5 e4e5 c7c5',
  'Cầm Đen, xây chuỗi Tốt vững rồi tấn công chân chuỗi Tốt của đối thủ.',
  'Chuẩn bị d5 bằng Tốt e6.|Đẩy d5 tranh trung tâm.|Trắng đã tiến e5. Dùng Tốt c công kích d4.',
  'Tốt d4 giữ e5. Phá chân chuỗi bằng c5 sẽ làm yếu cả trung tâm Trắng.',
  { start: 'e2e4' },
);
add(
  3,
  'caro',
  'Caro–Kann · đưa Tượng ra ngoài',
  '',
  'c7c6 d2d4 d7d5 e4e5 c8f5',
  'Chuẩn bị d5 mà chưa đóng đường chéo của Tượng c8.',
  'Đỡ ô d5 bằng cách đi c6.|Đẩy Tốt d lên hai ô.|Đưa Tượng c8 đến f5 trước khi chơi e6.',
  'Tượng ô sáng đã ra ngoài chuỗi Tốt. Đen có thể củng cố d5 bằng e6 mà không nhốt Tượng.',
  { start: 'e2e4' },
);
add(
  3,
  'london',
  'London · dựng tam giác Tốt',
  '',
  'd2d4 g8f6 g1f3 d7d5 c1f4 e7e6 e2e3 c7c5 c2c3',
  'Hệ London phát triển Tượng c1 trước khi dựng chuỗi Tốt c3–d4–e3.',
  'Chiếm d4 bằng Tốt.|Đưa Mã đến f3.|Phát triển Tượng c1 đến f4.|Đỡ d4 bằng Tốt e.|Đáp lại c5 bằng c3.',
  'Hai Tốt cùng giữ d4. Khi tình hình cho phép, phát triển Tượng f1 và nhập thành.',
);
add(
  4,
  'pawn-fork',
  'Đòn đôi bằng Tốt',
  'Kg1 Pe4 kh8 rd6 nf6',
  'e4e5 f6d5 e5d6',
  'Hai quân ở cùng hàng, cách nhau một ô, có thể bị một Tốt tấn công cùng lúc.',
  'Tiến Tốt một ô để tấn công cả Mã và Xe.|Mã vừa rời đi, hãy lấy Xe.',
  'Tốt e5 kiểm soát d6 và f6. Đen đã cứu Mã nên mất Xe trong biến này.',
);
add(
  4,
  'discovery',
  'Chiếu mở bắt Hậu',
  'Kg1 Re1 Ne4 ke8 qd7',
  'e4f6 e8d8 f6d7',
  'Mã đang chắn cột của Xe. Rời cột kèm một nước chiếu nữa tạo chiếu đôi.',
  'Nhảy Mã lên f6 để vừa mở đường Xe vừa chiếu Vua.|Vua đã tránh sang d8. Bắt Hậu bằng Mã.',
  'Vua buộc phải di chuyển khi bị chiếu đôi. Sau khi bắt Hậu, Mã có thể bị Vua bắt lại nhưng Trắng vẫn lời vật chất.',
);
add(
  4,
  'guard',
  'Loại bỏ quân bảo vệ',
  'Kg1 Qd3 Bg5 kh8 nf6 qe4 pg7',
  'g5f6 g7f6 d3e4',
  'Mã f6 đang bảo vệ Hậu e4. Đổi Tượng lấy Mã trước khi nhắm tới Hậu.',
  'Bắt quân duy nhất đang bảo vệ Hậu e4.|Đen vừa dùng Tốt bắt lại. Dùng Hậu trắng lấy Hậu đen.',
  'Sau nước gxf6, Tốt đen chỉ kiểm soát e5 và g5. Hậu e4 đã mất người bảo vệ.',
);
add(
  4,
  'battery',
  'Phối hợp Hậu và Tượng',
  'Kg1 Qd3 Bc2 kg8 rf8 pf7 pg7 ph7',
  'd3h7',
  'Hậu đứng trước Tượng trên cùng đường chéo có thể tiếp cận Vua mà vẫn được bảo vệ.',
  'Bắt Tốt chắn Vua ở h7 để chiếu.',
  'Hậu trên h7 được Tượng c2 bảo vệ dọc đường d3–e4–f5–g6. Xe f8 chặn ô thoát cuối cùng nên Đen bị chiếu hết.',
);
add(
  4,
  'seventh',
  'Xe xâm nhập hàng bảy',
  'Kg1 Rc1 kg8 pa7 pf7 pg7 ph7',
  'c1c7 g8f8 c7a7',
  'Hàng bảy thường có nhiều Tốt chưa di chuyển. Hãy đi vào từ cột mở.',
  'Đưa Xe vào hàng bảy qua cột c.|Vua đen vừa đến f8. Lấy Tốt xa Vua nhất.',
  'Đến a7, Xe vẫn hoạt động trên hàng bảy. Đừng tự trói Xe vào việc giữ một Tốt nếu còn mục tiêu khác.',
);
add(
  5,
  'escort',
  'Hộ tống Tốt thông',
  'Kc6 Pb6 ke7',
  'b6b7 e7d8 b7b8q',
  'Vua đi cùng Tốt giúp ngăn Vua đối phương tiếp cận. Hãy tính xem ô phong cấp có an toàn không.',
  'Tiến Tốt b đến hàng bảy.|Vua đối phương còn cách hai cột. Phong Hậu và chiếu.',
  'Khi Vua đen tới d8, b8 vẫn an toàn. Hậu mới buộc Vua đen phải tránh chiếu.',
);
add(
  5,
  'black-race',
  'Đua phong cấp với quân Đen',
  'Ka1 Pa6 kh8 pg4',
  'g4g3 a6a7 g3g2 a7a8q h8g7',
  'Hãy đếm cả nước chiếu khi hai bên cùng chạy Tốt.',
  'Đẩy Tốt g tiến một ô.|Tiến đến hàng hai.|Hậu trắng vừa phong đang chiếu dọc hàng tám. Tránh chiếu ở g7.',
  'Trắng phong cấp kèm chiếu nên Đen mất một nhịp. So sánh với việc phong cấp ở một ô không chiếu Vua.',
  { black: true },
);
add(
  5,
  'behind',
  'Xe đứng sau Tốt thông',
  'Kg2 Pa5 Rd1 kh7 pe6',
  'd1a1 h7g6 a5a6',
  'Xe đứng phía sau có thể bảo vệ Tốt trên cả hành trình.',
  'Chuyển Xe tới a1.|Tiến Tốt lên a6 và giữ đường thông.',
  'Tốt càng tiến, phạm vi hoạt động trên cột a của Xe càng rộng.',
);
add(
  5,
  'avoid-stalemate',
  'Thắng thay vì hòa bí',
  'Kc6 Qc7 ka8',
  'c7b7',
  'Vua đen ở góc không còn ô đi. Nếu không chiếu mà vẫn bịt mọi đường, ván đấu sẽ hòa.',
  'Đưa Hậu sang b7 để chiếu có Vua bảo vệ.',
  'Hậu b7 khống chế a7, a8 và b8. Vua c6 bảo vệ b7 nên Vua đen không thể bắt Hậu.',
);
add(
  6,
  'opera',
  'Đường d mở · đòn kết thúc',
  'Kc1 Qb3 Rd1 Bg5 ke8 nd7 bf8 rh8 pf7 pg7 ph7',
  'b3b8 d7b8 d1d8',
  'Tượng g5 kiểm soát d8. Hãy kéo quân đang chặn cột d ra khỏi đường đi của Xe.',
  'Thí Hậu ở b8 để buộc Mã bắt.|Cột d đã trống. Dùng Xe kết thúc ngay.',
  'Mã rời d7 để bắt Hậu, còn Tượng g5 giữ d8 và e7. Vua không thể bắt Xe hoặc trốn xuống e7.',
);
add(
  6,
  'anastasia',
  'Đòn chiếu hết Anastasia',
  'Kb1 Re1 Rh4 Nf5 kg8 rf8 pf7 pg7 ph7',
  'f5e7 g8h8 h4h7 h8h7 e1h1',
  'Mã e7 có thể khóa cả g8 và g6. Hãy mở cột h để Xe còn lại xâm nhập.',
  'Chiếu bằng Mã từ f5.|Thí Xe vào h7 kéo Vua ra khỏi góc.|Đưa Xe còn lại tới h1 chiếu hết.',
  'Mã chặn hai lối thoát, Tốt g7 tự nhốt Vua đen. Xe chỉ cần kiểm soát cột h.',
);
add(
  6,
  'boden',
  'Hai đường chéo của Boden',
  'Kc1 Rd1 Nd2 Pb2 Nc3 kg8 qa5 bf5 bf8',
  'a5c3 b2c3 f8a3',
  'Khi Vua đã nhập thành xa, hãy tìm đường chéo thứ hai cho cặp Tượng. Đen đi.',
  'Thí Hậu bắt Mã c3 kèm chiếu để kéo Tốt b2 ra khỏi đường chéo.|Đưa Tượng f8 đến a3 kết thúc ván cờ.',
  'Tượng a3 chiếu qua b2. Tượng f5 khống chế b1 và c2. Xe và Mã trắng chặn nốt d1 và d2.',
  { black: true },
);
rows.sort((a, b) => a.stage - b.stage);
export const lessons = rows;
export const isCorrectTarget = (state, token, idx) =>
  token.length === 1 ? state.board[idx] === token : square(idx) === token;
