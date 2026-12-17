import { stages } from './goals-model.mjs';
import { paths, wordAtStep } from './course.mjs';
import { chapters } from './phrases.mjs';
import { modules } from './modules.mjs';

const entries = `
t0|The office ___ at nine.|opens|open|opening|Chủ ngữ số ít dùng opens ở hiện tại đơn.
t0|Lunch is from noon to one. When does it end?|1 pm|12 pm|11 am|Noon là 12 giờ trưa. To one là đến 1 giờ chiều.
t200|Please send the invoice ___ email.|by|at|over to|By email chỉ phương thức gửi.
t200|Delivery was moved from Friday to Thursday. It is now…|a day earlier|a day later|unchanged|Mốc sau to là ngày giao mới.
t400|All receipts must ___ by Friday.|be submitted|submit|have submitting|Hóa đơn được nộp nên dùng bị động sau must.
t400|Only registered visitors may enter. What is required?|Prior registration|A purchase|An invitation from staff|Only giới hạn quyền vào ở người đã đăng ký.
t600|___ the delay, the team met its deadline.|Despite|Although|However|Despite đứng trước cụm danh từ the delay.
t600|The fee is waived for renewals made before May. Who pays nothing?|An April renewal customer|A first-time buyer in April|A June renewal customer|Waive là miễn phí. Điều kiện là gia hạn trước tháng 5.
t800|Had we known about the closure, we ___ another route.|would have chosen|will choose|would choose yesterday|Đảo ngữ câu điều kiện trái thực tế trong quá khứ.
t800|Approval is contingent on an independent audit. Which statement follows?|An audit is a prerequisite|Approval is unconditional|The audit was cancelled|Contingent on diễn tả điều kiện cần, chưa hứa chắc kết quả.
a1|I ___ from Vietnam.|am|is|are|I đi cùng am.
a1|My brother is my mother's ___.|son|father|uncle|Brother ở đây là con trai của mẹ.
a2|I ___ my keys yesterday.|lost|lose|losing|Yesterday chỉ quá khứ. Lost là quá khứ của lose.
a2|Would you like some tea? Choose a polite reply.|Yes, please.|Yes, yesterday.|No, I am.|Dùng Yes, please để nhận lời mời.
b1|I have lived here ___ 2020.|since|for|during|Since đi cùng mốc bắt đầu.
b1|I would join you if I ___ more time.|had|will have|have had|Giả định ở hiện tại dùng if và quá khứ đơn.
b2|I'm used to ___ early.|getting up|get up|got up|Be used to cộng danh động từ, nghĩa là đã quen.
b2|Which phrase politely challenges an idea?|I see your point, but could we reconsider?|I fully agree.|That settles it.|Ghi nhận ý của người kia trước khi đề nghị xem lại.
c1|Rarely ___ such persuasive evidence.|have we seen|we have seen|we see|Rarely ở đầu câu yêu cầu đảo trợ động từ.
c1|The proposal is by no means flawless. What is implied?|It has shortcomings.|It has no weaknesses.|It was withdrawn.|By no means phủ định tính từ flawless.
1|我___学生。|是|在|有|是 nối hai danh từ để giới thiệu.
1|你叫什么名字？|Bạn tên gì?|Bạn ở đâu?|Bạn mấy tuổi?|名字 là tên.
2|他比我___。|高|很高|是高|Sau 比 và đối tượng so sánh dùng tính từ.
2|我昨天没去学校。|Hôm qua tôi không đến trường.|Mai tôi nghỉ học.|Tôi đang ở trường.|没去 diễn tả việc đã không xảy ra.
3|我___看书，一边听音乐。|一边|还是|但是|一边…一边… diễn tả hai việc cùng lúc.
3|他刚到车站，车就开了。|Anh ấy vừa tới thì xe chạy.|Xe đang chờ.|Anh ấy lái xe tới.|刚…就… chỉ hai hành động nối tiếp rất nhanh.
4|___下雨，我们也要出发。|即使|因为|之所以|即使…也… là dù… vẫn…
4|会议推迟到下周。|Hoãn họp sang tuần tới.|Hủy cuộc họp.|Đổi địa điểm họp.|推迟 nghĩa là dời lại.
5|___提高效率，公司引进了新设备。|为了|尽管|由于|为了 nêu mục đích.
5|这件事值得进一步探讨。|Cần xem xét sâu hơn.|Đã giải quyết xong.|Không cần bàn nữa.|值得 là đáng, 进一步 là sâu hơn.
6|他的解释令人___。|信服|信任于|可靠地|令人信服 nghĩa là khiến người ta tin phục.
6|这两种说法并不矛盾。|Hai cách nói không mâu thuẫn.|Hai cách nói trái ngược.|Cả hai đều sai.|并不 nhấn mạnh sự phủ định.
7-9|这项改革不可能___，需要长期努力。|一蹴而就|水落石出|名副其实|一蹴而就 là hoàn thành trong một bước.
7-9|他对此事讳莫如深。|Ông ấy tránh nhắc đến chuyện này.|Ông ấy công khai ủng hộ.|Ông ấy đã quên.|讳莫如深 chỉ thái độ giữ kín, né tránh.
n5|わたし___学生です。|は|を|で|は đánh dấu chủ đề.
n5|あしたは休みです。|Ngày mai được nghỉ.|Hôm qua nghỉ.|Hôm nay đi làm.|あした là ngày mai.
n4|ここで写真を撮って___いいですか。|も|が|に|て も いいですか dùng xin phép.
n4|電車に乗る前に切符を買いました。|Mua vé trước khi lên tàu.|Lên tàu rồi mua vé.|Quên mua vé.|Động từ thể từ điển cộng 前に diễn tả trước khi.
n3|日本語が話せる___なりました。|ように|そうに|ことに|Khả năng thay đổi dùng ようになる.
n3|雨のせいで試合が中止になった。|Trận đấu bị hủy do mưa.|Trận đấu kết thúc trước khi mưa.|Trời đã tạnh.|せいで nêu nguyên nhân bất lợi.
n2|努力した___、合格できなかった。|ものの|おかげで|からこそ|ものの diễn tả kết quả trái kỳ vọng.
n2|値段の割に質がいい。|Chất lượng tốt so với giá.|Giá quá cao so với chất lượng.|Được giảm giá.|割に so sánh với mức thường kỳ vọng.
n1|専門家___、判断は難しい。|といえども|をもって|に至ってはこそ|といえども nghĩa là dù là, nhấn mạnh ngoại lệ.
n1|彼の発言は誤解を招きかねない。|Có nguy cơ gây hiểu lầm.|Không thể gây hiểu lầm.|Đã giải quyết hiểu lầm.|かねない cảnh báo khả năng xảy ra kết quả xấu.
ch0|Từ e4, mã trắng có thể đi đến đâu trên bàn trống?|f6|e5|h4|Mã đi hai ô theo một chiều và một ô vuông góc.
ch0|Vua đang bị chiếu. Bạn cần làm gì?|Thoát chiếu ngay|Nhập thành ngay|Bỏ qua lượt|Chỉ nước loại bỏ chiếu mới hợp lệ.
ch1|Thế chĩa đôi là gì?|Một quân tấn công hai mục tiêu|Hai quân bảo vệ vua|Đổi hai tốt|Tìm nước vừa chiếu vừa tấn công hậu.
ch1|Quân nào có thể nhảy qua các quân khác?|Mã|Xe|Tượng|Mã có thể tạo đòn chĩa dù đường đi bị chắn.
ch2|Đen hết nước đi hợp lệ và vua không bị chiếu. Kết quả?|Hòa|Trắng thắng|Đen thắng|Đây là thế hết nước đi, còn gọi là stalemate.
ch2|Vua và quân nào có thể ép chiếu hết một vua trơ?|Xe|Một tượng|Một mã|Xe cắt hàng hoặc cột để ép vua đối phương ra biên.
`
  .trim()
  .split('\n')
  .map((x) => x.split('|'));

