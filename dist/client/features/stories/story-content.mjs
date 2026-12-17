// One original scene for each track level. Slashes mark listening chunks, brackets mark
// the transfer exercise. Keep a level's content stable, or bump its revision in story-model.
const source = `
@t0|Bánh cho cả tòa nhà|cake|Nói số lượng mình cần
Mew đặt bánh cho 3 người. Tiệm vừa hỏi có cần xe tải để chở đủ 30 chiếc không. Nói lại số lượng giúp Mew!|three|ba|
I need/three/cakes.|Tôi cần ba chiếc bánh.|
I need thirty cakes.|Thirty là ba mươi. Xe tải vừa nổ máy rồi đấy.|I need three plates.|Plates là đĩa. Có đĩa rồi, bánh đâu?
Đổi món nào. Quầy nước cần chuẩn bị ba cốc trà.|We need [three] cups of tea.|thirty|third|Three chỉ số lượng. Third là thứ ba, còn thirty là ba mươi.|
Bác tài xin một miếng bánh làm phí quay đầu.|Đặt ba món bạn thích bằng mẫu I need…
@t200|Giao hàng xuyên thời gian|parcel|Xin lỗi vì giao hàng chậm
Mew hứa giao hàng hôm qua. Hôm nay cậu ấy mới phát hiện cái hộp đang làm gối ngủ. Khách cần một lời xin lỗi về sự chậm trễ.|sorry for|xin lỗi vì|
I'm sorry/for the delay/in delivery.|Tôi xin lỗi vì giao hàng chậm.|
I'm ready for delivery.|Ready cho biết đã sẵn sàng. Khách đang chờ lời xin lỗi.|I'm sorry for the damage.|Damage là hư hỏng. May mà chiếc hộp vẫn nguyên vẹn.
Lần này Mew trả lời thư muộn. Hoàn thành lời xin lỗi.|I'm sorry [for] the late reply.|at|to|Sorry for đi trước cụm danh từ chỉ điều mình muốn xin lỗi.|
Đơn hàng đã lên đường. Chiếc gối đã mất việc.|Xin lỗi một người bạn vì đến trễ.
@t400|Lịch họp lúc gà gáy|clock|Đề nghị dời lịch họp
Mew đặt họp lúc 5 giờ sáng. Chú gà trống duy nhất xác nhận tham dự. Hãy đề nghị chuyển cuộc họp sang thứ Sáu.|reschedule|đổi lịch|
Could we/reschedule the meeting/for Friday?|Chúng ta có thể dời cuộc họp sang thứ Sáu không?|
Could we cancel Friday's meeting?|Cancel là hủy hẳn. Cuộc họp vẫn cần diễn ra.|Could we confirm the meeting time?|Confirm là xác nhận giờ cũ. Gà trống rất tán thành.
Chuyến tàu bị hủy. Hãy đề nghị đổi lịch phỏng vấn sang thứ Hai.|Could we [reschedule] the interview for Monday?|attend|record|Reschedule … for … nêu thời điểm mới. Attend là tham dự, record là ghi lại.|
Gà trống xin gửi biên bản qua email vì thứ Sáu bận báo thức.|Dời một buổi hẹn sang ngày khác và nêu lý do.
@t600|Dự án tháp cá hộp|parcel|Nêu điều kiện để kịp hạn
Nhóm sắp khánh thành tháp cá hộp. Mew đang ngồi trên thùng vật liệu cuối cùng. Chỉ khi hàng tới hôm nay thì dự án mới kịp hạn.|provided that|với điều kiện là|
We can meet the deadline/provided that/the shipment arrives today.|Chúng ta có thể kịp hạn với điều kiện lô hàng tới hôm nay.|
We can meet the deadline even if the shipment is late.|Even if nói rằng hàng trễ vẫn kịp, trái với tình huống.|We can meet the deadline unless the shipment arrives today.|Unless đặt việc hàng đến hôm nay thành ngoại lệ, đảo ngược ý cần nói.
Nhóm chỉ có thể khởi động vào thứ Hai nếu kinh phí được duyệt trước thứ Sáu.|We can start on Monday [provided that] funding is approved by Friday.|even though|regardless of whether|Provided that đặt điều kiện cần thỏa mãn. Hai lựa chọn còn lại không ràng buộc việc khởi động vào phê duyệt.|
Mew đã bàn giao thùng hàng. Ban quản lý cấm nghiệm thu bằng cách nếm thử.|Đặt một điều kiện để nhóm có thể giao sản phẩm đúng hạn.
@t800|Điều khoản trả bằng cá|paper|Giữ quyền thương lượng bằng điều kiện rõ ràng
Nhà cung cấp đề nghị thanh toán bằng cá ngừ. Mew đã lấy đũa. Phòng mua hàng chỉ chấp thuận nếu có xác nhận bằng văn bản.|subject to|tùy thuộc vào điều kiện|
Our acceptance/is subject to/written confirmation/of the revised terms.|Việc chấp thuận của chúng tôi phụ thuộc vào xác nhận bằng văn bản về các điều khoản đã sửa.|
We accept the revised terms without reservation.|Without reservation là chấp thuận vô điều kiện. Cất đũa đã, Mew.|We acknowledge receipt of your revised terms.|Acknowledge receipt mới xác nhận đã nhận tài liệu, chưa nêu điều kiện chấp thuận.
Việc gia hạn phụ thuộc vào kết quả đánh giá đạt yêu cầu. Chọn cụm giữ nguyên ràng buộc này.|Renewal is [subject to] a satisfactory review.|unaffected by|independent of|Subject to đi với danh từ chỉ điều kiện. Cả hai phương án kia đều tách việc gia hạn khỏi kết quả đánh giá.|
Hợp đồng đã có hai chữ ký và một dấu chân hơi tanh.|Viết một câu chấp thuận có điều kiện về ngân sách.
@a1|Bạn cùng phòng có râu|fish|Giới thiệu một người bạn
Mew vừa nhận một chú cá tên Bắp làm bạn cùng phòng. Giới thiệu Bắp là bạn của mình, kẻo mọi người tưởng đây là thực đơn.|my friend|bạn của tôi|
This is/my friend/Bap.|Đây là bạn tôi, Bắp.|
This is my lunch.|Lunch là bữa trưa. Bắp đang bơi lùi rất nhanh.|This is my room.|Room là căn phòng. Bắp muốn được giới thiệu đàng hoàng.
Giới thiệu chị gái của bạn tên Mai.|This is [my] sister Mai.|I|me|My đứng trước danh từ để chỉ quan hệ. I làm chủ ngữ, me thường làm tân ngữ.|
Bắp đồng ý ở ghép với điều kiện tủ lạnh có khóa.|Giới thiệu một người bạn hoặc thú cưng của bạn.
@a2|Buổi tập bụng… no|clock|Đề nghị giờ hẹn khác
Mew vừa ăn xong hai bát mì. Huấn luyện viên rủ chạy lúc 6 giờ. Hãy đề nghị tập lúc 8 giờ thay thế.|instead|thay vào đó|
Can we/train at eight/instead?|Mình tập lúc tám giờ thay vào đó được không?|
Can we finish at eight?|Finish là kết thúc. Mew muốn bắt đầu lúc tám giờ.|Can we train at six as usual?|As usual là như thường lệ. Mew vẫn còn đang ôm bụng.
Bạn bận thứ Ba. Rủ bạn mình gặp vào thứ Tư thay thế.|Can we meet on Wednesday [instead]?|too|again|Instead diễn tả thay phương án cũ. Too là thêm một lần nữa, again là lặp lại.|
Đúng tám giờ, Mew chạy ba vòng. Quanh nồi mì.|Đổi giờ xem phim với một người bạn.
@b1|Tình nguyện viên bốn chân|fish|Kể một sự việc xen vào hành động đang diễn ra
Trong buổi tình nguyện, Mew đang phát đồ ăn thì một chú vịt giật lấy chiếc túi. Kể lại đúng trình tự.|was handing out|đang phân phát|
I was handing out food/when a duck/grabbed my bag.|Tôi đang phát đồ ăn thì một con vịt giật túi của tôi.|
I had finished handing out food before a duck grabbed my bag.|Had finished nghĩa là đã phát xong trước khi vịt đến.|A duck was handing out food when I grabbed its bag.|Ai giật túi ai thế? Câu này cho vịt làm tình nguyện viên.
Bạn đang thu dọn khi trời bắt đầu mưa.|I [was cleaning up] when it started to rain.|had already finished cleaning up|will clean up|Dùng quá khứ tiếp diễn cho hành động đang diễn ra và quá khứ đơn cho sự việc xen vào.|
Vịt đã trả túi. Bánh mì bên trong hiện vẫn mất tích.|Kể về một việc bất ngờ xảy ra trong lúc bạn đang học.
@b2|Kiến nghị ngủ trưa|paper|Thừa nhận ý kiến đối lập rồi bảo vệ quan điểm
Mew đề nghị ngủ trưa ba tiếng. Hãy công nhận lợi ích của nghỉ ngắn rồi phản đối thời lượng ba tiếng.|while|mặc dù, dùng để nêu sự tương phản|
While short breaks can help us focus,/a three-hour nap/would disrupt our schedule.|Dù nghỉ ngắn có thể giúp tập trung, ngủ ba tiếng sẽ làm xáo trộn lịch trình.|
Short breaks help us focus, so a three-hour nap is ideal.|So biến lợi ích của nghỉ ngắn thành lý do ủng hộ ngủ ba tiếng.|A three-hour nap would disrupt our schedule.|Đã phản đối nhưng còn thiếu phần công nhận lợi ích của nghỉ ngắn.
Công nhận ưu điểm học trực tuyến trước khi nêu hạn chế về giao tiếp.|[While] online classes offer flexibility, they can limit social interaction.|Because|Unless|While đặt hai mặt cạnh nhau. Because nêu nguyên nhân còn unless đặt điều kiện.|
Hội đồng duyệt nghỉ 15 phút. Mew nộp đơn xin họp lại sau khi ngủ dậy.|Viết hai mặt của việc học bằng điện thoại trong một câu.
@c1|Khảo sát một con mèo|paper|Giới hạn kết luận theo bằng chứng
Mew khảo sát đúng một người là chính mình. Báo cáo ghi “100% nhân viên thích ăn cá”. Hãy diễn đạt thận trọng về khả năng khái quát.|generalise|khái quát hóa|
Given the sample size,/it would be premature/to generalise these findings/to the entire workforce.|Với cỡ mẫu này, còn quá sớm để khái quát kết quả cho toàn thể nhân viên.|
These findings conclusively establish a universal preference for fish.|Conclusively khẳng định chắc chắn dù chỉ có một người trả lời.|The survey proves that nobody else enjoys fish.|Thiếu dữ liệu về người khác cũng không chứng minh điều ngược lại.
Một thử nghiệm chỉ thực hiện ở một chi nhánh. Chọn nhận định thận trọng nhất.|It would be [premature] to extrapolate these results to every branch.|entirely justified|essential|Premature nhấn mạnh bằng chứng hiện tại chưa đủ để ngoại suy. Hai cụm còn lại đều ủng hộ ngoại suy.|
Mew mời Bắp làm người thứ hai. Bắp chọn quyền im lặng.|Đặt một giới hạn cho kết luận của một khảo sát trực tuyến.
@1|Đánh thức cái chăn|clock|Nói muốn đi ngủ
Mew đã dậy hẳn. Cái chăn thì cứ níu chân. Mew muốn nói “Tớ muốn ngủ”.|想|muốn|xiǎng
我/想/睡觉。|Tôi muốn ngủ.|Wǒ xiǎng shuìjiào.
我想吃饭。|吃饭 là ăn cơm. Để bụng ngủ cùng luôn nhé.|我不想睡觉。|不想 nghĩa là không muốn. Mắt Mew sắp nhắm rồi.
Hết buồn ngủ, Mew muốn uống nước.|我[想]喝水。|不想|在|想 đứng trước động từ để nói mong muốn. 在 trước động từ diễn tả đang làm.|Wǒ xiǎng hē shuǐ.
Mew thắng cái chăn với tỉ số 1–0. Sau hiệp phụ 40 phút.|Nói một việc bạn muốn làm hôm nay bằng 我想…
@2|Nhà ga hay nhà ăn?|parcel|Hỏi đường tới một địa điểm
Đi theo mùi bánh bao, Mew đến nhà ăn thay vì nhà ga. Giúp Mew hỏi đường tới ga tàu.|怎么走|đi thế nào|zěnme zǒu
请问，/去火车站/怎么走？|Xin hỏi đi đến ga tàu hỏa thế nào?|Qǐngwèn, qù huǒchēzhàn zěnme zǒu?
请问，去饭店怎么走？|饭店 thường chỉ nhà hàng hoặc khách sạn. Bánh bao lại thắng rồi.|请问，火车几点走？|几点 hỏi mấy giờ. Mew cần biết đường trước đã.
Bạn cần hỏi đường đến bệnh viện.|请问，去医院[怎么走]？|多少钱|坐多久|怎么走 hỏi đường. 多少钱 hỏi giá, 坐多久 hỏi thời gian ngồi xe.|Qǐngwèn, qù yīyuàn zěnme zǒu?
Đến ga vừa kịp. Hành lý xách tay gồm mười hai bánh bao.|Thử đổi địa điểm thành trường học 学校.
@3|Đi dã ngoại trong bếp|cake|Đặt kế hoạch có điều kiện
Cuối tuần Mew muốn đi chơi. Nếu trời mưa, cả nhóm sẽ ở nhà làm bánh. Nói rõ phương án dự phòng.|如果…就…|nếu… thì…|rúguǒ… jiù…
如果/周末下雨，/我们就/在家做蛋糕。|Nếu cuối tuần trời mưa, chúng tôi sẽ làm bánh ở nhà.|Rúguǒ zhōumò xiàyǔ, wǒmen jiù zài jiā zuò dàngāo.
如果周末不下雨，我们就在家做蛋糕。|不下雨 là trời không mưa. Điều kiện đã bị đảo.|因为周末下雨了，所以我们在家做了蛋糕。|Câu này kể việc đã xảy ra. Mew mới đang lên kế hoạch.
Nếu có thời gian, tôi sẽ đến thư viện. Chọn từ nối chỉ kết quả của điều kiện.|如果有时间，我[就]去图书馆。|但是|虽然|如果 kết hợp với 就 để nêu điều sẽ làm khi điều kiện được thỏa mãn.|Rúguǒ yǒu shíjiān, wǒ jiù qù túshūguǎn.
Trời nắng. Mew tưới nước lên cửa sổ rồi chỉ tay ra ngoài.|Lên một kế hoạch cuối tuần với 如果 và 就.
@4|Tệp đính kèm đang ngủ|paper|Nhờ đồng nghiệp gửi lại tệp
Mew gửi ảnh ngủ trưa thay vì báo cáo. Hãy lịch sự nhờ đồng nghiệp gửi lại bản báo cáo cho bạn.|再…一遍|làm lại một lần nữa|zài… yí biàn
麻烦你/把报告/再发一遍，/好吗？|Phiền bạn gửi lại báo cáo một lần nữa được không?|Máfan nǐ bǎ bàogào zài fā yí biàn, hǎo ma?
我已经把报告发给你了。|Đây là thông báo bạn đã gửi, sai người thực hiện.|麻烦你把照片再发一遍，好吗？|照片 là ảnh. Cả phòng đã thấy tư thế ngủ của Mew rồi.
Bạn nghe chưa rõ, hãy nhờ người nói nhắc lại.|请你[再说一遍]，好吗？|别说了|写下来|再说一遍 là nói lại. 别说了 là đừng nói nữa, 写下来 là viết ra.|Qǐng nǐ zài shuō yí biàn, hǎo ma?
Báo cáo đã tới. Bức ảnh được bình chọn làm hình nền của tháng.|Nhờ bạn đọc lại một lần bằng động từ 读.
@5|Đường dây chờ cá chín|clock|Đề xuất biện pháp theo mục đích
Khách gọi đến tổng đài phải nghe Mew hát hết ba bài. Hãy đề xuất tăng nhân viên để rút ngắn thời gian chờ.|为了|để, nhằm mục đích|wèile
为了缩短/顾客的等待时间，/我们建议/增加客服人员。|Để rút ngắn thời gian khách chờ, chúng tôi đề nghị tăng nhân viên chăm sóc khách hàng.|Wèile suōduǎn gùkè de děngdài shíjiān, wǒmen jiànyì zēngjiā kèfú rényuán.
为了缩短等待时间，我们建议延长音乐播放时间。|延长 là kéo dài. Khách sắp thuộc hết album của Mew.|由于顾客减少了，我们决定减少客服人员。|减少 là giảm. Câu này còn tự thêm lý do khách ít đi.
Chọn từ mở đầu nêu mục đích cải thiện chất lượng phục vụ bằng cách tăng đào tạo.|[为了]提高服务质量，公司决定加强培训。|尽管|自从|为了 dẫn mục đích. 尽管 nêu sự nhượng bộ, 自从 chỉ mốc thời gian.|Wèile tígāo fúwù zhìliàng, gōngsī juédìng jiāqiáng péixùn.
Thời gian chờ giảm hẳn. Mew chuyển sang phát hành đĩa đơn.|Đề xuất một cách giảm số lần khách phải gọi lại.
@6|Ống hút bằng… mì|fish|So sánh hai phương án và nêu lựa chọn
Muốn giảm rác, Mew định thay ống hút nhựa bằng mì. Nhóm muốn ưu tiên giảm đồ dùng một lần ngay từ đầu thay vì chỉ xử lý rác về sau.|与其…不如…|thay vì… chi bằng…|yǔqí… bùrú…
与其事后处理垃圾，/不如/从源头减少/一次性用品的使用。|Thay vì xử lý rác sau đó, chi bằng giảm đồ dùng một lần ngay từ nguồn.|Yǔqí shìhòu chǔlǐ lājī, bùrú cóng yuántóu jiǎnshǎo yícìxìng yòngpǐn de shǐyòng.
与其减少一次性用品的使用，不如事后处理垃圾。|Sau 不如 mới là phương án được ưu tiên. Câu này chọn xử lý về sau.|我们只需要换一种材料，不必减少用量。|不必减少用量 nghĩa là không cần giảm lượng dùng, trái với mục tiêu.
Nhóm ưu tiên cải tiến bao bì thay vì đổ lỗi cho khách hàng.|与其责怪顾客，[不如]改进包装。|即使|以免|与其 đi với 不如 để đề cao phương án thứ hai. 以免 dùng để nói điều muốn tránh.|Yǔqí zéguài gùkè, bùrú gǎijìn bāozhuāng.
Ống hút thử nghiệm đã mềm. Mew xin thêm nước dùng.|So sánh hai cách tiết kiệm điện và nêu phương án tốt hơn.
@7-9|Nghiên cứu về hộp giấy|parcel|Phân biệt tương quan và quan hệ nhân quả
Nơi nhiều hộp giấy thường có nhiều mèo. Mew kết luận hộp giấy sinh ra mèo. Hãy chỉ ra giới hạn suy luận của dữ liệu.|不足以|chưa đủ để|bù zú yǐ
现有数据/仅表明两者存在相关性，/尚不足以/证明因果关系。|Dữ liệu hiện có chỉ cho thấy tương quan, chưa đủ để chứng minh quan hệ nhân quả.|Xiànyǒu shùjù jǐn biǎomíng liǎngzhě cúnzài xiāngguānxìng, shàng bù zú yǐ zhèngmíng yīnguǒ guānxì.
既然两者相关，就必然存在因果关系。|必然 biến tương quan thành khẳng định nhân quả chắc chắn.|现有数据已经彻底排除了两者之间的联系。|彻底排除 phủ nhận mọi liên hệ dù dữ liệu cho thấy tương quan.
Mẫu quá nhỏ nên bằng chứng hiện có chưa đủ để ủng hộ kết luận.|由于样本量过小，现有证据[尚不足以]支持这一结论。|完全足以|必然能够|尚不足以 diễn tả mức bằng chứng chưa đủ ở thời điểm hiện tại. Hai lựa chọn khác đều khẳng định quá mức.|Yóuyú yàngběnliàng guò xiǎo, xiànyǒu zhèngjù shàng bù zú yǐ zhīchí zhè yī jiélùn.
Hội đồng yêu cầu bổ sung mẫu. Mew đã tự chui vào hộp thứ hai.|Nêu một biến khác có thể giải thích kết quả quan sát.
@n5|Cà phê cho chiếc ghế|cake|Gọi một món ở quán
Mew chỉ vào ảnh bánh rồi gọi nhầm hai cái ghế. Hãy gọi một chiếc bánh thật lịch sự.|ひとつください|cho tôi một cái|ひとつ ください
ケーキを/一つ/ください。|Cho tôi một chiếc bánh.|ケーキを ひとつ ください。
いすを一つください。|いす là ghế. Dù có phủ kem thì vẫn khó ăn lắm.|ケーキを二つください。|二つ là hai cái. Mew chỉ cần một chiếc.
Bạn muốn gọi một chiếc bánh mì. Chọn đúng số lượng.|パンを[一つ]ください。|二つ|三つ|一つ đọc là ひとつ, 二つ là ふたつ và 三つ là みっつ.|パンを ひとつ ください。
Quán mang bánh đến. Mew mời chiếc ghế còn lại ăn cùng.|Thử gọi một quả táo bằng từ りんご.
@n4|Vali chỉ toàn cá|parcel|Nói việc chuẩn bị trước chuyến đi
Mew xếp tám hộp cá vào vali nhưng bỏ quên vé tàu. Hãy nói sẽ mua vé trước chuyến đi.|ておく|làm sẵn để chuẩn bị|ておく
旅行の前に/切符を/買っておきます。|Tôi sẽ mua sẵn vé trước chuyến đi.|りょこうの まえに きっぷを かっておきます。
旅行の後で切符を買います。|後で là sau đó. Tàu đã đi từ lâu rồi.|旅行の前に切符をなくしました。|なくしました là đã làm mất. Đừng giao vé cho Mew nhé.
Để chuẩn bị cho ngày mai, bạn sẽ chuẩn bị sẵn tài liệu tối nay.|今夜、明日の資料を[準備しておきます]。|準備しません|なくしました|Thể て kết hợp おきます cho biết việc làm trước để tiện dùng sau này.|こんや、あしたの しりょうを じゅんびしておきます。
Vé đã có. Giờ còn mỗi việc thuyết phục Mew ra khỏi vali.|Dùng ておきます để nói việc chuẩn bị đồ ăn trước.
@n3|Đồng hồ báo đói|clock|Mô tả một thói quen mới
Mew từng chỉ dậy khi nghe tiếng mở hộp cá. Hãy kể rằng gần đây cậu ấy đã hình thành thói quen dậy sớm.|ようになる|dần trở nên, bắt đầu có thói quen|ように なる
最近、/朝早く/起きるように/なりました。|Gần đây tôi đã bắt đầu dậy sớm.|さいきん、あさ はやく おきるように なりました。
明日から早く起きるつもりです。|つもり diễn tả dự định. Hành vi mới chưa được xác nhận.|最近、朝早く起きなくなりました。|起きなくなりました là không còn dậy sớm, ngược ý cần diễn đạt.
Nói rằng gần đây bạn đã hình thành thói quen đọc sách mỗi ngày.|最近、毎日、本を読む[ようになりました]。|つもりです|必要はありません|ようになりました diễn tả sự thay đổi đã diễn ra. つもりです là dự định.|さいきん、まいにち、ほんを よむように なりました。
Đúng 6 giờ Mew đã dậy. Đến 6 giờ 02 thì ngủ ca hai.|Nói về một thói quen đã thay đổi từ khi bạn học ngoại ngữ.
@n2|Lỗi máy in có đuôi|paper|Giải thích trở ngại và đề nghị lịch mới
Mew ngủ trên máy in khiến tài liệu in chậm. Hãy thông báo sự cố và lịch sự xin dời cuộc họp một tiếng.|ていただけないでしょうか|liệu anh chị có thể… được không|て いただけない でしょうか
印刷が遅れているため、/会議を/一時間/延期していただけないでしょうか。|Do việc in bị chậm, anh chị có thể hoãn cuộc họp một tiếng được không?|いんさつが おくれているため、かいぎを いちじかん えんきしていただけないでしょうか。
印刷が遅れているため、会議を一時間早めてください。|早める là đẩy lên sớm hơn, máy in chưa kịp tỉnh giấc.|会議を中止することにしました。|中止 là hủy. Câu này còn tự thông báo quyết định thay vì xin phép.
Bạn muốn nhờ đối tác kiểm tra tài liệu. Chọn cách nhờ vả trang trọng.|資料を確認して[いただけないでしょうか]。|あげました|はいけません|ていただけないでしょうか hạ giọng yêu cầu để người nghe có thể cân nhắc.|しりょうを かくにんして いただけないでしょうか。
Máy in đã hoạt động. Mỗi trang đều có chữ ký hình bàn chân.|Nhờ một đồng nghiệp gửi lại tài liệu một cách lịch sự.
@n1|Luận văn về nắng|fish|Bác bỏ một kết luận tuyệt đối
Mew viết “Cứ có nắng là mọi con mèo đều ngủ”. Hãy phản biện rằng trời nắng chưa chắc mèo nào cũng ngủ.|とは限らない|không nhất thiết là|とは かぎらない
晴れているからといって、/すべての猫が/眠るとは/限らない。|Trời nắng không có nghĩa là tất cả mèo đều ngủ.|はれているからといって、すべての ねこが ねむるとは かぎらない。
晴れている日は、猫は一匹も眠らない。|一匹も…ない chuyển sang cực đoan khác, không một con nào ngủ.|晴れていれば、例外なく猫は眠る。|例外なく nghĩa là không có ngoại lệ. Đây chính là luận điểm cần bác bỏ.
Phản biện quan niệm rằng sản phẩm đắt tiền luôn có chất lượng tốt.|高価だからといって、品質が良い[とは限らない]。|に違いない|に決まっている|とは限らない để ngỏ khả năng ngoại lệ. Hai phương án còn lại đều nhấn mạnh sự chắc chắn.|こうかだからといって、ひんしつが よいとは かぎらない。
Phản biện viên Mew ngủ gật giữa buổi bảo vệ. Đó chỉ là một trường hợp.|Viết một phản ví dụ cho nhận định về giá cả và chất lượng.
`;

