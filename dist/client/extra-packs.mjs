// Stable pack IDs and order are part of saved progress. Each line contains a
// short context, a question, three options and feedback, plus optional reading.
const source = `
@delivery|toeic|t200|Giao hàng tận nơi|TOEIC · 200 – 400
Our driver will arrive between ten and noon.|Đơn hàng đến khi nào?|Từ 10 giờ đến trưa|Sau 12 giờ|Đúng 10 giờ|Between… and… chỉ một khoảng thời gian. Noon là 12 giờ trưa.
Leave the package with the receptionist if I am out.|Nếu khách đi vắng, giao cho ai?|Lễ tân|Tài xế khác|Bảo vệ|Leave something with someone là gửi món đồ cho người đó giữ.
Please sign both copies of the receipt.|Khách cần ký bao nhiêu bản?|Hai bản|Một bản|Ba bản|Both dùng cho cả hai. Receipt trong ngữ cảnh này là biên nhận.
The delivery fee is included in the price.|Người mua cần làm gì với phí giao hàng?|Không cần trả thêm|Trả bằng tiền mặt|Xin hoàn tiền|Included in the price nghĩa là giá đã bao gồm khoản này.
@refund|toeic|t400|Xử lý đơn hàng đổi trả|TOEIC · 400 – 600
Customers may return unused goods within fourteen days of purchase.|Mốc 14 ngày được tính từ đâu?|Ngày mua|Ngày giao|Ngày mở hộp|Of purchase xác định mốc bắt đầu. Unused còn cho biết hàng phải chưa qua sử dụng.
A receipt is required unless you paid by card.|Ai có thể không cần hóa đơn?|Người thanh toán bằng thẻ|Khách mua lần đầu|Người trả tiền mặt|Unless nêu ngoại lệ cho điều kiện ngay trước nó.
We can offer store credit in lieu of a refund.|Cửa hàng đề xuất giải pháp nào?|Cấp khoản để mua hàng sau|Hoàn tiền ngay|Gia hạn bảo hành|In lieu of là thay cho. Store credit chỉ dùng để mua hàng tại cửa hàng.
Allow five working days for the amount to appear in your account.|Thời gian chờ tính theo gì?|Ngày làm việc|Mọi ngày trong tuần|Giờ mở cửa|Working days thường không tính những ngày cửa hàng hoặc ngân hàng nghỉ làm.
@vendor|toeic|t600|Thương lượng với nhà cung cấp|TOEIC · 600 – 800
The quote is valid through Friday, subject to stock availability.|Điều gì có thể ngăn khách hưởng báo giá?|Kho hết hàng|Khách đặt vào thứ Năm|Văn phòng đổi địa chỉ|Subject to biểu thị điều kiện. Through Friday vẫn bao gồm thứ Sáu.
We have yet to receive the revised invoice.|Hóa đơn điều chỉnh hiện ra sao?|Bên mua chưa nhận được|Đã thanh toán xong|Đã bị hủy|Have yet to do nhấn mạnh hành động chưa xảy ra cho tới hiện tại.
The supplier agreed to waive the handling charge provided we doubled the order.|Khi nào phí xử lý được miễn?|Khi đặt số lượng gấp đôi|Khi thanh toán hai lần|Khi tự lấy hàng|Provided đưa ra điều kiện. Waive a charge là miễn một khoản phí.
Had we confirmed earlier, we could have secured the lower rate.|Người nói hàm ý điều gì?|Đã bỏ lỡ mức giá thấp|Đã xác nhận sớm|Vẫn chắc chắn được giảm|Had we confirmed là dạng đảo của If we had confirmed. Điều kiện trong quá khứ đã không xảy ra.
@audit|toeic|t800|Đọc kỹ điều khoản hợp đồng|TOEIC · 800 – 990
The committee endorsed the proposal in principle but stopped short of allocating funds.|Hội đồng đã quyết định đến đâu?|Ủng hộ chủ trương, chưa cấp tiền|Cấp toàn bộ ngân sách|Bác bỏ đề xuất|Stop short of doing something là chưa đi đến bước đó. Tách sự ủng hộ khỏi quyết định cấp vốn.
The extension is contingent on the tenant having settled all outstanding charges.|Trước khi gia hạn, bên thuê phải làm gì?|Trả hết các khoản còn nợ|Đóng trước tiền năm sau|Ký với nhà cung cấp mới|Contingent on là phụ thuộc vào. Outstanding charges ở đây là phí chưa thanh toán.
The revised terms supersede all prior agreements save for the confidentiality clause.|Điều khoản cũ nào còn hiệu lực?|Bảo mật|Bồi thường|Chấm dứt hợp đồng|Save for có nghĩa ngoại trừ. Supersede là thay thế văn bản có trước.
The projected savings, while substantial, hinge on an assumption the auditors have questioned.|Điểm yếu của dự báo là gì?|Giả định nền tảng còn gây tranh cãi|Khoản tiết kiệm quá nhỏ|Không ai kiểm toán dự báo|Hinge on là phụ thuộc chặt chẽ. While substantial nhượng bộ về quy mô, không xác nhận tính chắc chắn.
@hello|aptis|a1|Lần đầu đến lớp|Aptis · A1
My name is Mai. I am from Hue.|Mai đến từ đâu?|Huế|Hà Nội|Đà Nẵng|I am from… dùng để giới thiệu quê quán.
This is my brother. His name is Ben.|Ben là ai?|Anh hoặc em trai của người nói|Thầy giáo|Bạn cùng bàn|Brother có thể chỉ anh trai hoặc em trai. Câu không nêu tuổi.
I study English on Mondays.|Người nói học vào thứ mấy?|Thứ Hai|Thứ Năm|Chủ nhật|On Mondays diễn tả lịch lặp lại vào các thứ Hai.
Could you repeat that, please?|Người nói muốn gì?|Nghe lại|Rời lớp|Mượn sách|Repeat là nhắc lại. Could you… please là mẫu yêu cầu lịch sự.
@meet|aptis|a2|Dời lịch sau giờ học|Aptis · A2
I cannot make it at four. Is half past five OK?|Người nói đề xuất giờ nào?|17 giờ 30|16 giờ 30|17 giờ 15|Half past five là 5 giờ rưỡi. Không thể đến lúc 4 giờ là lý do phải đổi.
Let's meet outside the library instead of at the café.|Điểm hẹn mới ở đâu?|Bên ngoài thư viện|Trong quán cà phê|Bên trong thư viện|Instead of cho biết địa điểm cũ bị thay thế. Chú ý outside.
Could you bring the book I lent you?|Người nói muốn bạn mang gì?|Cuốn sách đã cho bạn mượn|Sách bạn mới mua|Thẻ thư viện|Lend là cho mượn. I lent you cho thấy người nói là người đưa sách.
Text me when you get there.|Khi nào cần nhắn tin?|Khi đến nơi|Trước khi đi|Khi về nhà|Get there là đến địa điểm được nhắc đến.
@balance|aptis|b2|Đưa ra góp ý cho câu lạc bộ|Aptis · B2
I appreciate the effort, although the timetable could be more flexible.|Ý kiến thực sự là gì?|Muốn thời khóa biểu linh hoạt hơn|Muốn hủy chương trình|Hoàn toàn hài lòng|Although mở phần nhượng bộ. Could be more… giúp góp ý nhẹ nhàng.
Were the fee reduced, more students might join.|Người nói dự đoán điều gì?|Giảm phí có thể tăng số người tham gia|Chắc chắn phải tăng phí|Đã có thêm sinh viên|Were the fee reduced là điều kiện giả định. Might chỉ khả năng.
I would be grateful if you could look into the matter.|Câu này phù hợp nhất với ai?|Người quản lý nhận thư góp ý|Bạn thân đang đùa|Em nhỏ đang chơi|I would be grateful if… là cách yêu cầu lịch sự trong thư trang trọng.
On balance, a smaller venue seems preferable despite the longer commute.|Người nói nghiêng về lựa chọn nào?|Nơi nhỏ hơn dù xa hơn|Nơi gần nhất|Hủy sự kiện|On balance báo hiệu kết luận sau khi cân nhắc. Despite nêu điểm bất lợi.
@station|hsk|2|Hỏi đường đến nhà ga|HSK 2
去车站怎么走？|Người nói hỏi gì?|Đường đến nhà ga|Giá vé|Giờ tàu đến|怎么走 dùng để hỏi đường. 去车站 là đi đến nhà ga.|Qù chēzhàn zěnme zǒu?
从这里一直往前走。|Chỉ dẫn là gì?|Đi thẳng về phía trước|Rẽ trái ngay|Quay lại|从这里 là từ đây. 一直往前走 là cứ đi thẳng.|Cóng zhèlǐ yìzhí wǎng qián zǒu.
车站在银行的左边。|Nhà ga nằm ở đâu?|Bên trái ngân hàng|Bên phải ngân hàng|Đối diện ngân hàng|A 在 B 的左边 nghĩa là A nằm bên trái B.|Chēzhàn zài yínháng de zuǒbian.
走路要十分钟。|Đi bộ mất bao lâu?|Mười phút|Năm phút|Một tiếng|要 ở đây chỉ thời gian cần dùng. 十分钟 là mười phút.|Zǒulù yào shí fēnzhōng.
@trip|hsk|3|Một chuyến đi cuối tuần|HSK 3
我打算周末去爬山。|Kế hoạch cuối tuần là gì?|Leo núi|Đi biển|Học lái xe|打算 đứng trước hành động dự định thực hiện. 爬山 là leo núi.|Wǒ dǎsuàn zhōumò qù páshān.
要是下雨，我们就改天去。|Nếu trời mưa thì sao?|Đổi sang ngày khác|Vẫn đi như cũ|Không bao giờ đi nữa|要是…就… thể hiện điều kiện. 改天 là để hôm khác.|Yàoshi xiàyǔ, wǒmen jiù gǎitiān qù.
别忘了把水带上。|Cần nhớ mang gì?|Nước|Máy ảnh|Tiền lẻ|把水带上 đưa đối tượng 水 lên trước động từ để nhấn mạnh việc mang theo.|Bié wàng le bǎ shuǐ dài shàng.
他比我早到了十分钟。|Ai tới sớm hơn?|Anh ấy, sớm mười phút|Tôi, sớm mười phút|Cả hai cùng lúc|A 比 B 早到 cho biết A tới trước B. 十分钟 nêu mức chênh lệch.|Tā bǐ wǒ zǎo dào le shí fēnzhōng.
@apply|hsk|4|Chuẩn bị phỏng vấn|HSK 4
请提前十分钟到达面试地点。|Ứng viên được yêu cầu gì?|Có mặt trước mười phút|Gọi trước mười phút|Đến sau giờ hẹn|提前 đặt trước lượng thời gian cần đến sớm.|Qǐng tíqián shí fēnzhōng dàodá miànshì dìdiǎn.
除了简历以外，还得带两张照片。|Ngoài sơ yếu lý lịch cần mang gì?|Hai ảnh|Một tờ đơn|Hai bản hợp đồng|除了…以外，还… dùng để bổ sung. 得 ở đây đọc là děi, nghĩa là phải.|Chúle jiǎnlì yǐwài, hái děi dài liǎng zhāng zhàopiàn.
虽然经验不多，但是她准备得很充分。|Người nói đánh giá cô ấy thế nào?|Ít kinh nghiệm nhưng chuẩn bị kỹ|Nhiều kinh nghiệm và chủ quan|Chưa chuẩn bị gì|虽然…但是… diễn đạt tương phản. 充分 là đầy đủ, kỹ càng.|Suīrán jīngyàn bù duō, dànshì tā zhǔnbèi de hěn chōngfèn.
结果要到下周才知道。|Khi nào mới biết kết quả?|Tuần sau|Ngày mai|Ngay hôm nay|要到…才… nhấn mạnh phải đợi đến mốc đó mới được.|Jiéguǒ yào dào xià zhōu cái zhīdào.
@service|hsk|5|Nhìn lại trải nghiệm mua sắm|HSK 5
与其一味降价，不如改善服务。|Tác giả đề xuất cách nào?|Cải thiện dịch vụ|Liên tục hạ giá|Cắt giảm nhân viên|与其 A，不如 B ưu tiên B hơn A. 一味 là cứ một mực làm gì.|Yǔqí yíwèi jiàngjià, bùrú gǎishàn fúwù.
这次调查针对的是首次购物的顾客。|Đối tượng khảo sát là ai?|Khách mua lần đầu|Tất cả nhân viên|Khách mua thường xuyên|针对 nêu đối tượng hướng tới. 首次 chỉ lần đầu tiên.|Zhè cì diàochá zhēnduì de shì shǒucì gòuwù de gùkè.
即使价格相同，顾客也未必会选择我们。|Giá bằng nhau thì sao?|Khách chưa chắc chọn chúng ta|Khách chắc chắn chọn chúng ta|Khách không bao giờ mua|即使…也… nêu giả định nhượng bộ. 未必 là chưa chắc.|Jíshǐ jiàgé xiāngtóng, gùkè yě wèibì huì xuǎnzé wǒmen.
投诉减少并不意味着问题已经解决。|Có thể kết luận điều gì?|Ít khiếu nại chưa chứng minh vấn đề đã hết|Đã giải quyết mọi vấn đề|Số khiếu nại đang tăng|并不意味着 phủ nhận suy luận từ một hiện tượng sang kết luận khác.|Tóusù jiǎnshǎo bìng bù yìwèizhe wèntí yǐjīng jiějué.
@urban|hsk|6|Đọc lập luận về đô thị|HSK 6
这项措施的成效尚有待观察。|Tác giả nhận định ra sao?|Cần thêm thời gian để đánh giá|Biện pháp đã thất bại|Hiệu quả đã rõ ràng|尚有待… thể hiện một việc vẫn cần làm trước khi kết luận.|Zhè xiàng cuòshī de chéngxiào shàng yǒudài guānchá.
与其说是空间不足，不如说是分配不均。|Tác giả cho rằng vấn đề chính là gì?|Phân bổ không đều|Thiếu không gian|Không có dân cư|与其说 A，不如说 B là chỉnh lại cách diễn giải từ A sang B.|Yǔqí shuō shì kōngjiān bùzú, bùrú shuō shì fēnpèi bù jūn.
方案一经公布，便引发了广泛讨论。|Khi nào thảo luận bắt đầu?|Ngay khi phương án được công bố|Trước khi có phương án|Sau khi dự án kết thúc|一经…便… nhấn mạnh sự kiện thứ hai xảy ra ngay sau sự kiện đầu.|Fāng'àn yì jīng gōngbù, biàn yǐnfā le guǎngfàn tǎolùn.
不能以牺牲环境为代价换取便利。|Người viết phản đối điều gì?|Đánh đổi môi trường lấy sự tiện lợi|Cải thiện giao thông|Thực hiện khảo sát|以…为代价 là lấy một điều làm cái giá phải trả.|Bù néng yǐ xīshēng huánjìng wéi dàijià huànqǔ biànlì.
@evidence|hsk|7-9|Phân biệt dẫn chứng và kết luận|HSK 7–9
样本的局限性使这一结论难以直接推广。|Vì sao khó khái quát kết luận?|Mẫu nghiên cứu có hạn chế|Dữ liệu quá mới|Chưa có kết luận|样本 là mẫu nghiên cứu. 推广 ở đây là mở rộng phạm vi áp dụng.|Yàngběn de júxiànxìng shǐ zhè yī jiélùn nányǐ zhíjiē tuīguǎng.
二者虽有相关性，却未必存在因果关系。|Điều gì chưa chắc đúng?|Có quan hệ nhân quả|Có sự tương quan|Có hai yếu tố|虽…却… tách tương quan đã thấy khỏi quan hệ nhân quả chưa được chứng minh.|Èrzhě suī yǒu xiāngguānxìng, què wèibì cúnzài yīnguǒ guānxì.
这一解释看似合理，实则忽略了关键变量。|Thái độ của người viết là gì?|Phê bình vì bỏ sót biến quan trọng|Hoàn toàn tán thành|Không đưa ra ý kiến|看似…实则… đối chiếu vẻ ngoài với bản chất thực.|Zhè yī jiěshì kànsì hélǐ, shízé hūlüè le guānjiàn biànliàng.
据此断言政策已奏效，未免言之过早。|Tác giả đánh giá kết luận thế nào?|Còn quá sớm để khẳng định|Đã được chứng minh đầy đủ|Hoàn toàn không liên quan|未免 dùng để nhận xét có phần phê bình. 言之过早 là nói quá sớm.|Jùcǐ duànyán zhèngcè yǐ zòuxiào, wèimiǎn yán zhī guò zǎo.
@rain|jlpt|n4|Một ngày đổi kế hoạch|JLPT N4
雨が降りそうなので、傘を持っていきます。|Vì sao người nói mang ô?|Có vẻ sắp mưa|Mưa đã tạnh|Để trả cho bạn|Động từ bỏ ます rồi thêm そう diễn tả dấu hiệu sắp xảy ra.|あめが ふりそうなので、かさを もっていきます。
駅に着いたら、電話してください。|Khi nào cần gọi điện?|Sau khi đến ga|Trước khi ra khỏi nhà|Khi tàu bắt đầu chạy|着いたら là khi đã đến. Mệnh đề sau là lời nhờ.|えきに ついたら、でんわして ください。
切符を買っておきました。|Vé đã được xử lý thế nào?|Đã mua sẵn|Đã làm mất|Định mua vào ngày mai|～ておく chỉ hành động chuẩn bị trước cho việc sau.|きっぷを かっておきました。
今日は歩かないで、バスで帰ります。|Người nói về nhà bằng gì?|Xe buýt|Đi bộ|Xe điện|～ないで là không làm việc thứ nhất mà làm việc khác.|きょうは あるかないで、バスで かえります。
@habits|jlpt|n3|Thay đổi thói quen học|JLPT N3
毎朝、新聞を読むようにしています。|Người nói đang cố duy trì điều gì?|Đọc báo mỗi sáng|Viết báo buổi tối|Mua sách cuối tuần|～ようにしている nhấn mạnh nỗ lực tạo thói quen.|まいあさ、しんぶんを よむように しています。
日本語のニュースが少しずつ分かるようになりました。|Điều gì đã thay đổi?|Dần hiểu được tin tức|Không còn nghe tin|Đã thành thạo mọi chủ đề|～ようになる diễn tả sự thay đổi về khả năng. 少しずつ là từng chút một.|にほんごの ニュースが すこしずつ わかるように なりました。
宿題をしている最中に、友達から電話がありました。|Điện thoại đến vào lúc nào?|Đang làm bài tập|Trước khi làm bài|Sau khi nộp bài|～最中に là đúng lúc một việc đang diễn ra.|しゅくだいを している さいちゅうに、ともだちから でんわが ありました。
辞書を引かずに読んでみました。|Người nói thử cách đọc nào?|Đọc không tra từ điển|Đọc to cùng bạn|Chép lại bản dịch|～ずに tương đương ～ないで. 辞書を引く là tra từ điển.|じしょを ひかずに よんでみました。
@policy|jlpt|n2|Hiểu thông báo nơi làm việc|JLPT N2
計画の変更に伴い、日程を見直します。|Vì sao phải xem lại lịch?|Kế hoạch đã thay đổi|Nhân viên xin nghỉ|Công việc đã hoàn tất|～に伴い chỉ sự thay đổi đi kèm một sự việc khác.|けいかくの へんこうに ともない、にっていを みなおします。
経験の有無を問わず、応募できます。|Ai có thể nộp đơn?|Cả người có và chưa có kinh nghiệm|Chỉ người có kinh nghiệm|Chỉ nhân viên nội bộ|～を問わず là bất kể. 有無 nói đến việc có hay không.|けいけんの うむを とわず、おうぼできます。
予算が限られている以上、優先順位を決める必要があります。|Điều gì cần làm khi ngân sách hạn chế?|Xác định thứ tự ưu tiên|Mở rộng tất cả hạng mục|Hoãn mọi cuộc họp|～以上 nêu thực tế dẫn đến trách nhiệm hoặc kết luận tất yếu.|よさんが かぎられている いじょう、ゆうせんじゅんいを きめる ひつようが あります。
本日に限り、受付時間を延長します。|Thay đổi này kéo dài bao lâu?|Chỉ hôm nay|Từ nay về sau|Mỗi cuối tuần|～に限り giới hạn phạm vi áp dụng. 延長 là kéo dài.|ほんじつに かぎり、うけつけじかんを えんちょうします。
@argument|jlpt|n1|Đọc sắc thái trong bài bình luận|JLPT N1
便利になったとはいえ、課題がなくなったわけではない。|Tác giả muốn nhấn mạnh điều gì?|Vẫn còn vấn đề dù đã tiện lợi hơn|Không còn vấn đề|Mọi thứ bất tiện hơn|～とはいえ nhượng bộ. ～わけではない bác bỏ kết luận tuyệt đối.|べんりに なったとはいえ、かだいが なくなった わけでは ない。
結論を急ぐあまり、重要な事実を見落としてしまった。|Vì sao sự thật quan trọng bị bỏ sót?|Quá vội kết luận|Thiếu dữ liệu ban đầu|Không có thời hạn|～あまり nêu nguyên nhân do hành động hoặc trạng thái vượt mức.|けつろんを いそぐ あまり、じゅうような じじつを みおとして しまった。
この制度は改善の余地こそあれ、廃止するには及ばない。|Người viết ủng hộ hành động nào?|Cải thiện và giữ lại hệ thống|Bãi bỏ ngay|Giữ nguyên vì hoàn hảo|～こそあれ thừa nhận hạn chế. ～には及ばない nghĩa là không cần đến mức đó.|この せいどは かいぜんの よちこそ あれ、はいしするには およばない。
当事者の声を聞かずして、実態は把握できない。|Điều kiện cần để hiểu thực tế là gì?|Lắng nghe người trong cuộc|Chỉ đọc báo cáo|Chờ thêm một năm|～ずして có nghĩa nếu không làm điều đó thì không thể đạt kết quả sau.|とうじしゃの こえを きかずして、じったいは はあくできない。
`;
export function extraPacks(lesson) {
  const out = {},
    voices = { toeic: 'en-US', aptis: 'en-GB', hsk: 'zh-CN', jlpt: 'ja-JP' };
  for (const block of source.trim().slice(1).split('\n@')) {
    const [header, ...rows] = block.split('\n');
    const [key, track, level, title, label] = header.split('|');
    const items = rows.map((row, i) => {
      const [text, ask, correct, b, c, why, reading] = row.split('|');
      const answers = [b, c],
        right = (key.charCodeAt(0) + [1, 0, 2, 0][i]) % 3;
      answers.splice(right, 0, correct);
      return [text, ask, answers, right, why, reading];
    });
    out[key] = lesson(track, level, title, label, voices[track], items);
  }
  return out;
}
