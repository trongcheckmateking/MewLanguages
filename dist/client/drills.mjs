import { jlptDrills } from './jlpt-context.mjs';
import { byId } from './modules.mjs';
import { nativeTracks, targetFor } from './targets.mjs';

// Additional context questions, with the answer and two distractors.
const extra = Object.fromEntries(
  `h1d|书在哪儿？|桌子下|椅子上|书包里|桌子下 là dưới bàn.|我___学校。|在|很|也|在 đứng trước địa điểm.
h2d|我怎么回家？|坐公共汽车|走路|骑车|Người nói sẽ đi xe buýt về nhà.|他已经回家___。|了|着|从|已经…了 cho biết việc đã hoàn tất.
h3d|去图书馆借书前做了什么？|吃早饭|去上课|看电影|先去附近吃早饭 diễn ra trước 再回来借书.|我到车站___发现没带票。|才|比|越|才 nhấn mạnh đến nơi rồi mới phát hiện.
h4d|哪种课程比较便宜？|网上的|周末的摄影班|两种一样|网上的课程比较便宜 mô tả khóa học trực tuyến.|老师让我___拍一次。|重新|从来|尽管|重新 đặt trước động từ làm lại.
h5d|公司要求员工做什么？|取消多余的预约|预订更多房间|延长会议|不必要的 và 多余的 đều nói tới phần không cần thiết.|房间不够，___我们分两组。|因此|除非|尽管|因此 dẫn ra hệ quả.
h6d|什么会影响投诉的数量？|反馈手续的复杂程度|办公地点的面积|员工的年龄|繁琐的渠道 có thể khiến khách ngại phản hồi.|___流程太复杂，顾客就会放弃。|若|尽管|不仅|若…就… nêu giả thiết và hệ quả.
h79d|哪一因素会影响档案的构成？|材料的留存条件|读者的年龄结构|研究者的工作年限|Điều kiện lưu giữ làm thay đổi tập tư liệu ta quan sát được.|若忽略差异，___可能得出片面结论。|便|即使|一旦|便 nối điều kiện với hệ quả trong văn viết.
j5d|何曜日に会いますか。|土曜日|金曜日|日曜日|どようび là thứ Bảy.|友達___会います。|と|で|を|と đánh dấu người mình gặp.
j4d|だれが電話をくれましたか。|店員さん|友達|先生|が đánh dấu người gọi.|財布を取り___戻りました。|に|で|の|Động từ bỏ ます đi cùng に để chỉ mục đích.
j3d|会議はいつですか。|午後|午前中|夜中|午後に変更 nghĩa là đổi sang buổi chiều.|前の日に読んで___ください。|おいて|おきて|おくて|ておく chỉ hành động chuẩn bị trước.
j2d|なぜ窓口で返すのですか。|破損を防ぐため|料金を払うため|利用者を減らすため|破損を防ぐため cho biết lý do.|貸出期間は一週間です。___、雑誌は三日です。|ただし|つまり|あるいは|ただし cho biết ngoại lệ.
j1d|本来の手段とは何か。|成果を記録すること|実践を怠ること|人員を減らすこと|Ghi chép vốn chỉ là cách làm rõ thành quả.|これは努力の結果___。|にほかならない|にひきかえ|にもまして|にほかならない dùng để khẳng định bản chất.
a11|When do they walk?|Every morning|On Sunday evenings|At midnight|Every morning diễn tả thói quen.|I ___ a student.|am|are|is|I đi với am.
a21|What can the speaker bring?|Tickets|A library card|A bus timetable|I can bring the tickets là lời đề nghị.|I ___ the bus yesterday.|missed|miss|am missing|Yesterday thường đi với quá khứ đơn.
a22|How would the customer like to pay?|By card|In cash|By bank transfer|By card là bằng thẻ.|Could I have a glass ___ water?|of|at|on|A glass of dùng để chỉ một cốc đồ uống.
a23|When does the shift start?|At eight|At six|At noon|At eight nghĩa là lúc tám giờ.|I usually ___ guests.|help|helps|helped|Với I dùng động từ nguyên mẫu ở hiện tại đơn.
a24|What does the customer still have?|The receipt|The original box|A gift card|Receipt là hóa đơn mua hàng.|I ___ the shirt yesterday.|bought|buy|buying|Bought là quá khứ của buy.
b11|How often is the challenge held?|Once a week|Once a day|Twice a month|Weekly nghĩa là hằng tuần.|I joined ___ I wanted advice.|because|despite|due to|Because đứng trước một mệnh đề.
b12|What could be shared later?|A recording link|An attendance list|A room number|Record và share a link cùng chỉ bản ghi buổi học.|We could ___ the workshop.|record|recording|recorded|Sau could dùng động từ nguyên mẫu.
b13|What did they buy?|A small painting|An umbrella|A ticket|Ended up buying kể lại kết quả cuối cùng.|We ended up ___ a painting.|buying|buy|to buy|End up đi với động từ thêm ing.
b21|Who might be discouraged?|Students|Committee members|Tourists|The proposed fee may discourage students cho biết đối tượng bị ảnh hưởng.|I would appreciate it if you ___ consider this.|could|must|shall|Could làm cho lời đề nghị nhẹ nhàng hơn.
b22|What may improve concentration?|Working from home|Spontaneous discussion|A fixed schedule|May chỉ khả năng, không khẳng định chắc chắn.|Shared offices ___ to encourage discussion.|tend|tends|tending|Chủ ngữ số nhiều dùng tend.
b23|What will many commuters probably still use?|The bus|A bicycle|The train|Still take the bus là dự đoán của người nói.|The route is popular, ___ it has a gap.|yet|so that|because of|Yet nối hai ý tương phản.
c11|Why is a single explanation risky?|Several changes occurred together.|Attendance fell sharply.|The fees doubled.|Lịch và phương tiện công cộng cũng thay đổi.|Had the timetable stayed the same, the outcome ___ different.|might have been|might been|might having been|Had cộng chủ ngữ và quá khứ phân từ là đảo ngữ điều kiện quá khứ.
c12|Whose needs are singled out?|People working shifts|Weekend volunteers|Schoolchildren|Shift workers là những người làm theo ca.|The proposal could yield savings without ___ access on weekdays.|restricting|restrict|to restrict|Sau giới từ without dùng danh động từ.
c13|How would you describe the tone?|Wryly critical|Entirely approving|Deeply apologetic|Lời khen đặt cạnh chi tiết sáu màn hình tạo sắc thái mỉa nhẹ.|Only after six steps ___ a booking.|can a visitor amend|a visitor can amend|a visitor amends|Only after đứng đầu câu kéo theo đảo trợ động từ.
h1|Người nói học ngôn ngữ gì?|Tiếng Trung|Tiếng Anh|Tiếng Nhật|汉语 là tiếng Trung.|我___学校学习汉语。|在|和|叫|在 đứng trước nơi diễn ra hành động.
h2|Họ định làm gì?|Xem phim|Chơi bóng|Đi mua sắm|看电影 là xem phim.|我们一起___电影。|看|喝|听|看 đi với 电影.
h3|Chênh lệch thời gian là bao lâu?|10 phút|15 phút|20 phút|十分钟 nghĩa là 10 phút.|因为下雨，___我坐地铁。|所以|虽然|但是|因为 đi với 所以 để nối nguyên nhân và kết quả.
h4|Nhóm có kịp hạn không?|Có|Không|Chưa biết|按时完成 nghĩa là hoàn thành đúng hạn.|大家___把任务完成了。|终于|从来没|还没|终于 nhấn mạnh kết quả sau nỗ lực, phù hợp với 了.
h5|Theo tác giả, cần hiểu điều gì để tóm tắt chính xác?|Logic của bài|Tốc độ đọc|Độ dài bài|文章的逻辑 là logic của văn bản.|与其追求速度，___停下来思考。|不如|尽管|除非|与其…不如… đưa ra giải pháp ưu tiên.
h6|Hai yếu tố cần cân bằng là gì?|Hiệu quả và công bằng|Tốc độ và chi phí|Thiết kế và quy mô|兼顾 là quan tâm đồng thời cả hai.|关键并非外观，___居民的实际需求。|而是|不仅|以便|并非…而是… điều chỉnh nhận định.
h79|Mẫu có hạn chế nào?|Bỏ sót khác biệt vùng miền|Quá ít người|Thiếu ngày phỏng vấn|忽略了地区差异 nêu sai sót của quy trình lấy mẫu.|样本固然可观，结果___可能有偏差。|却|以便|从而|固然…却… nhượng bộ rồi nêu giới hạn.
j5b|Người nói mua hàng ở đâu?|Cửa hàng|Trường học|Sân ga|店で chỉ nơi mua hàng.|赤いりんごを___。|ください|です|でした|ください dùng để yêu cầu một món đồ.
j5c|Khi nào tàu khởi hành?|Bốn giờ|Hai giờ|Ba giờ|四時 là bốn giờ.|二時___三時まで待ちます。|から|を|で|から nêu điểm đầu của khoảng thời gian.
j4b|Ai tìm thấy chiếc ví?|Tài xế|Hành khách|Người gọi điện|運転手が chỉ người tìm thấy ví.|運転手が私の財布を見つけて___。|くれました|あげました|もらいました|くれる thể hiện việc người khác làm giúp tôi.
j4c|Điện thoại có thể không hoạt động ở đâu?|Trên núi|Trong thư viện|Ở nhà|山では là ở trên núi.|地図を印刷して___。|おきました|なりました|しそうです|ておく diễn tả việc chuẩn bị trước.
j3b|Thay đổi có hiệu lực từ khi nào?|Tháng sau|Hôm nay|Tuần tới|来月から cho biết từ tháng tới.|貸し出しは四時まで___限られる。|に|を|で|に限られる biểu thị giới hạn.
j3c|Người nói cảm thấy thế nào khi trình bày thật?|Vẫn hơi hồi hộp|Hoàn toàn bình tĩnh|Rất tức giận|少し緊張した là hơi căng thẳng.|原稿を見なくても話せる___なった。|ように|ために|ことが|ようになる diễn tả thay đổi khả năng.
j2b|Điều gì dự kiến tăng?|Chi phí bảo trì|Thời gian làm việc|Diện tích văn phòng|維持費の増加 là tăng chi phí duy trì.|両者を比較の___、判断します。|上で|せいで|最中で|比較の上で nghĩa là sau khi so sánh.
j2c|Người chưa có kinh nghiệm có thể ứng tuyển không?|Có|Chỉ khi nộp phí|Không|経験の有無にかかわらず nghĩa là bất kể kinh nghiệm.|通訳の担当者に___研修が必須だ。|限り|ついての|わたる|に限り giới hạn phạm vi áp dụng.
j1b|Điều tác giả thừa nhận ở phần đầu là gì?|Số phản hồi lớn|Mẫu đại diện tốt|Dữ liệu đã đủ|数こそ多いものの thừa nhận số lượng trước khi nêu hạn chế.|判断に___資料を集める。|足る|おけると|すぎたら|に足る nghĩa là đủ làm căn cứ.
j1c|Điều gì có thể chịu tổn hại khi phố cổ mất đi?|Sức hút du lịch|Tốc độ xây dựng|Nguồn cung hàng hóa|観光の魅力 là sức hấp dẫn du lịch.|利便性と___街並みを失う。|引き換えに|いえども|しての|と引き換えに nêu sự đánh đổi.
j5|Người nói dậy lúc mấy giờ?|7 giờ|6 giờ|8 giờ|七時 là 7 giờ.|友達___勉強します。|と|の|を|と chỉ người cùng thực hiện hành động.
j4|Ai sẽ phụ giúp?|Em gái|Bạn học|Anh trai|妹 là em gái của người nói.|雨が降りそう___、家にいます。|なので|を|だとき|Với そう chỉ dấu hiệu, dùng そうなので để nối lý do.
j3|Người nói đi bộ đến đâu?|Nhà ga|Bệnh viện|Công viên|駅まで đánh dấu điểm đến.|健康の___、毎日歩きます。|ために|うちで|ほうが|Danh từ + のために nêu mục đích.
j2|Thư viện đóng cửa từ khi nào?|Tháng tới|Tuần sau|Hôm nay|来月から nghĩa là từ tháng tới.|予約済みの資料___、受け取れます。|に限り|に反して|を問わず|に限り giới hạn phạm vi áp dụng.
j1|Điều gì có thể bị ảnh hưởng khi quá chú trọng số liệu?|Sáng kiến tại nơi làm việc|Số lượng nhân viên|Thời gian nghỉ|現場の工夫 chỉ những sáng kiến trong công việc thực tế.|効率を上げても、質が向上する___。|とは限らない|ために|どころで|とは限らない phủ nhận tính tất yếu.`
    .split('\n')
    .map((row) => {
      const [id, ...rest] = row.split('|');
      return [id, rest];
    }),
);