function parse(block) {
  const [meta, scene, example, other, transfer, end] = block
    .split('\n')
    .map((line) => line.split('|'));
  const [level, title, art, goal] = meta,
    [setup, term, meaning, sound] = scene;
  const [parts, translation, reading] = example,
    [a, whyA, b, whyB] = other;
  const [context, cloze, distractor, extra, hint, extraReading] = transfer;
  const [before, answer, after] = cloze.split(/[\[\]]/);
  const [punch, create] = end,
    words = parts.split('/');
  const locale = level.startsWith('n')
    ? 'ja-JP'
    : /^\d/.test(level)
      ? 'zh-CN'
      : level.startsWith('t')
        ? 'en-US'
        : 'en-GB';
  const sentence = words.join(locale.startsWith('en') ? ' ' : '');
  return {
    level,
    title,
    art,
    goal,
    setup,
    term,
    meaning,
    sound,
    words,
    translation,
    reading,
    locale,
    sentence,
    choices: [sentence, a, b],
    reasons: [translation, whyA, whyB],
    context,
    before,
    after,
    options: [answer, distractor, extra],
    hint,
    extraReading,
    example: before + answer + after,
    punch,
    create,
  };
}
export const stories = Object.fromEntries(
  source
    .trim()
    .slice(1)
    .split('\n@')
    .map((block) => {
      const story = parse(block);
      return [story.level, story];
    }),
);