function question(level, ask, choices, why, tag, seed, sound = '') {
  const right = Math.abs(seed) % choices.length;
  return {
    level,
    ask,
    answers: choices.slice(choices.length - right).concat(choices.slice(0, choices.length - right)),
    right,
    why,
    tag,
    sound,
  };
}
export function placement(t, seed = 0) {
  const allowed = stages(t).map((s) => s.id);
  return entries
    .filter(([id]) => allowed.includes(id))
    .map(([id, q, a, b, c, why], i) =>
      question(
        id,
        q,
        [a, b, c],
        why,
        t === 'chess' ? 'chess' : 'context',
        seed + i * i + Math.floor(i / 2),
      ),
    );
}
export function terms(t, l, words = [], han = []) {
  let rows;
  if (t === 'toeic')
    rows = Array.from(
      { length: (paths[l].end - paths[l].start) * 50 },
      (_, i) => words[wordAtStep(paths[l].start * 50 + i)],
    )
      .filter(Boolean)
      .map((w) => [w.word, w.vi, w.example]);
  else if (t === 'hsk')
    rows = han.map(([, w, r, v, , sample]) => [
      w,
      v,
      r + (Array.isArray(sample) ? ' · ' + sample[0] : ''),
    ]);
  else
    rows = modules
      .filter((u) => u.track === t && u.level === l)
      .flatMap((u) => u.words.map(([w, v, p]) => [w, v, p || u.source]));
  const seen = new Set();
  return rows.filter(
    ([w, v]) => w && v && !seen.has(w) && !seen.has(v) && seen.add(w) && seen.add(v),
  );
}
export function weekly(t, l, round, rows, method = 'mixed') {
  if (t === 'chess') return placement(t, round);
  const n = rows.length,
    qs = [];
  for (let k = 0; k < Math.min(n, 8); k++) {
    const i = (round * 8 + k) % n,
      [w, v, ex] = rows[i];
    const listen = method === 'listen' || (method === 'mixed' && k % 2 === 1);
    const opts = [0, 1, 2, 3].map((j) => rows[(i + j) % n][1]);
    qs.push(
      question(
        l,
        listen ? 'Nghe và chọn nghĩa phù hợp' : w,
        opts,
        w + ' · ' + v + ' · ' + ex,
        listen ? 'listen' : 'vocab',
        round * 7 + i * 3 + Math.floor(i / 3),
        listen ? w : '',
      ),
    );
  }
  const chapter = chapters[l].items;
  for (let k = 0; k < 2; k++) {
    const i = (round * 2 + k) % chapter.length,
      a = chapter[i];
    qs.push(
      question(
        l,
        a.text,
        [0, 1, 2].map((j) => chapter[(i + j) % chapter.length].vi),
        a.why,
        'context',
        i + round + k,
      ),
    );
  }
  return qs;
}
