# MEW · Kiểm tra Alpha

## Alpha v14: tiến độ và bài đầu vào

- Mở `/#curriculum/toeic/t0` và hoàn thành một lượt. Kết quả cho biết đã ghi nhận hôm nay. Lịch mục tiêu TOEIC đánh dấu ngày học mà không cộng ngày đó cho HSK; XP không tăng khi lặp cùng một loại lượt tại cùng mốc trong ngày.
- Trong bài đầu vào, một câu sai và một câu «Chưa biết» ở cùng vị trí cho cùng điểm và cùng mốc gợi ý. Khi có một lỗ hổng sớm nhưng đủ bằng chứng ở các mốc trên, cần hoàn thành ba câu kiểm tra thêm trước khi áp dụng gợi ý; chọn mốc thủ công vẫn có sẵn.
- Mở lại bản nháp HSK ở mốc khác ngay trong thẻ của mình: xem đúng số câu đã làm, nhưng không tự thay đổi mốc hiện tại hay mục tiêu. Kết quả chỉ gợi ý hướng học, không quy đổi ra điểm thi thật.


Chạy `npm ci`, `npm run verify` và `npm start` trên nhánh `main`. Mở [bản chạy cục bộ](http://localhost:8000). Mã trên Git và phiên bản triển khai có thể khác nhau.

## Kiểm tra sáu phần của Alpha v13

1. Mở `/#curriculum/toeic/t0`. Bấm **Bắt đầu 6 câu**, nghe chậm, chọn đáp án rồi tải lại. Mở trang chủ và chọn **Tiếp tục bài học**. Đi hết lượt, ôn câu sai, kiểm tra điểm lần đầu và trạng thái đã sửa. Đổi mốc để xem thử và kiểm tra mục tiêu cũ vẫn được giữ.
2. Mở **Bài từ giáo viên**. Ở `/#workshop/toeic/t0`, thử chọn *Two* rồi *The box*. Kết quả lần đầu là 1/2. Chọn **Ôn câu sai**, trả lời *Six* để kết thúc. Khi máy chủ chưa có bài bổ sung, vẫn có bộ MEW. Với `/#workshop/chess/ch1`, xem bàn cờ và thử đòn chĩa đôi. Mỗi mốc có hai câu liên kết. Giọng đọc đoạn văn ở các môn ngoại ngữ phụ thuộc trình duyệt và giọng đã cài.
3. Mở `/#pet`, nhận xu, thử một phụ kiện trong ngân sách và tải lại. Kiểm tra không thể nhận cùng nhiệm vụ hai lần trong ngày. Thử vòng ôn 8 key Aptis. Chỉ vòng đã trả lời đủ không dùng xem trước mới ghi nhận hoạt động này. Bài Aptis đã chấm cũng đóng góp hoạt động.
4. Mở `/#mentor/toeic` theo mốc đang học. Đối chiếu gợi ý với bài làm dở, lỗi còn lại và quỹ thời gian. Không tự động chuyển mốc sau khi đạt 5/6. Thử gia sư khi tắt AI. Khi cấu hình AI, thử chỉ gửi sau khi đồng ý. Lỗi nhà cung cấp trả lại lượt cá nhân nhưng vẫn tính vào trần chung.
5. Dùng tài khoản quản trị đã xác minh theo [hướng dẫn](ADMIN.md). Mở `/#admin`, soạn một câu mới, gửi duyệt và xuất bản. Tài khoản thường chỉ thấy phiên bản đã đăng trong **Bài từ giáo viên**. Lưu nháp mới, xác nhận phiên bản cũ còn trên lớp. Đăng phiên bản mới để câu hỏi được tính lại. Gỡ và kiểm tra bằng cách mở lại trang. Bản hiện tại dùng một tài khoản quản trị và cho phép tự duyệt.
6. Dùng hai tài khoản thử ở hai trình duyệt. Tạo nhóm, đồng ý chia sẻ, nhập mã mời và kiểm tra bảng tuần sau khi đồng bộ. Đổi mã và thử lại mã cũ. Thử rời nhóm. Tài khoản ngoài nhóm không được xem thành viên. `/#community/focus` có thể dùng khi học thử. Thời gian tuần tính theo giờ Việt Nam.

Trước khi đưa vào sử dụng, kiểm tra trên điện thoại thật, rà soát học liệu với giáo viên và chạy thử cơ sở dữ liệu, đăng nhập, email khôi phục và dịch vụ AI trong môi trường riêng. `npm run verify` dùng API nội bộ và SQLite, trong đó [kiểm tra tích hợp](../tests/platform.test.mjs) mô phỏng giáo viên, học viên và bạn cùng nhóm. `npm run check:alpha` kiểm tra ghi xung đột trong cùng tiến trình, không ước lượng số người máy chủ thực tế có thể phục vụ.

## Hội thoại, sửa bài và đề luyện thêm

1. Mở **Gia sư Mew → Đối thoại và phát âm → Phỏng vấn thực tập**. Thử chuyển lượt khi chưa nhập gì. Viết “I is interested in this position.” rồi đối chiếu. Sửa thành “I am interested in this position.” và xem lại bản đầu. Sang lượt 2 và tải lại trang trong cùng thẻ.
2. Vào `/#talk/hsk` rồi `/#talk/jlpt`. Nghe câu hỏi trước khi mở phần cách đọc. Mở **Luyện nói theo mẫu** để xem câu trả lời và nghe chậm. Giọng đọc câu phụ thuộc gói ngôn ngữ của thiết bị.
3. Trên thiết bị có micro, thu thử ở phòng yên và nơi có tiếng nền. Bấm **Kiểm tra âm lượng và khoảng nghỉ**. Khoảng lặng ở hai đầu được loại khỏi số lần ngắt. Bộ đo có thể nhận nhầm tiếng nền là tiếng nói. Nó chỉ hỗ trợ kiểm tra bản thu.
4. Khi đã cấu hình AI, đăng nhập và thử nói tự do, đọc theo mẫu hoặc chấm câu viết. Thử chấm lại cùng bài và cùng kiểu để xem chênh lệch. Hội thoại AI là chế độ riêng, ba lượt, có thể trả lời câu vừa nhận bằng chữ hoặc âm thanh. Xem lại câu đã sửa trước khi rời màn hình. Các lần gửi dùng chung ngân sách AI.
5. Trong **Luyện đề**, chọn thẻ **Luyện thêm** ở mỗi mốc TOEIC. Kiểm tra 4 đoạn nghe, 4 câu ngữ pháp và 4 câu đọc hiểu. Nộp có câu sai, mở lời giải, xem sổ câu sai rồi chọn **Làm lại**. Kết quả này không đánh dấu hoàn thành chặng.

Kiểm thử với nhà cung cấp AI mô phỏng và dữ liệu âm thanh tổng hợp nằm trong `tests/coaching.test.mjs`. Khi vận hành cần thử riêng giọng thật, thiết bị cầm tay và dịch vụ dùng khóa máy chủ. Đánh giá thực tế của giáo viên vẫn cần thiết để xác nhận chất lượng góp ý và độ khó của từng mốc.

## Kiểm tra lại Alpha v10

1. Trong Sổ từ, mở **stationery**. Viết “I like music.” rồi thử hoàn thành. Câu phải được giữ lại, lượt học và lịch ôn giữ nguyên. Thử tiếp “We need more stationery.”. Chỉ tính một từ đã học khi lưu thành công.
2. Làm `/#checkup/hsk`, trả lời đúng hai câu đầu rồi chọn **Chưa biết** cho phần còn lại. Trang chủ phải hiển thị 2/14 và gợi ý HSK 2. Mở thẻ mới sau khi lưu hoặc đồng bộ. Kiểm tra các đáp án đã chọn. Chỉ khi lưu lịch mới thay mốc đang học.
3. Khách chạy cục bộ lưu trên trình duyệt. Với bản có dịch vụ đăng nhập, khách cần chủ động bật giữ kết quả trên thiết bị cá nhân ở màn hình kết quả. Bỏ chọn để xóa bản lưu dài hạn của khách trên máy. Nháp chưa nộp chỉ giữ trong thẻ trong ngày.
4. So sánh `/#checkup/toeic` với `/#exams/set/placement`. Bài đầu gồm 10 câu đọc và ngữ pháp tự luyện. Bài sau có 4 câu nghe và 6 câu đọc trong 12 phút.
5. Mở `/#exams` trong môn TOEIC. Đề 02 có 13 hội thoại, 10 bài nói, mỗi đoạn 3 câu. 54 tệp MP3 dùng giọng tổng hợp. Đề có chung 6 ảnh với đề 01 nhưng dùng bộ lựa chọn khác. Đề đã làm trước khi nâng cấp giữ nguyên mã câu và đáp án. Thống kê câu mới xét lịch sử nộp trước lượt đang xem, kể cả câu bỏ trống.
6. Mở `/#plan/jlpt`. Thử ba bài mỗi cấp, làm bài 7 câu và kiểm tra gợi ý học tiếp sau khi hoàn tất một bài. Bộ này dùng để luyện tập và cần thêm học liệu nếu muốn ôn toàn bộ kỳ thi.

## Lịch sử thử nghiệm
## Mở lại bài đang dở trên Alpha v8

- Khi có nhiều bài chưa xong, mở **Bài đang dở** dưới thẻ chính ở trang chủ. Chọn đúng cấp độ và chủ đề, chẳng hạn **Gọi món tại quán · HSK 1 · Lượt 2/4**. Nếu chỉ còn một bài khác, bấm thẳng vào dòng đó. Nội dung câu trả lời không hiển thị trên trang chủ.
- Bản nháp hội thoại, viết theo chủ đề và kiểm tra chỉ dùng trong cùng thẻ trình duyệt, cùng tài khoản và trong ngày. Đổi cấp độ giữ nháp riêng. Khi đã có lịch học, bài kiểm tra theo mốc đã đặt. Kiểm tra tuần phải khớp cả lượt và phương pháp học. Đề TOEIC tính giờ vẫn được ưu tiên, đồng hồ tiếp tục chạy khi rời bài.
- Nút **Gia sư** ở trang chủ, thanh bên và thanh dưới trên điện thoại cùng mở môn của bài được ưu tiên.
- Nếu trình duyệt chặn lưu trữ, khách vẫn có thể học. Khi có cảnh báo, hãy tải bản sao trong **Hồ sơ** trước khi tải lại hoặc đóng thẻ. Bản sao không chứa bản thu hoặc bản nháp tạm.

## Điều hướng và học tiếp trên Alpha v7

1. Vào `/#learn/zh`, bấm kính lúp hoặc Ctrl + K (⌘ + K trên Mac) rồi gõ `viet chu han`. Dùng phím mũi tên và Enter để chọn, Esc để đóng. Tìm kiếm dựa trên tên mục, nhóm và đường dẫn trong menu của phòng đang mở. Để chuyển ngôn ngữ, về trang chủ.
2. Đã chơi cờ trước đó thì thử vào `/#goals/hsk` trên điện thoại và bấm **Gia sư**. Mew mở đúng gia sư tiếng Trung. Trang chủ ưu tiên mục tiêu có lịch hôm nay, nút **Mọi mục tiêu** mở danh sách đầy đủ.
3. Trả lời một câu ở `/#checkup/hsk` hoặc nhập chữ ở `/#talk/hsk`, rồi tải lại trong cùng thẻ. Kiểm tra đầu vào, kiểm tra tuần và phần chữ của bài nói, viết có bản nháp riêng theo tài khoản trong ngày. Bản nháp dùng `sessionStorage`, không đồng bộ giữa các thiết bị. Nếu trình duyệt chặn lưu trữ, bạn vẫn có thể học. Bản thu và phản hồi AI không được đưa vào bản nháp.
4. Mở một đề TOEIC có giờ rồi về trang chủ. Đồng hồ vẫn chạy kể cả khi chuyển qua môn khác. Thẻ ưu tiên trên trang chủ hiển thị thời gian và số câu đã trả lời. Bấm **Tiếp tục đề** để quay lại.

## Thử học trong năm phút

1. Mở `/#chess`, chọn **Cách đi của 6 quân cờ**. Chọn sai một nước để đọc giải thích và làm tiếp đến thế thứ hai.
2. Về trang chủ, vào phòng tiếng Nhật xem lộ trình rồi tải lại trang. Trở về trang chủ và bấm **Học tiếp**. Bàn cờ mở đúng vị trí vừa làm. Chỉ xem một phòng khác sẽ không thay đổi bài đang học.
3. Hoàn tất sáu thế và ôn riêng câu sai. Kết quả ôn một câu được tách khỏi điểm tốt nhất của lượt đủ sáu thế.
4. Vào `/#quick`, đánh dấu **Đọc giữa những dòng chữ**. Mở `/#saved` để tìm lại bài và nghe ví dụ. Tiếng đọc phụ thuộc giọng có trên thiết bị.
5. Mở `/#activity` xem tối đa 16 bài gần nhất. Dùng `/#report` nếu gặp lỗi. Có thể tự chọn gửi kèm thời gian mở ứng dụng. Tránh nhập thông tin cá nhân.

## Thử Gia sư Mew

1. Mở `/#mentor/aptis`. Chọn A2, ưu tiên **Nói** và đặt 15 phút mỗi ngày. Lịch gồm ba việc. Mở bài luyện nói, xem mục tiêu trước khi thu âm.
2. Vào `/#quick/aptis`, làm một câu A2 rồi bấm **Hỏi Mew về câu này**. Mew hiển thị lựa chọn của bạn, đáp án và lời giải. Chọn **Quay lại bài luyện** để làm tiếp.
3. Đánh dấu việc đã xong, ghi chú và mở lại trang. Các môn có ghi chú riêng, thời lượng hằng ngày dùng chung. Khi chuyển dữ liệu, chế độ hợp nhất giữ ưu tiên và ghi chú đã có, ghép các việc đã đánh dấu trong 31 ngày có dữ liệu gần nhất.
4. Mở `/#overview` sau khi đăng nhập. Kiểm tra lần lưu gần nhất và dung lượng phần tiến độ. Con số này không bao gồm học liệu, bản thu, tệp sao lưu hay chi phí lưu trữ của hệ quản trị dữ liệu.

Mew chọn bài từ kết quả gần đây, câu sai và lịch ôn theo quy tắc trên thiết bị. Hỏi AI bằng văn bản là tùy chọn có hạn mức khi tự triển khai. Xem [API và cách bật quyền quản trị](API.md#gia-sư-mew-và-hạn-mức).

## Học liệu mới

Học nhanh gồm 24 bài với 104 câu và thế cờ. Mở `/#quick` rồi lọc theo môn. Các bài dưới đây là điểm bắt đầu để thử từng dạng.

| Nội dung | Đường dẫn | Mục tiêu |
| --- | --- | --- |
| TOEIC 0–200 | `/#sprint/office` | Hiểu hướng dẫn trong ngày đầu đi làm |
| Aptis B1 | `/#sprint/club` | Hiểu một lời mời cuối tuần |
| Aptis C1 | `/#sprint/nuance` | Nhận ra hàm ý trong văn bản |
| HSK 1 | `/#sprint/cafe` | Hẹn bạn ở quán trà |
| JLPT N5 | `/#sprint/tokyo` | Một buổi sáng tại Tokyo |
| Cờ vua | `/#sprint/pieces` | Sáu bài về đường đi của quân |
| Cờ vua | `/#sprint/capture` | Năm bài bắt quân trong một nước |

Năm bài ngoại ngữ trên có năm câu mỗi bài. Mười bảy bài mới có bốn câu mỗi bài. Tổng cộng có 93 câu ngoại ngữ do MEW biên soạn, kèm lời giải. Đây là các bài tập ngắn để tự học.

| Bộ lọc | Mốc có bài nhanh |
| --- | --- |
| `/#quick/toeic` | 0–200, 200–400, 400–600, 600–800, 800–990 |
| `/#quick/aptis` | A1, A2, B1, B2, C1 |
| `/#quick/hsk` | HSK 1 đến 6 và một nhóm nâng cao 7–9 |
| `/#quick/jlpt` | N5, N4, N3, N2, N1 |
| `/#quick/chess` | Cách di chuyển và bắt quân |

Lộ trình `/#plan/aptis` có thêm ba bài C1 về đọc báo cáo, thương lượng và nhận biết lời phê bình kín đáo. Mỗi bài có năm từ trong ngữ cảnh, phần luyện kỹ năng và bảy câu kiểm tra. Điểm luyện tập chỉ dùng cho tự học.

## Nghe và ghép câu

Mở **Nghe và ghép câu** trong phòng học hoặc chọn một trong các địa chỉ sau. Mỗi mốc có bốn câu do MEW biên soạn. Bài kiểm tra cuối bài dùng lại bốn câu ấy để kiểm tra khả năng nhớ mẫu. Điểm chỉ phản ánh mức độ khớp với trật tự trong bản đọc. Có thể có cách diễn đạt khác vẫn đúng ngữ pháp.

| Nhóm | Bài mẫu | Số câu |
| --- | --- | --- |
| TOEIC | `/#sentences/t0` · Ngày đầu nhận việc | 20 |
| Aptis | `/#sentences/a2` · Hẹn lại buổi tập | 20 |
| HSK | `/#sentences/1` · Một buổi sáng ở nhà | 28 |
| JLPT | `/#sentences/n4` · Chuẩn bị đi du lịch | 20 |

1. Nghe từ ở danh sách rồi mở một câu. Nghe ở tốc độ thường hoặc chậm. Nếu thiết bị thiếu giọng tương ứng, học theo bản chữ.
2. Chạm các cụm theo thứ tự. Chạm cụm đã ghép để bỏ ra. Nút **Gợi ý** giúp ghép đến vị trí đầu tiên cần sửa.
3. Kiểm tra và đối chiếu trước khi thu âm. Bản thu nằm trong trình duyệt. Nếu tính năng hỏi AI được bật, người học có thể chọn gửi mẫu và thứ tự vừa ghép để xin ví dụ khác.
4. Câu sai hoặc có gợi ý cần ôn ngay. Ghép đúng độc lập sẽ hẹn lại sau 1, 3, 7 rồi 14 ngày. Làm đúng lần nữa trước ngày đến hạn không tăng bậc. Học viên có thể xem số câu đến hạn trong Gia sư Mew.
5. Thử làm bài kiểm tra, nộp một câu rồi tải lại. Hệ thống giữ các câu đã nộp. Sau câu thứ tư, xem điểm và so sánh thứ tự đã ghép với mẫu. Luyện riêng từng câu sẽ giữ kết quả lượt kiểm tra gần nhất.

Màn hình nhỏ có thanh truy cập nhanh chuyển giữa trang chủ, bài luyện theo môn, gia sư và hồ sơ. Lúc thi hoặc nhập bài dài, một số màn hình ẩn thanh này để dành diện tích cho nội dung.

## Bàn cờ tập luyện

Vào `/#board`, chọn **Máy · Dễ**, **Máy · Tập trung** hoặc **Hai người** trên cùng thiết bị. Chọn tốt e2 và chạm e4. Tải lại để kiểm tra biên bản, thử **Gợi ý**, **Đi lại** và **Xoay bàn**. Máy dùng thuật toán đơn giản chạy trên thiết bị. Khi xem lại, có thể yêu cầu Stockfish phân tích riêng.

Chọn **Cầm Đen** để máy đi trước. Có thể quay lại một nước trong biên bản rồi bấm **Thử tìm nước khác**. Nút **Về ván đang chơi** giữ nguyên diễn biến gốc. Đổi màu hoặc chế độ sau khi có nước đi cần xác nhận bắt đầu ván mới.

Trong **Học khai cuộc**, tập theo sáu mẫu gồm Ý, Tây Ban Nha, Sicilia, London, Gambit Hậu và Caro–Kann. Có 55 lượt đi được giải thích. **Ẩn chỉ dẫn** che các nước tiếp theo. Di chuyển một nước hợp lệ khác bài mẫu sẽ được nhắc thử lại. Các bài mẫu và thao tác xem lại không sửa ván thật.

MEW tự lưu một ván. Hợp nhất tiến độ ưu tiên ván đã có vì không thể ghép hai chuỗi nước đi. Chọn **Dùng bản nhập** nếu muốn phục hồi ván từ tệp. Các luật luyện tập tự xử hòa khi lặp thế ba lần, đủ 50 nước mỗi bên không đi tốt hoặc bắt quân, hoặc không đủ quân chiếu hết. Mỗi ván giới hạn 500 lượt đơn.

## Chuyển tiến độ

Trong **Hồ sơ học tập** của bản cũ, chọn **Tải bản sao**. Giữ tệp `mew-languages.json` ở nơi riêng tư. Trên Alpha, mở **Cài đặt → Chuyển tiến độ** (`/#transfer`). Người dùng có thể thử với bộ dữ liệu minh họa của An mà không gửi bài lên máy chủ.

1. Chọn tệp JSON tối đa 16 MB hoặc kéo thả một tệp. Khi có dữ liệu học thử trong tab hoặc dữ liệu cũ tương thích trên cùng thiết bị và tên miền, công cụ cũng cho chọn các nguồn này.
2. So sánh ba cột **Hiện tại**, **Bản nhập**, **Sau khi nhập**. Chọn riêng cho mỗi nhóm. Có thể bỏ qua nhóm không hợp lệ. Nhóm trùng khớp không tạo lần ghi mới.
3. **Hợp nhất** ưu tiên bản nháp và lịch ôn hiện có. Các bài theo cấp độ lấy điểm tốt nhất. Lịch sử đề thi được gộp theo mã lượt, máy chủ tính lại điểm TOEIC từ đáp án. HSK lấy số lần viết lớn hơn và số lỗi ít hơn. Cờ vua giữ lượt gần đây và điểm tốt nhất.
4. **Giữ hiện tại** bỏ qua nhóm đã chọn. **Dùng bản nhập** thay toàn bộ nhóm, kể cả những mục chỉ có trên tài khoản. Đọc tóm tắt, xác nhận tệp của mình rồi bấm **Xác nhận nhập**.
5. Muốn quay lại, mở `/#transfer` và chọn **Hoàn tác lần nhập**. Bản sao chỉ lưu các nhóm đã thay đổi, tối đa một lần nhập gần nhất. Khi có bài mới trong bất kỳ nhóm vừa nhập nào, MEW khóa hoàn tác để tránh mất bài. Có thể tải bản sao cũ nếu các nhóm trước đó có nội dung. Hãy tải trước khi nhập lần nữa vì bản sao mới sẽ thay bản trước.

Tệp JSON chỉ mang tiến độ học. Công cụ này không liên kết danh tính, chuyển mật khẩu, chuyển góp ý, bản thu hoặc các bài lưu riêng theo trình duyệt. Người học kiểm soát tệp đầu vào. MEW không thể chứng minh tài khoản nguồn chỉ bằng tệp JSON. Tệp được kiểm tra tại máy, tài khoản đích phải đăng nhập và xác nhận mới ghi thay đổi.

## Theo dõi góp ý

Máy chủ áp dụng [migration 0004](../drizzle/0004_report_status.sql) để các góp ý cũ bắt đầu ở trạng thái tiếp nhận. Người học xem tối đa mười góp ý gần nhất của mình ở `/#report`. Máy chủ có thể cấp quyền đọc nội dung góp ý và cập nhật trạng thái cho một tài khoản bằng `MEW_ADMIN_NAMESPACE`. Hộp thư nằm trong `/#overview`, mỗi trang có tối đa 15 mục. Xem [API hộp thư](API.md#hộp-thư-góp-ý). Chưa gửi thông báo qua email hay mời người dùng Beta.

## Dữ liệu và quyền riêng tư

Bản Alpha dùng danh tính ChatGPT và D1. Bản ghi âm vẫn nằm trên thiết bị, gắn với trình duyệt và tên miền. Giữ nguyên dữ liệu của trang cũ nếu cần nghe lại. Chưa có đồng bộ Google Drive. Tính năng chấm bằng AI cần cấu hình khóa máy chủ và ngân sách riêng. Alpha chưa bật dịch vụ này.

`progress` lưu `kind=sentences` cho bài ghép câu và lần kiểm tra gần nhất. Bản nhập ghép theo dấu thời gian mới hơn cho từng câu và từng lượt kiểm tra. `progress` lưu thêm `kind=mentor` cho ghi chú, ưu tiên và việc đã đánh dấu, cùng `kind=chess` cho ván cờ. Không cần tạo bảng mới. `ai_usage.owner` dùng mã người học do máy chủ tạo. Đây là liên kết logic theo ngày, không có khóa ngoại trong [mã SQL](../drizzle/0001_ai_usage.sql).

`progress` lưu `kind=journey` với danh sách gần đây, bài đã lưu và lượt làm. Cập nhật theo `revision` như các loại tiến độ khác. Có thể xem quy tắc kiểm tra trong [journey.mjs](../dist/client/journey.mjs). Phần góp ý lưu riêng tại [migration 0002](../drizzle/0002_alpha_reports.sql).

```mermaid
erDiagram
    learners ||--o{ progress : saves
    learners ||--o{ learner_reports : writes
    learners ||..o{ ai_usage : consumes
    ai_usage {
        TEXT day PK
        TEXT owner PK
        INTEGER calls
    }
    learners ||--o| progress_transfers : owns
    progress_transfers ||--|{ progress_snapshots : contains
    progress_transfers {
        TEXT learner_id PK,FK
        TEXT transfer_id UK
        INTEGER created_at
    }
    progress_snapshots {
        TEXT learner_id PK,FK
        TEXT kind PK
        INTEGER after_revision
        TEXT previous_content
    }
    learners {
        TEXT learner_id PK
        TEXT namespace UK
        INTEGER created_at
    }
    progress {
        TEXT learner_id PK,FK
        TEXT kind PK
        INTEGER revision
        TEXT content
        INTEGER updated_at
    }
    learner_reports {
        TEXT learner_id PK,FK
        TEXT ticket PK
        TEXT category
        TEXT content
        INTEGER elapsed_ms
        TEXT status
        INTEGER revision
        INTEGER changed_at
        INTEGER created_at
    }
```

`GET /api/reports` chỉ lấy mười góp ý mới nhất của chính người gửi. `POST /api/reports` nhận tối đa 20 góp ý mới mỗi tài khoản trong 24 giờ liên tiếp. [Tài liệu API](API.md) mô tả dữ liệu, xác thực và trường hợp gửi lại.

[Migration 0003](../drizzle/0003_progress_transfers.sql) bổ sung hai bảng khôi phục. Các kiểm thử dùng cơ sở dữ liệu SQLite tạm thời. Chúng bao gồm lỗi giữa chừng, thay đổi từ tab khác, quyền truy cập bản sao, nhập đồng thời, dữ liệu lỗi và hoàn tác.

## Chạy và kiểm tra

Dùng Node.js 22.13 trở lên. Chạy tại thư mục gốc.

```sh
npm ci
npm run verify
npm run dev
```

`npm run verify` khôi phục audio từ các ZIP được theo dõi, sau đó `npm test` tạo lại học liệu chữ Hán và gói Worker trước khi chạy kiểm thử. Bản chạy cục bộ dùng Node.js và SQLite. Khi tự triển khai có thể cấu hình Supabase Auth theo [README](../README.md). Cần đặt khóa bí mật ở máy chủ và giữ riêng từng môi trường.

Trước khi mở cho nhiều người, kiểm tra lại việc lưu từ hai thiết bị, thử sao lưu và phục hồi, kiểm tra xung đột tiến độ và đánh giá quyền truy cập bằng các tài khoản thử riêng.

## Các giai đoạn kế tiếp

- **Development và Alpha** dành cho phát triển và kiểm tra của chủ dự án. Giữ bản công khai ổn định.
- **Closed Beta** dự kiến dành cho 10–30 người sau khi chủ dự án duyệt việc mời. Cần bản sao lưu, phương án quay lại phiên bản trước và đầu mối tiếp nhận sự cố.
- **Open Beta** mở rộng sau khi theo dõi lỗi, chi phí và khả năng phục hồi dữ liệu.
- **Production** chỉ chuyển sau khi kiểm tra đăng nhập, đồng bộ, giới hạn dịch vụ và thử khôi phục thành công.

Kế hoạch tự triển khai sau này gồm Next.js với TypeScript, FastAPI và PostgreSQL. Nếu liên kết trực tiếp các tài khoản trong tương lai, cần xác minh quyền truy cập cả hai tài khoản. Không tự động nối hai tài khoản chỉ vì trùng email. Đồng bộ bản thu lên Drive sẽ cần người học chủ động cho phép.
## Alpha 6 · Học theo mục tiêu và luyện cùng bạn

- Mở `/#goals` từ trang chủ hoặc hồ sơ. Tài khoản mới chưa có dữ liệu được mời chọn mục tiêu khi vào lần đầu trên trình duyệt. Có thể bỏ qua hoặc chuyển tiến độ cũ. Chọn trình độ trực tiếp hoặc làm kiểm tra đầu vào. Có 50 câu cho 25 mốc của năm môn. Mỗi mốc có hai câu. Mew gợi ý mốc đầu tiên chưa đúng trọn vẹn, tối đa là mốc cao nhất. Người học quyết định áp dụng.
- Lịch theo từng môn có 15, 30 hoặc 45 phút mỗi buổi, các thứ trong tuần, hạn tùy chọn và trọng tâm. Nếu chưa có hạn, Mew tính số buổi cho bốn tuần tới. Mục tiêu TOEIC là điểm Nghe và Đọc. Bài kiểm tra tuần lấy từ và câu theo mốc, có thể gặp lại học liệu. Khi đạt từ 80% và còn mốc trong mục tiêu, người học có thể tự chọn lên mốc kế. Các bài này chỉ dùng định hướng.
- Ngân hàng hiện có 614 mã câu hỏi TOEIC gồm hai đề 200 câu, 17 đề ngắn và một bài 10 câu Nghe và Đọc. Bộ định hướng liên môn được tính riêng.
- Thử `/#talk/aptis` hoặc `/#talk/jlpt`. Có sáu tình huống bốn lượt mỗi ngôn ngữ và bài viết theo chương. Bản ghi nằm trên thiết bị. Chế độ đối chiếu chỉ so khớp câu mẫu. Nút gửi AI chỉ hiện khi đã đăng nhập và máy chủ được cấu hình. Gửi bài viết, ghi âm hoặc hội thoại là thao tác riêng của người học, dùng chung hạn mức AI.
- `/#pet` tổng hợp tối đa 50 XP mỗi ngày từ các hoạt động khác nhau. XP, thành tích và cấp của Mew phản ánh việc học cá nhân, không dùng làm căn cứ xếp hạng thi.
- `/#endgame/chess` gồm 60 thế chiếu hết trong một nước. Giữ 12 thế đầu cho người đã học và bổ sung 48 thế kiểm tra có đúng một lời giải. Khi xem lại ván hoặc học khai cuộc, bấm **Phân tích vị trí** để chạy Stockfish 19 trong Web Worker của trình duyệt. Chỉ tải máy cờ khi người học chọn. Bản dựng lấy từ stockfish@19.0.2, kèm [mã nguồn tương ứng](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) và giấy phép GPLv3 trong `/engine/GPL.txt`. Lệnh dựng tự sao chép hai phiên bản một luồng từ gói npm.
- `/#arena/chess` cho hai người chơi cờ. Bốn phòng theo môn ngoại ngữ dùng 6 câu từ ngân hàng đầu vào. Người được mời cần có sẵn quyền truy cập web và đăng nhập. Mã phòng không mở quyền truy cập trang Alpha. Không gửi mã vào kênh công khai. Phòng hết hạn sau 24 giờ, trạng thái đồng bộ theo lượt thăm dò. Elo nội bộ bắt đầu ở 1000 với hệ số K bằng 24, dùng cho ván đã kết thúc, không có giá trị xếp hạng chính thức.
- Từ **Cài đặt → Học ngoại tuyến và nhắc giờ**, tải gói ôn tập. Từ bản 22, gói gồm 68 thẻ câu, 50 câu TOEIC Part 5 và 408 thẻ tham khảo Aptis bằng chữ. Khi mất mạng, mở lại địa chỉ gốc hoặc `/pocket.html` để ôn. Gói gồm trang thẻ, kiểu trình bày, mã bài tập và học liệu câu. Hồ sơ, API, bản thu và phiên đăng nhập không nằm trong gói. Âm thanh cần giọng ngoại tuyến cài trên thiết bị. Nhắc giờ chỉ hoạt động khi trang MEW đang mở và trình duyệt cho chạy. Người dùng có thể gỡ gói và tắt nhắc trên thiết bị.

### Kiểm tra trước khi mở thử

Chạy `npm ci`, `npm run verify` và `npm run check:alpha`. Bài kiểm tra đồng thời dùng SQLite trong bộ nhớ, 100 tài khoản tổng hợp chạy theo nhóm 20, 500 yêu cầu nội bộ, 100 xung đột ghi có chủ đích. Không gọi nhà cung cấp AI hoặc hệ thống đang triển khai. Kết quả không đo đường truyền, hạn mức D1, SMTP hay khả năng phục vụ thực tế.

Áp dụng migration `drizzle/0005_study_rooms.sql` trước khi bật phòng. Nếu cần quay lại phiên bản trước, giữ nguyên các bảng bổ sung và bản sao dữ liệu. Dùng hai tài khoản thử riêng có quyền truy cập để kiểm tra thiết bị thật. Kiểm tra lại thư đặt mật khẩu và giới hạn chi phí trước khi cấu hình dịch vụ thật. Bản Alpha hiện chỉ dành cho chủ dự án.
## Alpha v12

### Học theo tình huống

1. Vào `/#stories/toeic/t0`. Thử chọn 30 bánh thay vì 3. Đọc lời giải, chọn lại và bấm **Ghép câu**. Tải lại giữa bài, nghe câu mẫu rồi ghép từng cụm. Bước ba đổi ngữ cảnh từ bánh sang trà. Chọn **Nhận dấu hoàn thành** để ghi kết quả.
2. Dùng hộp chọn để xem trước tập khác cùng môn. Mốc trên lịch chính vẫn giữ nguyên. Mỗi mốc có một tập, tổng cộng 22 tập. Tự đặt câu và thu âm là phần tùy chọn. Giọng đọc phụ thuộc thiết bị. Bản thu nằm trên thiết bị và câu tự viết ở đây chưa được AI chấm.
3. Mỗi lượt hoàn tất được hẹn ôn sau 1, 3, 7, 14 hoặc 30 ngày. Sai khi luyện thì quay lại khoảng một ngày. Làm lại sớm không kéo dài khoảng ôn. Nhắc ôn hiện trong web khi người học mở lại môn.
4. Đổi từ Aptis A2 sang B2, mở **Đối thoại và phát âm → Đổi hàng → Câu hỏi mở rộng**. Thử nói trước khi xem gợi ý. Sáu hội thoại giữ lời thoại gốc cho bản thu cũ. Yêu cầu thực hành được phân cấp, và tình huống đổi hàng có thêm câu hỏi, câu mẫu riêng cho từng mốc.

### Luyện đề và nguồn tham khảo

- [Hướng dẫn STUDY4](https://study4.com/posts/4447/) là tham khảo cho quy trình luyện đề. Mở `/#exams/parts`, đổi đề 01 và 02, chọn nhiều Part và đặt thời gian. Sau khi nộp, lọc theo Part và trạng thái, nghe lại, đối chiếu, ghi chú rồi luyện đúng tập câu đã lọc. Các câu đã gặp có thể trở lại khi luyện. Bài xếp mức 12 phút tách riêng ở `/#exams/set/placement`.
- Khi chỉ sai một câu đã chọn, có ít nhất hai mốc tiếp theo làm đúng trọn vẹn, bài đầu vào đề xuất thử thấp hơn mốc cao nhất một bậc. Nút kiểm tra thêm dùng ba câu hiểu nghĩa từ chương cần ôn. Đúng dưới hai câu đưa gợi ý về mốc đó trong lần lập lịch hiện tại. Điểm gốc giữ nguyên. Cần giáo viên đối chiếu trước khi dùng để xếp lớp.
- [Aptis Free](https://aptis.aixstores.com/cong-dong/review.html) và [hướng dẫn giáo viên của British Council](https://www.britishcouncil.org/sites/default/files/aptis_general_guide_for_teachers_2023.pdf) là nguồn tham khảo dạng bài. `/#keys/round` ôn tám dạng từ 408 mục hiện có. Câu xem key được tính riêng với câu tự nhớ đúng. Kết quả từng thẻ có lưu, vòng tám câu bắt đầu lại khi tải lại trang. Dùng `/#keys/order/1` để sắp câu và `/#studio` để tập viết, nói. Phần mới không nhập thêm đề hoặc bản thu từ tài khoản bên ngoài. Mã lựa chọn phụ thuộc phiên bản và thứ tự đáp án.
- Tham khảo cách chia kỹ năng ở [đề mẫu HSK](https://www.chinesetest.cn/userfiles/file/HSK5.pdf) và [sách luyện JLPT](https://www.jlpt.jp/e/samples/sampleindex.html). Bảy bài HSK và năm bài JLPT mới do MEW biên soạn, có năm mục từ mỗi bài, cách đọc, tình huống, câu hỏi tự luyện, bài kiểm tra bảy câu và bài luyện theo kỹ năng. Cấp độ dùng để chọn bài thử. Chưa có kiểm định tương đương đề thi chuẩn hóa.
- Tham khảo cách phân khu [bài học](https://www.chess.com/lessons) và [câu đố](https://www.chess.com/puzzles) trên Chess.com. Thế mới và phần giải thích do MEW tạo. Khi xem lại biên bản, chọn **Rà cả ván**. Tối đa tám nước làm giảm đánh giá từ 0,8 tốt trở lên được liệt kê để xem lại. Chọn một nước để trở về vị trí trước nước đó. Kết quả chỉ là ước tính tại độ sâu máy đạt được.
- Máy cờ chạy khi bấm phân tích. Lite có hai mức tối đa 9 và 15, Full tối đa 21 với tệp WASM gần 95 MiB. Cần máy chủ cho phép kích thước tệp này và phục vụ đúng kiểu `application/wasm`. Rà cả ván dùng một phần tư ngân sách thời gian mỗi vị trí. Ba mức điều khiển độ sâu và thời gian tính, không tương ứng với Elo. Đối thủ trong chế độ chơi vẫn dùng bộ chọn nước của MEW.

### Kiểm tra phát hành

Chạy `npm ci`, `npm run verify`, `npm run check:alpha`. [Bộ kiểm thử hồi quy](../tests/learning-release.test.mjs) kiểm tra dữ liệu cũ, thứ tự lựa chọn, tình huống, thời điểm ôn, phân tích cờ và ngân sách AI. [Điều kiện mở thử](MEW-STABILITY.md) bao gồm các việc cần kiểm tra trên hạ tầng thật. Trước khi phát hành, giữ bản sao cơ sở dữ liệu và kiểm tra khả năng đọc dữ liệu v12 khi quay lui.
