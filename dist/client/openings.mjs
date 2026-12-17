// Teaching lines, not evaluations. Each note describes one move in its position.
const line = (title, aim, sequence, notes) => ({ title, aim, moves: sequence.split(' '), notes });
const king = 'Tốt e4 chiếm trung tâm và mở đường cho tượng f1.';
const reply = 'Đen đáp e5, tranh chấp ô d4 và mở đường cho tượng.';
const nf = 'Mã f3 phát triển và tấn công tốt e5.';
const nc = 'Mã c6 bảo vệ tốt e5, đồng thời kiểm soát d4.';
const queen = 'Tốt d4 kiểm soát e5, mở đường cho tượng c1.';
const d5 = 'Tốt d5 kiểm soát e4 và giữ phần trung tâm cho Đen.';
export const openings = {
  french: line(
    'Phòng thủ Pháp',
    'Tạo chuỗi tốt và phản công vào chân chuỗi.',
    'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6',
    [
      king,
      'Tốt e6 chuẩn bị d5.',
      queen,
      'Đen thách thức tốt e4.',
      'Trắng tiến e5 giành không gian.',
      'Đen đánh vào chân chuỗi ở d4.',
      'Trắng dùng c3 củng cố d4.',
      'Mã c6 tăng sức ép lên d4.',
    ],
  ),
  scotch: line(
    'Khai cuộc Scotland',
    'Mở trung tâm khi hai mã đã vào trận.',
    'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6',
    [
      king,
      reply,
      nf,
      nc,
      'Tốt d4 trực tiếp thách thức e5.',
      'Tốt e5 ăn tốt d4.',
      'Mã chiếm lại d4.',
      'Mã f6 phát triển đồng thời đe dọa e4.',
    ],
  ),
  english: line(
    'Khai cuộc Anh',
    'Kiểm soát trung tâm bằng quân ở cánh.',
    'c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5 f1g2',
    [
      'Tốt c4 nhắm vào d5.',
      reply,
      'Mã c3 tăng kiểm soát d5.',
      'Mã f6 kiểm soát d5 và e4.',
      'G3 mở ô cho tượng.',
      'Đen chiếm d5.',
      'Trắng đổi tốt cánh lấy tốt trung tâm.',
      'Mã lấy lại tốt.',
      'Tượng g2 gây sức ép trên đường chéo dài.',
    ],
  ),
  vienna: line(
    'Khai cuộc Viên',
    'Dùng mã bảo vệ e4 trước khi phát triển tượng.',
    'e2e4 e7e5 b1c3 g8f6 f1c4 b8c6 d2d3 f8c5',
    [
      king,
      reply,
      'Mã c3 bảo vệ e4 và nhắm d5.',
      'Đen tấn công e4.',
      'Tượng c4 gây áp lực lên f7.',
      nc,
      'D3 mở đường cho tượng c1.',
      'Tượng c5 nhắm vào f2.',
    ],
  ),
  scandi: line(
    'Phòng thủ Bắc Âu',
    'Đổi tốt và học cách phát triển quân có nhịp.',
    'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6',
    [
      king,
      'Đen đánh thẳng e4.',
      'Trắng lấy tốt d5.',
      'Hậu đen ăn lại ở d5.',
      'Mã c3 phát triển kèm tấn công hậu.',
      'Hậu lùi sang a5.',
      queen,
      'Mã f6 kiểm soát e4.',
    ],
  ),
  indian: line(
    'Phòng thủ Ấn Độ Vua',
    'Triển khai tượng cánh vua trước khi phá trung tâm.',
    'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8',
    [
      queen,
      'Mã f6 kiểm soát e4.',
      'Tốt c4 giành thêm không gian.',
      'G6 chuẩn bị phát triển tượng.',
      'Mã c3 hỗ trợ e4.',
      'Tượng lên đường chéo dài.',
      'Trắng chiếm trung tâm.',
      'D6 chuẩn bị đẩy e5.',
      'Mã f3 bảo vệ d4.',
      'Đen đưa vua vào vị trí an toàn hơn.',
    ],
  ),
  italian: line(
    'Khai cuộc Ý',
    'Phát triển quân nhẹ rồi nhập thành.',
    'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1',
    [
      king,
      reply,
      nf,
      nc,
      'Tượng c4 hướng vào tốt f7, điểm chỉ có vua bảo vệ.',
      'Tượng c5 tạo sức ép tương tự lên f2.',
      'Tốt c3 chuẩn bị hỗ trợ d4 trong tương lai.',
      'Mã f6 phát triển và nhắm vào e4.',
      'Tốt d3 giữ e4, mở đường cho tượng c1.',
      'Đen mở đường cho tượng c8 và gia cố e5.',
      'Nhập thành gần đưa vua ra khỏi trung tâm và xe vào f1.',
    ],
  ),
  spanish: line(
    'Khai cuộc Tây Ban Nha',
    'Gây sức ép lên quân bảo vệ e5.',
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1',
    [
      king,
      reply,
      nf,
      nc,
      'Tượng b5 gây áp lực lên mã c6, quân đang giữ tốt e5.',
      'Tốt a6 buộc tượng trắng quyết định lùi hay đổi quân.',
      'Tượng a4 giữ sức ép trên đường chéo tới c6.',
      'Mã f6 phản công tốt e4 thay vì phòng thủ thụ động.',
      'Vua Trắng nhập thành, chuẩn bị đưa xe ra cột e.',
    ],
  ),
  sicilian: line(
    'Phòng thủ Sicilia',
    'Dùng tốt cánh hậu để đổi lấy một tốt trung tâm.',
    'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3',
    [
      king,
      'Tốt c5 kiểm soát d4 từ bên cánh.',
      'Mã f3 chuẩn bị hỗ trợ bước tiến d4.',
      'Tốt d6 kiểm soát e5 và mở đường cho tượng c8.',
      'Trắng mở trung tâm bằng d4.',
      'Đen đổi tốt c lấy tốt d, mở cột c bán mở.',
      'Mã bắt lại ở d4 và có nhiều ô hoạt động.',
      'Mã f6 tấn công tốt e4.',
      'Mã c3 bảo vệ e4 và tăng sức kiểm soát d5.',
    ],
  ),
  london: line(
    'Hệ thống London',
    'Phát triển tượng trước khi khép chuỗi tốt.',
    'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 g1f3',
    [
      queen,
      d5,
      'Tượng ra f4 trước khi tốt e3 chặn đường.',
      'Mã f6 kiểm soát e4.',
      'Tốt e3 bảo vệ d4 và tượng f4.',
      'Đen gây áp lực lên trung tâm bằng c5.',
      'Tốt c3 tiếp thêm lực cho d4.',
      'Mã c6 tạo thêm áp lực lên d4.',
      'Mã f3 hỗ trợ trung tâm và dọn đường nhập thành.',
    ],
  ),
  gambit: line(
    'Gambit Hậu',
    'Dùng tốt c4 tác động lên tốt d5.',
    'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3',
    [
      queen,
      d5,
      'Tốt c4 mời Đen đổi tốt d5 lấy tốt c4.',
      'Đen từ chối gambit, dùng e6 bảo vệ d5.',
      'Mã c3 tăng áp lực lên d5.',
      'Mã f6 bảo vệ d5.',
      'Tượng g5 ghim mã f6 tương đối vào hậu d8.',
      'Tượng e7 phá ghim và dọn đường nhập thành.',
      'Tốt e3 củng cố d4 và giải phóng tượng f1.',
    ],
  ),
  caro: line(
    'Phòng thủ Caro–Kann',
    'Chuẩn bị d5 và đưa tượng c8 ra ngoài.',
    'e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6',
    [
      king,
      'Tốt c6 chuẩn bị hỗ trợ bước tiến d5.',
      'Trắng chiếm thêm không gian ở trung tâm.',
      'Đen dùng d5 tấn công e4.',
      'Tốt e5 tiến lên lấy không gian và kiểm soát f6.',
      'Tượng f5 ra ngoài chuỗi tốt trước khi e6 được chơi.',
      'Mã f3 giữ d4 và e5.',
      'Tốt e6 củng cố d5 và mở đường cho tượng f8.',
    ],
  ),
};
export function findOpening(moves) {
  const match = Object.values(openings).filter(
    (l) => l.moves.length <= moves.length && l.moves.every((m, i) => moves[i] === m),
  );
  return match.sort((a, b) => b.moves.length - a.moves.length)[0]?.title || '';
}
export const botTurn = (game, turn) =>
  game.mode !== 'duo' && turn === (game.seat === 'black' ? 1 : -1);
export function undoGame(game, turn) {
  const n = game.mode === 'duo' || botTurn(game, turn) ? 1 : 2;
  return game.moves.length < n ? game.moves : game.moves.slice(0, -n);
}
