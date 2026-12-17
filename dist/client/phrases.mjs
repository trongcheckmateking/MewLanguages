// The level and row index identify a sentence in saved progress. Append only.
const source = `
@t0|Ngày đầu nhận việc
My / desk / is / near the door.|Bàn làm việc của tôi ở gần cửa.|near · gần|Dùng near trước địa điểm. Thử đổi the door thành the window.
The team / meets / at / nine.|Nhóm họp lúc chín giờ.|meet · gặp, họp|Ở đây team là một nhóm nên động từ meet thêm s. Dùng at trước giờ.
I / need / a new / badge.|Tôi cần một thẻ nhân viên mới.|badge · thẻ đeo|Đặt new trước danh từ badge. A đứng trước cả cụm.
Please / sign / this / form.|Vui lòng ký vào mẫu đơn này.|form · mẫu đơn|Please đi với động từ nguyên mẫu để đưa ra yêu cầu lịch sự.
@t200|Một đơn hàng đến muộn
Our order / arrived / two days / late.|Đơn hàng của chúng tôi đến muộn hai ngày.|late · trễ|Đặt khoảng thời gian trước late để nói rõ mức độ trễ.
The box / was / slightly / damaged.|Chiếc hộp bị hư hại nhẹ.|slightly · hơi, nhẹ|Slightly bổ nghĩa cho damaged. Thử thay bằng badly.
Could you / send / a replacement / today?|Bạn có thể gửi hàng thay thế hôm nay không?|replacement · món thay thế|Sau could you dùng send, không thêm to.
We / will cover / the cost / of shipping.|Chúng tôi sẽ chịu phí vận chuyển.|cover · chi trả|Cover the cost of đi với danh từ hoặc động từ đuôi ing.
@t400|Thay đổi lịch công tác
The flight / has been delayed / due to / heavy fog.|Chuyến bay đã bị hoãn vì sương mù dày đặc.|due to · do|Sau due to là cụm danh từ. Has been delayed nhấn mạnh chuyến bay bị tác động.
Please / let me know / if / the schedule changes.|Vui lòng báo cho tôi nếu lịch trình thay đổi.|schedule · lịch trình|Mệnh đề điều kiện dùng hiện tại đơn cho sự việc có thể xảy ra.
I / would rather / take the train / than drive.|Tôi thích đi tàu hơn tự lái xe.|would rather · thích hơn|Ghép would rather và than với hai động từ nguyên mẫu.
We / have arranged / for a driver / to meet you.|Chúng tôi đã bố trí tài xế đến đón bạn.|arrange · bố trí|Mẫu arrange for someone to do something chỉ người sẽ thực hiện việc đó.
@t600|Điều phối một dự án
The revised budget / must be approved / before / work begins.|Ngân sách điều chỉnh phải được duyệt trước khi công việc bắt đầu.|revised · đã điều chỉnh|Must be approved là cấu trúc bị động với động từ khuyết thiếu.
We / are looking forward / to / working with you.|Chúng tôi mong được hợp tác cùng bạn.|look forward to · mong đợi|To là giới từ ở đây, vì vậy theo sau là working.
The earlier / we identify the risk, / the easier / it will be to manage.|Càng phát hiện rủi ro sớm thì càng dễ kiểm soát.|identify · xác định|Hai vế the + so sánh hơn diễn tả hai thay đổi đi cùng nhau.
Only after / the review / did we notice / the error.|Chỉ sau khi rà soát chúng tôi mới phát hiện lỗi.|review · rà soát|Khi Only after mở đầu câu, dùng did trước chủ ngữ ở mệnh đề chính.
@t800|Đàm phán hợp đồng
Had the supplier / notified us earlier, / we could have / avoided the delay.|Nếu nhà cung cấp báo sớm hơn, chúng tôi đã có thể tránh chậm trễ.|notify · thông báo|Had đứng trước chủ ngữ thay cho If trong điều kiện trái với quá khứ.
The agreement / remains valid / provided that / both parties comply.|Thỏa thuận vẫn có hiệu lực miễn là hai bên tuân thủ.|provided that · miễn là|Provided that giới thiệu điều kiện cần để hiệu lực được duy trì.
Under no circumstances / may the tenant / sublet / the premises.|Trong mọi trường hợp, bên thuê đều không được cho thuê lại mặt bằng.|sublet · cho thuê lại|Cụm phủ định mở đầu kéo may lên trước the tenant.
The board / stopped short of / endorsing / the proposed merger.|Hội đồng chưa đi đến mức ủng hộ thương vụ sáp nhập được đề xuất.|endorse · ủng hộ|Stop short of đi với dạng ing. Cụm này không khẳng định hội đồng đã bác bỏ.
@a1|Một người bạn mới
I / live / with / my sister.|Tôi sống cùng chị gái.|live with · sống cùng|My đứng trước danh từ chỉ người thân. Thay my sister bằng my parents.
We / go / to school / by bus.|Chúng tôi đi học bằng xe buýt.|by bus · bằng xe buýt|By đi với phương tiện không có mạo từ trong cách nói này.
My friend / likes / taking / photos.|Bạn tôi thích chụp ảnh.|take photos · chụp ảnh|Sau likes có thể dùng động từ đuôi ing.
What / do / you / do after class?|Bạn làm gì sau giờ học?|after class · sau giờ học|Do đầu là trợ động từ. Do thứ hai mang nghĩa làm.
@a2|Hẹn lại buổi tập
I / cannot come / to practice / tonight.|Tối nay tôi không thể đến buổi tập.|practice · buổi tập|Cannot đi với động từ nguyên mẫu come.
My brother / needs / my help / with his homework.|Em trai tôi cần tôi giúp làm bài tập.|help with · giúp về việc gì|Sau with là việc cần giúp. Hãy thử thay bằng his project.
Could we / meet / on Friday / instead?|Thay vào đó, chúng ta gặp vào thứ Sáu được không?|instead · thay vào đó|Could we mở lời đề nghị. Dùng on trước ngày trong tuần.
Let me know / what time / works / for you.|Hãy cho tôi biết giờ nào thuận tiện với bạn.|work for · phù hợp với|What time là chủ ngữ của works. Đây là câu hỏi gián tiếp.
@b1|Kể chuyện làm tình nguyện
I / have been / a volunteer / since last summer.|Tôi làm tình nguyện viên từ mùa hè năm ngoái đến nay.|since · kể từ|Dùng since với một mốc bắt đầu và hiện tại hoàn thành khi việc vẫn tiếp tục.
At first, / I was nervous / about / speaking in public.|Lúc đầu tôi lo khi nói trước đám đông.|nervous about · lo về|Sau giới từ about, dùng speaking để nói về hoạt động.
What I enjoyed most / was / meeting people / from different places.|Điều tôi thích nhất là gặp gỡ những người từ nhiều nơi.|enjoy · thích thú|Cụm What I enjoyed most làm chủ ngữ cho cả câu.
If I / had more time, / I would / join another group.|Nếu có thêm thời gian, tôi sẽ tham gia một nhóm khác.|join · tham gia|Had và would diễn tả một khả năng giả định ở hiện tại.
@b2|Bảo vệ một quan điểm
Although / remote work saves time, / it can / feel isolating.|Dù làm việc từ xa tiết kiệm thời gian, đôi khi ta thấy cô lập.|isolating · gây cảm giác cô lập|Sau mệnh đề Although, đưa ra ý đối lập mà không thêm but.
One advantage / of working remotely / is that / people can avoid commuting.|Một lợi ích của làm việc từ xa là tránh phải đi lại hằng ngày.|commute · đi làm hằng ngày|Of và avoid đều có thể đứng trước dạng ing trong câu này.
I would argue / that flexibility / matters more / than location.|Tôi cho rằng sự linh hoạt quan trọng hơn địa điểm.|flexibility · sự linh hoạt|I would argue that giúp trình bày lập trường. More đi cùng than.
Unless / managers set clear expectations, / misunderstandings / may arise.|Nếu quản lý không nêu kỳ vọng rõ ràng, hiểu lầm có thể phát sinh.|arise · phát sinh|Unless có nghĩa là if not. Không cần phủ định thêm trong mệnh đề đầu.
@c1|Phản biện dựa trên bằng chứng
Compelling / as the figures may seem, / they tell / only part of the story.|Dù số liệu có vẻ thuyết phục, chúng chỉ phản ánh một phần vấn đề.|compelling · thuyết phục|Tính từ đứng trước as trong cấu trúc nhượng bộ trang trọng.
What matters / is not / how much we spend / but how we spend it.|Điều quan trọng là cách chi tiêu chứ không phải số tiền đã chi.|what matters · điều quan trọng|Hai mệnh đề sau not và but cùng bắt đầu với how để tạo cấu trúc song song.
Were the policy / to be extended, / smaller firms / might struggle to adapt.|Nếu chính sách được mở rộng, các công ty nhỏ hơn có thể khó thích nghi.|extend · mở rộng|Were + chủ ngữ + to diễn tả giả định trang trọng về tương lai.
The evidence / falls short of / establishing / a causal link.|Bằng chứng chưa đủ để xác lập quan hệ nhân quả.|causal link · quan hệ nhân quả|Fall short of đi với dạng ing, nhấn mạnh mức bằng chứng chưa đủ.
@1|Một buổi sáng ở nhà
我/想/喝/水。|Tôi muốn uống nước.|喝 · uống|想 đứng trước động từ để diễn tả mong muốn.|Wǒ xiǎng hē shuǐ.
妈妈/在/家/吗？|Mẹ có ở nhà không?|在 · ở|Đặt 吗 cuối câu để hỏi có hay không.|Māma zài jiā ma?
他/有/三本/书。|Anh ấy có ba quyển sách.|本 · lượng từ cho sách|Đặt 本 giữa số lượng và 书.|Tā yǒu sān běn shū.
我/每天/看/电视。|Tôi xem tivi mỗi ngày.|每天 · mỗi ngày|Trong câu mẫu, thời gian đứng sau chủ ngữ và trước hành động.|Wǒ měitiān kàn diànshì.
@2|Tìm đường tới nhà ga
车站/离/这里/远吗？|Nhà ga cách đây xa không?|离 · cách|Đặt 离 giữa hai địa điểm rồi mới nói khoảng cách.|Chēzhàn lí zhèlǐ yuǎn ma?
我们/坐/公共汽车/去吧。|Chúng ta đi xe buýt nhé.|坐 · đi bằng xe|坐 đi cùng phương tiện, 吧 cuối câu đưa ra lời đề nghị.|Wǒmen zuò gōnggòng qìchē qù ba.
你/为什么/还/没到？|Sao bạn vẫn chưa đến?|还没 · vẫn chưa|为什么 đứng trước phần cần hỏi nguyên nhân. 没 phủ định việc chưa xảy ra.|Nǐ wèishénme hái méi dào?
我/已经/到/车站了。|Tôi đã đến nhà ga rồi.|已经 · đã|已经 kết hợp với 了 để cho biết tình hình đã thay đổi.|Wǒ yǐjīng dào chēzhàn le.
@3|Lên kế hoạch cuối tuần
我/打算/周末/去爬山。|Tôi định cuối tuần đi leo núi.|打算 · dự định|打算 dẫn vào kế hoạch. 去 đứng trước hoạt động 爬山.|Wǒ dǎsuàn zhōumò qù páshān.
如果/明天下雨，/我们/就不去了。|Nếu mai trời mưa thì chúng ta không đi nữa.|如果 · nếu|Ghép 如果 với 就 để nối điều kiện và kết quả.|Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.
请/把/地图/带上。|Hãy mang theo bản đồ.|带上 · mang theo|把 đưa đồ vật cần tác động lên trước cụm động từ.|Qǐng bǎ dìtú dài shàng.
这里/比/山上/暖和。|Ở đây ấm hơn trên núi.|暖和 · ấm áp|Mẫu A 比 B + tính từ dùng để so sánh hai nơi.|Zhèlǐ bǐ shān shàng nuǎnhuo.
@4|Làm việc cùng đồng nghiệp
这份/报告/由/她负责。|Cô ấy phụ trách bản báo cáo này.|负责 · phụ trách|由 đứng trước người chịu trách nhiệm.|Zhè fèn bàogào yóu tā fùzé.
虽然/时间很紧，/但是/我们能完成。|Dù thời gian gấp, chúng tôi vẫn có thể hoàn thành.|完成 · hoàn thành|虽然 nêu khó khăn, 但是 dẫn vào kết quả trái dự đoán.|Suīrán shíjiān hěn jǐn, dànshì wǒmen néng wánchéng.
我/对/这个结果/很满意。|Tôi rất hài lòng với kết quả này.|满意 · hài lòng|Dùng 对 trước đối tượng mà bạn đánh giá.|Wǒ duì zhège jiéguǒ hěn mǎnyì.
只要/大家合作，/就能/解决问题。|Chỉ cần mọi người hợp tác là có thể giải quyết vấn đề.|解决 · giải quyết|只要 và 就 diễn tả một điều kiện đủ.|Zhǐyào dàjiā hézuò, jiù néng jiějué wèntí.
@5|Cải thiện dịch vụ
我们/收到了/不少/客户的建议。|Chúng tôi nhận được khá nhiều góp ý của khách hàng.|建议 · ý kiến đề xuất|不少 chỉ số lượng khá lớn. 收到 nhấn mạnh việc đã nhận được.|Wǒmen shōudào le bù shǎo kèhù de jiànyì.
与其/抱怨，/不如/提出具体的办法。|Thay vì phàn nàn, tốt hơn hãy đưa ra cách làm cụ thể.|抱怨 · phàn nàn|与其 nêu lựa chọn kém phù hợp hơn, 不如 dẫn vào đề xuất.|Yǔqí bàoyuàn, bùrú tíchū jùtǐ de bànfǎ.
为了/提高效率，/公司/简化了流程。|Để tăng hiệu suất, công ty đã đơn giản hóa quy trình.|效率 · hiệu suất|为了 mở đầu mục đích. 了 ở sau 简化 chỉ hành động đã thực hiện.|Wèile tígāo xiàolǜ, gōngsī jiǎnhuà le liúchéng.
这项措施/不仅/节省了时间，/还降低了成本。|Biện pháp này vừa tiết kiệm thời gian vừa giảm chi phí.|措施 · biện pháp|不仅 kết hợp với 还 để bổ sung lợi ích thứ hai.|Zhè xiàng cuòshī bùjǐn jiéshěng le shíjiān, hái jiàngdī le chéngběn.
@6|Tranh luận về môi trường
随着/城市的扩张，/绿地/日益减少。|Cùng với sự mở rộng đô thị, diện tích xanh ngày một giảm.|日益 · ngày càng|随着 dẫn vào biến đổi làm bối cảnh. 日益 bổ nghĩa cho xu hướng.|Suízhe chéngshì de kuòzhāng, lǜdì rìyì jiǎnshǎo.
这项计划/能否落实，/取决于/资金是否充足。|Việc kế hoạch có thực hiện được hay không phụ thuộc vào nguồn vốn có đủ hay không.|取决于 · tùy thuộc vào|能否 và 是否 tạo hai vế tương ứng cùng nói về khả năng.|Zhè xiàng jìhuà néngfǒu luòshí, qǔjuéyú zījīn shìfǒu chōngzú.
即使/成本有所上升，/我们也/不能忽视安全。|Ngay cả khi chi phí có tăng, chúng ta cũng không thể xem nhẹ an toàn.|忽视 · xem nhẹ|即使 nêu giả định nhượng bộ, 也 đánh dấu lập trường giữ nguyên.|Jíshǐ chéngběn yǒusuǒ shàngshēng, wǒmen yě bù néng hūshì ānquán.
从长远来看，/这笔投资/将使/居民受益。|Về lâu dài, khoản đầu tư này sẽ mang lại lợi ích cho cư dân.|受益 · hưởng lợi|使 chỉ tác động khiến cư dân nhận được lợi ích.|Cóng chángyuǎn lái kàn, zhè bǐ tóuzī jiāng shǐ jūmín shòuyì.
@7-9|Đọc kết quả nghiên cứu
鉴于/样本有限，/这一结论/尚待验证。|Xét thấy mẫu còn hạn chế, kết luận này vẫn cần được kiểm chứng.|尚待 · vẫn còn chờ|鉴于 đưa ra căn cứ. 尚待 dùng trong văn viết để nhấn mạnh việc chưa hoàn tất.|Jiànyú yàngběn yǒuxiàn, zhè yī jiélùn shàng dài yànzhèng.
表面上的/相关性/并不意味着/存在因果关系。|Mối tương quan bề ngoài không có nghĩa là tồn tại quan hệ nhân quả.|相关性 · tính tương quan|并不 tăng sắc thái bác bỏ một suy luận tưởng như hợp lý.|Biǎomiàn shàng de xiāngguānxìng bìng bù yìwèizhe cúnzài yīnguǒ guānxì.
倘若/忽略这一变量，/结果/难免失真。|Nếu bỏ qua biến số này thì kết quả khó tránh bị sai lệch.|失真 · sai lệch|倘若 là cách đặt giả thiết trang trọng. 难免 diễn tả hệ quả khó tránh.|Tǎngruò hūlüè zhè yī biànliàng, jiéguǒ nánmiǎn shīzhēn.
该理论/之所以受到质疑，/是因为/缺乏实证依据。|Lý thuyết này bị nghi ngờ vì thiếu căn cứ thực nghiệm.|实证 · thực chứng|之所以 giới thiệu hiện tượng, 是因为 dẫn ra nguyên nhân cốt lõi.|Gāi lǐlùn zhī suǒyǐ shòudào zhìyí, shì yīnwèi quēfá shízhèng yījù.
@n5|Ở quán cà phê
私/は/水を/飲みます。|Tôi uống nước.|水 · nước|は đánh dấu chủ đề. を đi sau vật được uống.|わたしは みずを のみます。
これ/は/いくら/ですか。|Cái này bao nhiêu tiền?|いくら · bao nhiêu tiền|Thêm か vào cuối câu lịch sự để hỏi.|これは いくらですか。
コーヒー/を/二つ/ください。|Cho tôi hai ly cà phê.|二つ · hai cái|Đặt số lượng sau を, trước ください để gọi món.|コーヒーを ふたつ ください。
友達/は/どこに/いますか。|Bạn tôi đang ở đâu?|います · có mặt|Dùng います với người và động vật. に đánh dấu vị trí.|ともだちは どこに いますか。
@n4|Chuẩn bị đi du lịch
旅行の/前に、/切符を/買いました。|Tôi đã mua vé trước chuyến đi.|切符 · vé|Danh từ kết hợp の前に để nói trước một sự kiện.|りょこうの まえに、きっぷを かいました。
地図を/持って/行った/ほうがいいです。|Bạn nên mang bản đồ theo.|ほうがいい · nên|Dùng động từ thể た trước ほうがいい để khuyên ai làm gì.|ちずを もって いった ほうがいいです。
駅まで/歩いて/行く/つもりです。|Tôi định đi bộ đến ga.|つもり · dự định|Thể từ điển trước つもりです diễn tả dự định.|えきまで あるいて いく つもりです。
電車/に/乗り遅れて/しまいました。|Tôi lỡ mất chuyến tàu rồi.|乗り遅れる · lỡ chuyến|てしまいました thể hiện cảm giác đáng tiếc về việc đã xảy ra.|でんしゃに のりおくれて しまいました。
@n3|Nhịp sống mới
日本に/来てから、/料理をする/ようになりました。|Từ sau khi tới Nhật, tôi bắt đầu có thói quen nấu ăn.|ようになる · dần trở nên|てから chỉ mốc thời gian. ようになる chỉ sự thay đổi thói quen.|にほんに きてから、りょうりを する ように なりました。
忘れない/ように、/予定を/書いておきます。|Để khỏi quên, tôi sẽ ghi sẵn lịch trình.|予定 · lịch trình|ないように nêu điều muốn tránh. ておく là làm sẵn để chuẩn bị.|わすれない ように、よていを かいて おきます。
雨の/せいで、/試合が/中止になりました。|Trận đấu bị hủy vì trời mưa.|中止 · hủy, đình chỉ|せいで quy kết nguyên nhân cho kết quả ngoài mong muốn.|あめの せいで、しあいが ちゅうしに なりました。
忙しい/わりに、/彼は/よく眠れています。|Dù bận, anh ấy vẫn ngủ khá ngon.|わりに · trái với dự đoán|わりに diễn tả kết quả không như ta thường nghĩ từ hoàn cảnh trước đó.|いそがしい わりに、かれは よく ねむれています。
@n2|Tại nơi làm việc
経験の/有無に/かかわらず、/応募できます。|Bạn có thể ứng tuyển dù có kinh nghiệm hay không.|有無 · có hay không|にかかわらず cho biết điều kiện trước đó không ảnh hưởng kết quả.|けいけんの うむに かかわらず、おうぼできます。
締め切りが/近い/ため、/急がざるを得ません。|Do gần hạn chót, chúng tôi buộc phải khẩn trương.|締め切り · hạn chót|ざるを得ない chỉ tình thế không còn cách nào khác.|しめきりが ちかい ため、いそがざるを えません。
会議に/先立ち、/資料を/お送りします。|Tôi xin gửi tài liệu trước cuộc họp.|先立つ · đi trước|に先立ち là cách nói trang trọng về việc làm trước một sự kiện.|かいぎに さきだち、しりょうを おおくりします。
このままでは/納期に/間に合わない/おそれがあります。|Cứ thế này thì có nguy cơ không kịp hạn giao hàng.|納期 · hạn giao hàng|おそれがある nêu nguy cơ dẫn tới kết quả tiêu cực.|このままでは のうきに まにあわない おそれが あります。
@n1|Sắc thái văn nghị luận
技術の/進歩を/もってしても、/解決は困難だ。|Ngay cả với tiến bộ kỹ thuật, việc giải quyết vẫn khó khăn.|困難 · khó khăn|をもってしても nhấn mạnh ngay cả phương tiện mạnh cũng chưa đủ.|ぎじゅつの しんぽを もってしても、かいけつは こんなんだ。
彼の/努力は/称賛に/値する。|Nỗ lực của anh ấy xứng đáng được ca ngợi.|値する · xứng đáng|に値する đi sau danh từ chỉ sự đánh giá xứng đáng nhận được.|かれの どりょくは しょうさんに あたいする。
事情を/知っている/だけに、/黙ってはいられない。|Chính vì biết rõ sự tình nên tôi không thể im lặng.|事情 · sự tình|だけに nhấn mạnh lý do khiến phản ứng phía sau càng mạnh.|じじょうを しっている だけに、だまっては いられない。
歴史を/顧みる/までもなく、/その危険性は明らかだ。|Không cần nhìn lại lịch sử cũng thấy rõ mối nguy đó.|顧みる · nhìn lại|までもなく cho biết không cần làm việc đó vẫn có thể kết luận.|れきしを かえりみる までもなく、その きけんせいは あきらかだ。
`;
export const chapters = Object.fromEntries(
  source
    .trim()
    .slice(1)
    .split('\n@')
    .map((block) => {
      const [header, ...rows] = block.split('\n'),
        [level, title] = header.split('|');
      const track = /^t/.test(level)
        ? 'toeic'
        : /^[abc]/.test(level)
          ? 'aptis'
          : /^n/.test(level)
            ? 'jlpt'
            : 'hsk';
      const locale = { toeic: 'en-US', aptis: 'en-GB', hsk: 'zh-CN', jlpt: 'ja-JP' }[track];
      const gap = locale.startsWith('en') ? ' ' : '';
      const items = rows.map((row) => {
        const [raw, vi, word, why, reading] = row.split('|'),
          parts = raw.split('/').map((s) => s.trim());
        return { parts, text: parts.join(gap), vi, word, why, reading };
      });
      return [level, { level, track, title, items, locale, gap }];
    }),
);
