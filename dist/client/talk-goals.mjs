// Vietnamese scaffolding is deliberately separate from the exact audio transcript.
const levels = {
  t0: [0, 'Dùng một câu ngắn có số lượng hoặc giờ cụ thể.'],
  t200: [0, 'Nêu đủ người, việc và thời gian rồi hỏi lại một chi tiết.'],
  t400: [1, 'Xác nhận thông tin bằng một câu hỏi và giải thích lý do bằng because.'],
  t600: [1, 'Đưa hai phương án, so sánh chi phí hoặc thời gian rồi chốt một phương án.'],
  t800: [
    2,
    'Nêu hạn chế bằng provided that hoặc subject to, rồi xác nhận trách nhiệm và thời hạn.',
  ],
  a1: [0, 'Trả lời trực tiếp bằng một câu có chủ ngữ và động từ.'],
  a2: [0, 'Nói hai ý nối bằng and hoặc but. Kết thúc bằng một yêu cầu lịch sự.'],
  b1: [1, 'Nêu lựa chọn, lý do và một ví dụ cá nhân cụ thể.'],
  b2: [2, 'So sánh hai lựa chọn, nhượng bộ một ý bằng although rồi bảo vệ quan điểm.'],
  c1: [2, 'Chỉ ra giả định, nêu ngoại lệ và điều chỉnh kết luận nếu thiếu bằng chứng.'],
  1: [0, 'Trả lời bằng một cụm quen thuộc, rồi nói thành câu với 我.'],
  2: [0, 'Dùng 想 hoặc 可以 để nói mong muốn và hỏi lại một chi tiết.'],
  3: [1, 'Nối lý do và kết quả bằng 因为…所以…, rồi kiểm tra người nghe đã hiểu.'],
  4: [1, 'Dùng 虽然…但是… để giải thích trở ngại và đưa giải pháp.'],
  5: [2, 'Dùng 与其…不如… để cân nhắc hai phương án và nêu lý do.'],
  6: [2, 'Phân biệt nguyên nhân và hệ quả, rồi nêu ngoại lệ bằng 未必.'],
  '7-9': [
    2,
    'Trình bày hai cách hiểu, đánh giá giới hạn và diễn đạt lại bằng văn phong trang trọng.',
  ],
  n5: [0, 'Dùng です hoặc ます và thêm một danh từ cụ thể.'],
  n4: [0, 'Dùng ので để nêu lý do và ～てもいいですか để xin phép.'],
  n3: [1, 'Nêu điều đã thay đổi và đề xuất phương án bằng ～たらどうですか.'],
  n2: [2, 'Đưa ra ngoại lệ với ただし rồi xác nhận điều kiện bằng cách nói lịch sự.'],
  n1: [2, 'Phản biện dè dặt bằng ～とは限らない và tóm tắt điểm hai bên đồng ý.'],
};
const prompts = {
  cafe: [
    'Bạn muốn bao nhiêu phần?',
    'Nếu món hết, bạn chọn gì và vì sao?',
    'Quán tính nhầm tiền. Bạn sẽ đề nghị đối chiếu hóa đơn thế nào?',
  ],
  exchange: [
    'Món đồ quá nhỏ hay quá lớn?',
    'Nếu không còn đúng cỡ, bạn muốn đổi sang mẫu nào?',
    'Cửa hàng hết hàng và chỉ đề nghị phiếu mua. Bạn thương lượng hoàn tiền ra sao?',
  ],
  meet: [
    'Bạn rảnh lúc mấy giờ?',
    'Đồng nghiệp đến muộn, bạn sẽ dời cuộc họp thế nào?',
    'Hai nhóm ở hai múi giờ khác nhau. Cách chia sẻ bất tiện nào công bằng?',
  ],
  hotel: [
    'Bạn ở mấy đêm?',
    'Phòng quá ồn. Bạn muốn đổi phòng thế nào?',
    'Khách sạn đã hết phòng. Bạn đề xuất bồi hoàn gì và xác nhận ra sao?',
  ],
  interview: [
    'Bạn thích làm việc gì?',
    'Bạn đã sửa một lỗi trong lúc làm việc thế nào?',
    'Một dự án trễ hạn nhưng chất lượng cao. Bạn sẽ đánh giá kết quả thế nào?',
  ],
  proposal: [
    'Bạn thích phương án nào?',
    'Bạn sẽ thử ý tưởng trong một tuần thế nào?',
    'Nếu số liệu ban đầu mâu thuẫn với dự đoán, khi nào nên dừng thử nghiệm?',
  ],
};
export function speakingGoal(level, scene) {
  const [tier, criterion] = levels[level];
  return {
    criterion,
    follow: scene === 'exchange' ? exchange[level].question : prompts[scene][tier],
  };
}
// Bonus turns keep existing recorded answers and their reference text intact.
export const exchange = Object.fromEntries(
  `
t0|What size do you need?|Size eight, please.|Nói cỡ giày cần đổi.
t200|When can you come back?|I can come back at five. Is that OK?|Nêu giờ và hỏi lại.
t400|Can we send them to your office?|Could you confirm the delivery date? I'll be away on Friday.|Xác nhận ngày giao và nêu ngày vắng mặt.
t600|Would you prefer delivery or collection?|Delivery costs more, so I'll collect them tomorrow. Could you reserve a pair?|So sánh phí và nhờ giữ hàng.
t800|May we ship a substitute model?|We can accept a substitute provided that the specifications match and you confirm the price in writing by noon.|Chấp thuận có điều kiện và chốt thời hạn.
a1|What colour do you want?|I want black shoes.|Nói màu bạn muốn.
a2|Is this pair OK?|I like the colour, but they're too small. Can I try a bigger size, please?|Nêu điểm thích, vấn đề và yêu cầu.
b1|Can you wait until Monday?|I'd prefer a refund because I need shoes for a wedding this weekend.|Nêu lựa chọn và lý do cá nhân.
b2|We've sold out. Would you accept store credit?|Although a voucher might suit a regular customer, I'm leaving town tomorrow. Could you confirm when a refund would reach my account?|Giải thích vì sao không dùng được phiếu và hỏi thời gian hoàn tiền.
c1|Would an online voucher resolve the issue?|That assumes I can order from abroad. Unless international delivery is included, a refund would be a more practical solution.|Chỉ ra giả định và điều kiện có thể làm thay đổi lựa chọn.
1|你要什么颜色？|我要红色的。|Nói màu đỏ.|Nǐ yào shénme yánsè?|Wǒ yào hóngsè de.
2|你还想试试吗？|我想试试大的，可以吗？|Xin thử cỡ lớn.|Nǐ hái xiǎng shìshi ma?|Wǒ xiǎng shìshi dà de, kěyǐ ma?
3|为什么要换？|因为这双鞋太小了，所以我想换一双。|Giải thích lý do đổi.|Wèishénme yào huàn?|Yīnwèi zhè shuāng xié tài xiǎo le, suǒyǐ wǒ xiǎng huàn yì shuāng.
4|换个颜色可以吗？|虽然我喜欢这个颜色，但是大小更重要。能试试黑色的吗？|Nêu ưu tiên về cỡ giày và hỏi màu khác.|Huàn ge yánsè kěyǐ ma?|Suīrán wǒ xǐhuan zhège yánsè, dànshì dàxiǎo gèng zhòngyào. Néng shìshi hēisè de ma?
5|您愿意等补货吗？|与其等两个星期，不如换个款式。下周我就要出差了。|So sánh chờ hàng với đổi kiểu.|Nín yuànyì děng bǔhuò ma?|Yǔqí děng liǎng ge xīngqī, bùrú huàn ge kuǎnshì. Xià zhōu wǒ jiù yào chūchāi le.
6|给您优惠券怎么样？|优惠券未必能解决问题。我很少来这家店，能直接退款吗？|Giải thích hạn chế của phiếu giảm giá.|Gěi nín yōuhuìquàn zěnmeyàng?|Yōuhuìquàn wèibì néng jiějué wèntí. Wǒ hěn shǎo lái zhè jiā diàn, néng zhíjiē tuìkuǎn ma?
7-9|您如何理解这项退换规定？|若仅限换货，缺货时顾客便无从选择。烦请明确在这种情况下能否退款。|Nêu khoảng trống trong quy định và đề nghị làm rõ.|Nín rúhé lǐjiě zhè xiàng tuìhuàn guīdìng?|Ruò jǐnxiàn huànhuò, quēhuò shí gùkè biàn wúcóng xuǎnzé. Fánqǐng míngquè zài zhè zhǒng qíngkuàng xià néngfǒu tuìkuǎn.
n5|何色がいいですか。|白がいいです。|Chọn màu trắng.|なにいろが いいですか。|しろが いいです。
n4|こちらはいかがですか。|少し小さいので、別の靴を試してもいいですか。|Xin phép thử đôi khác.|こちらは いかがですか。|すこし ちいさいので、べつの くつを ためしても いいですか。
n3|来週までお待ちいただけますか。|予定が変わったので、ほかの店に在庫がないか調べていただけますか。|Nhờ kiểm tra chi nhánh khác.|らいしゅうまで おまちいただけますか。|よていが かわったので、ほかの みせに ざいこが ないか しらべていただけますか。
n2|ご自宅にお送りしましょうか。|お願いします。ただし、平日は不在ですので、週末に指定していただけますか。|Đồng ý nhận hàng và xin giao cuối tuần.|ごじたくに おおくりしましょうか。|おねがいします。ただし、へいじつは ふざいですので、しゅうまつに していしていただけますか。
n1|同じ型なら問題ないでしょうか。|同じ型でも足に合うとは限りません。試着した上で決めさせていただければ幸いです。|Phản biện nhẹ và xin quyết định sau khi thử.|おなじ かたなら もんだいないでしょうか。|おなじ かたでも あしに あうとは かぎりません。しちゃくした うえで きめさせていただければ さいわいです。
`
    .trim()
    .split('\n')
    .map((line) => {
      const [level, question, sample, task, askReading, replyReading] = line.split('|');
      return [level, { question, sample, task, askReading, replyReading }];
    }),
);