const kana =
  'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const romaji =
  'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(
    ' ',
  );
export const kanaRows = Array.from(kana, (h, i) => [
  h,
  String.fromCharCode(h.charCodeAt(0) + 96),
  romaji[i],
]);
function item([label, right, x, y, why], seed, sound = '') {
  const choices = [x, y],
    answer = (seed * 7 + Math.floor(seed / 3)) % 3;
  choices.splice(answer, 0, right);
  return { label, choices, answer, why, sound };
}
export const optionsFor = (t) =>
  t === 'hsk'
    ? ['script', 'listening', 'reading', 'grammar']
    : t === 'jlpt'
      ? ['kana', 'script', 'grammar', 'reading', 'listening']
      : ['listening', 'reading', 'grammar'];
export function questionsFor(id, key) {
  const u = byId.get(id);
  if (!u || !nativeTracks.includes(u.track) || !optionsFor(u.track).includes(key)) return [];
  const rows = jlptDrills.get(id) ?? extra[id],
    seed = id.charCodeAt(id.length - 1);
  if (key === 'script')
    return u.words.map(([term, meaning, reading], i) =>
      item(
        [
          'Chọn cách đọc của ' + term,
          reading,
          u.words[(i + 1) % 5][2],
          u.words[(i + 3) % 5][2],
          term + ' · ' + reading + ' · ' + meaning,
        ],
        seed + i,
      ),
    );
  if (key === 'kana')
    return kanaRows.map(([h, k, r], i) =>
      item(
        [
          'Chọn Katakana tương ứng với ' + h,
          k,
          kanaRows[(i + 12) % 46][1],
          kanaRows[(i + 28) % 46][1],
          h + ' · ' + k + ' · ' + r,
        ],
        i + 2,
      ),
    );
  if (key === 'grammar') return [u.questions[6], item(rows.slice(5), seed + 2)];
  if (key === 'reading') return [u.questions[5], item(rows.slice(0, 5), seed + 1)];
  return [...[1, 3].map((i) => u.questions[i]), { ...item(rows.slice(0, 5), seed + 2, u.source) }];
}
export function validPractice(data) {
  return Object.entries(data).every(([key, row]) => {
    const [id, kind, word] = key.split('.');
    if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
    const task = targetFor(id, kind, Number(word ?? 0));
    if (task)
      return (
        task.key === key &&
        Object.keys(row).every((k) => ['text', 'done'].includes(k)) &&
        typeof row.text === 'string' &&
        row.text.length <= 3000 &&
        typeof row.done === 'boolean'
      );
    const items = questionsFor(id, kind);
    return (
      key === id + '.' + kind &&
      items.length &&
      Object.keys(row).every((k) => ['answers', 'best'].includes(k)) &&
      Array.isArray(row.answers) &&
      row.answers.length === items.length &&
      row.answers.every((a) => Number.isInteger(a) && a >= 0 && a < 3) &&
      Number.isInteger(row.best) &&
      row.best >= 0 &&
      row.best <= items.length
    );
  });
}
export function checkDrill(id, key, answers) {
  const qs = questionsFor(id, key);
  if (
    !qs.length ||
    !Array.isArray(answers) ||
    qs.length !== answers.length ||
    !answers.every((n) => Number.isInteger(n) && n >= 0 && n < 3)
  )
    return null;
  const correct = qs.filter((q, i) => answers[i] === q.answer).length;
  return {
    correct,
    score: Math.round((100 * correct) / qs.length),
    checks: qs.map(({ answer, why }) => ({ answer, why })),
  };
}
