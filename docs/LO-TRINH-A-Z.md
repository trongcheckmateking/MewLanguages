# MEW Languages · Lộ trình phát triển A–Z

Cập nhật ngày 28/12/2026. Mục tiêu đầu tiên là để người học mở MEW, biết hôm nay nên học gì, làm được một lượt ngắn và tự sửa lỗi khi quay lại. Mốc TOEIC 650 là ví dụ thử xuyên suốt. Mỗi môn giữ chương trình và lịch ôn riêng.

[Mở buổi học](https://mew-languages.im-trong-0113.chatgpt.site/#today/toeic) · [Sổ ôn](https://mew-languages.im-trong-0113.chatgpt.site/#today/toeic/book) · [Phân tích](https://mew-languages.im-trong-0113.chatgpt.site/#today/toeic/stats) · [Sổ Aptis](https://mew-languages.im-trong-0113.chatgpt.site/#compare) · [Tra từ](https://mew-languages.im-trong-0113.chatgpt.site/#dictionary)

## Bản 24 · Tiến độ ngày 28/12

- [x] M · Tách sổ ôn buổi học khỏi [câu sai trong đề TOEIC](https://mew-languages.im-trong-0113.chatgpt.site/#exams/mistakes). Chọn Nghe, Đọc hoặc Part để so sánh kết quả nộp trong hai khoảng bảy ngày và luyện lại tối đa 20 câu cùng nhóm. Mỗi câu sai trong sổ chỉ tính một lần. Số liệu của từng tuần giữ các lượt làm lại và câu bỏ trống.
- [x] N · Thử gộp thay đổi khác mục trong sổ ôn tối đa một lần khi lưu gặp bản mới hơn. Nếu đang nhập, đang làm bài có liên quan hoặc vẫn xung đột, cho người học kiểm tra trước. Có thể giữ hai ghi chú khác nhau nếu ghép vừa 240 ký tự. Kiểm tra với hai phiên giả lập qua API và SQLite. Còn thử hai thiết bị thật.
- [x] R · Ghi nhớ địa chỉ mục học được hỗ trợ trong cùng thẻ trong 30 phút. Chỉ quay lại sau khi xác nhận đã đăng nhập. Bài thử của khách cần xem trước khi chuyển. Còn thử nhà cung cấp thật.
- [x] J · Đo vùng lọc và thẻ phân tích với dữ liệu mẫu ở ba khung 320, 390 và 430 px. Mười bộ lọc có vùng bấm cao ít nhất 44 px và không tràn ngang. Còn kiểm thử Android, bàn phím ảo và TalkBack.

## Bản 23 · Tiến độ ngày 28/12

- [x] J · Thêm điều hướng dưới theo môn, nút ghi chú và chuyển câu, quay lại câu trước. Trong lần kiểm tra giao diện ở ba chiều rộng mô phỏng 320, 390 và 430 px, các trang được thử không tràn ngang. Còn kiểm tra trên Android thật.
- [x] M · So sánh hai khoảng bảy ngày liên tiếp. Bấm một chủ đề để mở sổ ôn đã lọc. Danh sách tính theo từng môn. Thống kê từng kỹ năng thi vẫn là việc riêng.
- [x] N · Bổ sung bản tạm theo tài khoản trong thẻ đang mở cho nhóm `recap`. Giữ các mục khác nhau và cho chọn khi trùng mục. Đã có kiểm thử mô phỏng mất mạng, hai phiên sửa cùng câu và đổi tài khoản. Vẫn cần nghiệm thu trên hai máy thật. Không đóng thẻ khi còn chờ đồng bộ.
- [x] Tốc độ mở trang · Gộp CSS và chia mã JavaScript theo phần cần tải. Chạy lại phép đo cùng mỗi lần dựng ứng dụng.

## Thứ tự làm

Mỗi hàng A–Z có các bước theo thứ tự và điều kiện để đóng việc. Ô đã đánh dấu chỉ xác nhận phạm vi ghi ở hàng đó. Các mốc là nhóm công việc dự kiến. Một số phần của mốc sau đã dùng được trong bản 22. Số lần phát hành thực tế có thể khác.

| Mốc | Nhóm | Kết quả mà người học nhìn thấy | Việc ưu tiên tiếp theo |
| --- | --- | --- | --- |
| 22 | A–F | Câu có lời giải, nguồn rõ ràng và chặng phù hợp | Bổ sung bài theo kỹ năng còn mỏng và rà mẫu Aptis |
| 23 | G–J | Học tiếp, tra từ và luyện thuận tiện trên điện thoại | Kiểm thử Android và thao tác một tay |
| 24 | K–N | Ôn câu sai, ghi chú, xem tuần học và khôi phục dữ liệu | Đối chiếu hai thiết bị và xử lý xung đột |
| 25 | O–Q | Gia sư theo câu đang học, phản hồi nói và viết | Hiệu chỉnh thang điểm trước khi dùng AI thật |
| 26 | R–U | Tài khoản, quản trị và vận hành Beta trên máy chủ riêng | Xác minh Google, email, quyền và khôi phục |
| 27 | V–W | Nhóm học riêng và mục tiêu chung | Thử hai tài khoản, rời nhóm và quyền riêng tư |
| 28 | X–Z | Học khi mất mạng, nâng cấp và phát hành ổn định | Kiểm tra chế độ máy bay, nâng cấp gói và quay lui |

**Thứ tự xử lý khi có nhiều việc cùng lúc**. Ưu tiên lỗi mất bài, lộ dữ liệu, sai đáp án hoặc không mở được bài. Kế tiếp là lỗi cản trở học trên điện thoại. Sau đó mới mở rộng số lượng câu và tính năng có chi phí. Có thể thực hiện J và N trước khi có dịch vụ AI.

## Mốc 22 · Chuẩn hóa học liệu

| Việc | Các bước thực hiện | Điều kiện nghiệm thu |
| --- | --- | --- |
| A · Kiểm kê nguồn | 1. Đối chiếu mã đang chạy với nhánh chính. 2. Tách học liệu, tệp sinh khi dựng ứng dụng và dữ liệu cá nhân. 3. Ghi số lượng theo môn. | Không đưa hồ sơ, bản thu hay khóa dịch vụ lên GitHub. Mọi câu đưa vào buổi học có mã duy nhất trong môn. |
| B · Kiểm tra câu hỏi | 1. Nạp từng kho. 2. Kiểm tra lựa chọn, lời giải, đường dẫn và xáo trộn. 3. Thử chấm, lưu, đọc lại và dựng màn hình. | [Bộ kiểm thử](../tests/daily.test.mjs) duyệt đủ 1.588 câu và thế cờ, không mất đáp án sau khi đổi vị trí. |
| C · TOEIC 0–990 | 1. Bổ sung 10 câu Part 5 mỗi chặng. 2. Giải thích bằng tiếng Việt, cho làm lại lỗi. 3. Mở rộng Part 1–4, 6–7 theo nhóm câu có cùng đoạn nghe hoặc bài đọc. | Bước 1–2 có 50 câu mới. Đóng bước 3 khi mọi nhóm giữ đủ ngữ cảnh, nghe lại được và hiển thị lý do chọn đáp án. Điểm luyện ngắn không quy thành điểm thi. |
| D · Aptis Key | 1. Giữ bốn kỹ năng theo key bằng chữ. 2. Nối số thứ tự với bài luyện, bài mẫu, mẹo và trang nguồn. 3. Rà từng mục bằng tài liệu được phép sử dụng, ghi sai khác và ngày kiểm. | Kiểm tra 109 bài Đọc, 299 bài Nghe, 297 lượt Nói và 440 lượt Viết. Trạng thái của người học độc lập với việc biên tập. Chỉ xác nhận mẫu gốc khi có căn cứ cho chính mục đó. |
| E · HSK và JLPT | 1. Nối câu theo cấp đã chọn. 2. Theo đường dẫn từ chữ đến cách đọc, từ và ví dụ. 3. Kiểm tra thủ công dấu thanh, cách đọc theo ngữ cảnh và các nghĩa trùng. | Mỗi cấp mở được lượt học và tra từ. Trước khi thêm bài, rà ít nhất một lượt đầu và cuối mỗi cấp, ghi lại mã câu sai để sửa. |
| F · Cờ vua | 1. Nối 11 thế bắt quân. 2. Thử trên bàn nhỏ bằng chạm và bàn phím. 3. Bổ sung thế từ chương sách theo chủ đề, kiểm tra lượt đi, biến hợp lệ và nước thay thế. | Bài cơ bản hiện đúng quân, ô và lời giải. Chỉ mở rộng sau khi kiểm tra các nước hợp lệ tương đương và có đường trở về chương đang đọc. |

- [x] A, B và các bước tích hợp của C–F đã có trong bản 22.
- [ ] C3, D3, E3 và F2–3 còn phải biên soạn hoặc nghiệm thu thủ công.

| Kho dùng trong buổi học | Số câu hoặc thế cờ | Cách tính |
| --- | ---: | --- |
| TOEIC | 71 | 15 câu chặng 0–200, 14 câu cho mỗi chặng còn lại. Đã gồm 50 câu Part 5 mới. |
| Aptis | 1.043 | Câu thành phần trong 408 bài Đọc và Nghe. 737 lượt mẫu Nói và Viết nằm riêng trong sổ đối chiếu. |
| HSK | 127 | 19 câu HSK 1, mỗi nhóm còn lại có 18 câu, gồm cả nhóm 7–9. |
| JLPT | 336 | 68 câu N5 và 67 câu mỗi cấp từ N4 đến N1. |
| Cờ vua | 11 | Thế luyện bắt quân cơ bản, tách khỏi số chương sách và số bài trên bàn lớn. |

Xem [phạm vi đối chiếu Aptis](APTIS-DOI-CHIEU.md) và [chương trình học](CURRICULUM.md). Bảng trên chỉ đếm kho dùng trong buổi học hằng ngày.

## Mốc 23 · Trải nghiệm học hằng ngày

### G · Vào đúng môn

- [x] Mở từ trang chủ, ưu tiên lượt còn dở trong ngày rồi đến môn vừa hoàn thành.
- [x] Dùng chặng đã chọn cho câu mới và lỗi gợi ý từ lịch sử cũ. Câu đã hẹn ôn vẫn giữ lịch nếu đổi chặng.
- [x] Kiểm tra bằng cách đổi môn, quay lại và xác nhận danh sách câu cùng số lượt đã trả lời.

### H · Học một lượt có điểm dừng

- [x] Chọn 15, 30 hoặc 45 phút, tương ứng tối đa 5, 10 hoặc 15 câu khác nhau tùy kho.
- [x] Bấm giờ tùy ý, tạm dừng, trả lời và xem lý do. Hết giờ chỉ nhắc nghỉ.
- [x] Tải lại trong ngày để tiếp tục câu chưa trả lời. Thử một lượt 4/5 rồi sửa 1/1. Kiểm tra lượt đầu không bị cộng thành 5/5.

### I · Tra từ trong ngữ cảnh

- [x] Mở kho bằng nút Tra từ hoặc chọn cụm ngắn trong bài học được hỗ trợ. Tìm theo từ, cách đọc hoặc nghĩa Việt.
- [x] Dùng chung dấu lưu của TOEIC và HSK, lưu riêng từ tiếng Nhật. Giữ chức năng tra cứu ngoài màn hình thi.
- [x] Thử “deadline”, “nihao” và “まいあさ”. Đếm theo mục học liệu, hiện có 600 mục tiếng Anh, 11.000 mục HSK và 225 mục JLPT.

### J · Điện thoại và khả năng tiếp cận

- [ ] Chạy [kịch bản Android](KIEM-THU-ANDROID.md) với màn hình nhỏ, phông chữ lớn, bàn phím ảo và chế độ ngang.
- [ ] Từ HSK chọn chữ, lưu từ, đóng hộp tra và quay lại đúng câu. Thử TalkBack, thứ tự bàn phím, chế độ giảm chuyển động và cả hai giao diện sáng, tối.
- [ ] Đóng việc khi không có nút bị che, trang không tràn ngang, tiêu điểm trở lại đúng vị trí và đổi hướng màn hình không làm mất ghi chú. Ghi thiết bị, phiên bản, bước tái hiện và kết quả.

## Mốc 24 · Ôn tập và theo dõi tiến bộ

### K · Ôn cách quãng

- [x] Đưa câu sai về hôm nay. Trả lời đúng khi đến hạn sẽ hẹn sau 1, 3, 7, 14 rồi 30 ngày.
- [x] Giữ ngày hẹn khi luyện đúng sớm. Trả lời sai ở bất kỳ bước nào sẽ đưa câu về nhóm cần sửa.
- [x] Thử qua ngày, qua tháng và ngày nhuận. Chọn lượt dành riêng cho câu đến hạn và xác nhận danh sách không lẫn môn.

### L · Sổ ôn và ghi chú

- [x] Lưu đáp án sai gần nhất, đáp án đúng, lời giải và ghi chú tối đa 240 ký tự mỗi câu.
- [x] Lọc câu cần sửa, đến hạn, đã sửa và có ghi chú. Tìm theo nội dung hoặc ghi chú, sửa đúng rồi kiểm tra lại sổ.
- [x] Kiểm tra ký tự đặc biệt, ghi chú rỗng, dữ liệu nhập sai và tải lại trang. Không đưa ghi chú riêng vào nội dung gia sư tự nhận.

### M · Phân tích tuần

- [x] Tách số lượt trả lời khỏi số hoạt động riêng biệt. Hiển thị bảy ngày gần nhất, lịch sắp tới và nhóm lỗi nên học.
- [x] Làm năm câu, đúng bốn, sau đó sửa đúng một. Kết quả kiểm tra là 5/6 lượt đúng, 5 hoạt động riêng biệt và 1 lỗi đã sửa.
- [x] So sánh hai khoảng bảy ngày theo Nghe, Đọc và Part 1–7 tại Phòng luyện đề. Dùng ngày nộp theo giờ địa phương. Các lượt từng lưu đáp án dùng lại đáp án thời điểm nộp. Đề cũ thiếu đáp án được đánh dấu khi tham chiếu đáp án hiện hành.
- [ ] Thử đổi múi giờ trên thiết bị khi đang làm bài, đối chiếu lại mốc ngày nộp. Không suy ra điểm thi từ tỷ lệ đúng.

### N · Sao lưu và hai thiết bị

- [x] Đưa nhóm tiến độ `recap` vào bản sao, kiểm tra định dạng trước khi nhập, hợp nhất theo thời điểm và giữ dấu bỏ lưu. Duy trì khả năng đọc bản cũ.
- [ ] Dùng tài khoản thử trên hai thiết bị. Ghi chú ở máy A, trả lời ở máy B, đồng bộ rồi thử xung đột trên cùng câu. So sánh từng ghi chú, dấu lưu và lịch ôn với bản sao gốc.
- [ ] Ngắt mạng giữa lúc lưu, tải lại, đổi tài khoản và phục hồi. Chỉ đóng khi không có ghi đè im lặng, không lộ chéo hồ sơ và người học biết thay đổi nào chưa lưu. Xem [lịch sử thi](EXAM_HISTORY.md).

## Mốc 25 · Gia sư và chấm nói, viết

### O · Gia sư theo câu đang học

- [x] Dùng nội dung bài hiện tại để gợi ý trước khi chọn, mở giải thích sau khi chọn. Giữ đường học cơ bản khi chưa có dịch vụ ngoài.
- [ ] Rà bộ tình huống theo cả năm môn. Kiểm tra mở trước và sau khi trả lời, chuyển câu, đóng hộp chat, chuyển tài khoản và tắt gợi ý.
- [ ] Đóng khi câu hỏi đang thi được bảo vệ, ngữ cảnh cũ được xóa đúng lúc và gia sư không tự gửi nội dung ghi chú hoặc bản thu. Xem [thiết kế gia sư](MENTOR.md).

### P · Chấm Writing

- [ ] Dùng đề MEW để lập bộ bài viết ngắn, lạc đề, thiếu ý, đủ ý và nâng cao, kèm đánh giá mẫu đã duyệt. Chọn tiêu chí theo dạng bài.
- [ ] Hiển thị tiêu chí, câu làm bằng chứng, lý do, một cách sửa và nút viết lại. So sánh hai lần nộp của cùng đề.
- [ ] Khi có dịch vụ chấm, đối chiếu với đánh giá mẫu. Thử mất mạng, nộp hai lần và hết hạn mức. Người học phải giữ được bản nháp và nhận biết đây là điểm tham khảo.

### Q · Chấm Speaking và giới hạn chi phí

- [ ] Thử cấp và từ chối micro, nghe lại, thu lại, xóa và bản thu im lặng trong [phòng nói](SPEAKING-ROOM.md). Giữ Aptis Key ở chế độ chữ.
- [ ] Chỉ gửi bản thu khi người học chọn chấm và biết dữ liệu sẽ được xử lý. Cấu hình dịch vụ ở máy chủ, giới hạn lượt theo tài khoản, đặt thời gian chờ và ngưỡng chi phí.
- [ ] Chạy thử có kiểm soát sau khi cấu hình. Không chấm bừa nếu thiếu âm thanh, không tính phí trùng khi gửi lại cùng yêu cầu. Kiểm tra cơ chế tắt AI vẫn cho phép tự ôn.

## Mốc 26 · Beta trên máy chủ riêng

**Phân biệt hai môi trường**. Bản công khai hiện dùng tài khoản ChatGPT và D1. Google, email và mật khẩu qua Supabase thuộc phương án máy chủ riêng. Không gộp hai định danh chỉ vì trùng email. Làm theo [hướng dẫn Beta](BETA.md) trên môi trường thử tách biệt.

### R · Đăng nhập Google và email

- [ ] Cấu hình tên miền HTTPS, URL chuyển hướng và nhà cung cấp đăng nhập. Dùng biến môi trường phía máy chủ và tài khoản thử riêng.
- [ ] Thử khách, đăng ký, đăng nhập lại, hủy Google, thoát tài khoản, phiên hết hạn và đăng nhập nhầm tài khoản. Xem trước khi chuyển dữ liệu.
- [ ] Nghiệm thu khi trang công khai vẫn mở cho khách, đăng nhập trở về đúng bài và không làm lẫn dữ liệu của hai người.

### S · Xác minh và quên mật khẩu

- [ ] Cấu hình SMTP và địa chỉ gửi. Kiểm tra mẫu thư, tên miền nhận lại yêu cầu và giới hạn số lần gửi.
- [ ] Dùng hộp thư thử để xác nhận nhận thư thật, mã sai, hết hạn, gửi lại, đổi mật khẩu và thử dùng lại mã cũ.
- [ ] Nghiệm thu khi mã đã dùng bị từ chối, có thể đăng nhập bằng mật khẩu mới, không lộ mã trong nhật ký và thông báo không tiết lộ tài khoản của người khác.

### T · Phân quyền và duyệt nội dung

- [ ] Chuẩn bị tài khoản học viên, biên tập và quản trị đã xác nhận. Kiểm tra cả giao diện và quyền thực thi của từng API. Không tự cấp quyền trên bản công khai.
- [ ] Tạo câu nháp, rà trùng, gửi duyệt, xuất bản trên môi trường thử, sửa, gỡ và khôi phục. Dùng hai người khi quy trình yêu cầu.
- [ ] Đóng khi học viên không thể chỉnh nội dung chung, mọi thay đổi có thể truy vết và đề cũ vẫn giữ đáp án lịch sử. Xem [quản trị](ADMIN.md) và [API](API.md).

### U · Cơ sở dữ liệu và vận hành

- [x] Chạy kiểm thử tự động, diễn tập PostgreSQL và mô phỏng trên SQLite với 100, 1.000, 10.000 tài khoản giả. Đây là số tài khoản tạo trong bài thử.
- [ ] Lập bản sao trên môi trường đích, phục hồi vào cơ sở dữ liệu tách biệt và đối chiếu số bản ghi trước khi nâng cấp. Đo độ trễ, lỗi ghi, dung lượng và thời gian phục hồi.
- [ ] Đóng sau khi có kết quả đo trên hạ tầng đích, người nhận cảnh báo và một lần quay lui đã thử. Xem [hạ tầng](CLOUD.md) và [phạm vi kiểm thử](MEW-STABILITY.md).

## Mốc 27 · Nhóm học riêng

### V · Mời bạn và rời nhóm

- [ ] Dùng hai tài khoản thử đã qua R. Tạo nhóm, vào bằng mã, kiểm tra mã hết hạn, nhóm đủ người và thao tác rời nhóm.
- [ ] Thử lại từ một phiên cũ sau khi rời nhóm. Xác nhận thành viên không còn xem được dữ liệu mới của nhóm.
- [ ] Chỉ đóng khi không hiển thị email, ghi chú, bản ghi âm, câu trả lời hoặc nhật ký cá nhân cho thành viên khác. Xem [nhóm học](COMMUNITY.md).

### W · Mục tiêu tuần và động viên

- [ ] Đặt mục tiêu tuần, học ở hai múi giờ, hoàn thành một lượt rồi nhấn lại nhiều lần. Đối chiếu số hoạt động với báo cáo cá nhân.
- [ ] Kiểm tra quyền tắt lời nhắc, chặn cổ vũ lặp và rời nhóm giữa tuần. Giữ quyền học độc lập khi dịch vụ nhóm gián đoạn.
- [ ] Đóng khi không nhân đôi điểm, số liệu được chia sẻ đúng mức đã chọn và lịch sử riêng không thay đổi khi rời nhóm.

## Mốc 28 · Ngoại tuyến và phát hành

### X · Học không có mạng

- [x] Gói học có 68 thẻ câu, 50 câu TOEIC Part 5 và 408 thẻ tham khảo Aptis bằng chữ. Đã thử lưu gói, mở bài và chấm câu đầu trong trình duyệt kiểm thử.
- [x] Giới hạn bộ nhớ đệm ở tám tệp học liệu và giao diện. Không lưu API, hồ sơ, phiên đăng nhập hay bản thu. Luyện trong gói chưa đồng bộ lượt học và chưa cộng XP.
- [ ] Trên Android, tải gói khi có mạng, đóng hẳn trình duyệt, bật chế độ máy bay rồi mở lại từ màn hình chính. Thử chấm câu sai, đổi nhóm, thiếu giọng đọc, bật mạng lại và gỡ gói.

### Y · Nâng cấp và đồng bộ an toàn

- [ ] Cài bản gói trước, cập nhật qua mạng yếu rồi ngắt kết nối giữa chừng. Xác nhận gói trước vẫn dùng được nếu gói mới chưa tải đủ.
- [ ] Nếu triển khai đồng bộ ngoại tuyến, tách hàng đợi theo tài khoản, cấp mã duy nhất mỗi lượt, cho xem trước và xử lý gửi lặp. Không gắn lượt của khách vào hồ sơ khác.
- [ ] Đóng khi kết nối lại hai lần chỉ ghi một lần, không mất ghi chú hoặc nhân XP và có thể bỏ dữ liệu chờ theo lựa chọn người học. Phụ thuộc N, R và X.

### Z · Nghiệm thu và ra mắt

- [ ] Trên bản thử sạch, chạy các lệnh bên dưới. Thử lại từ trang chủ tới kết quả, tải lại, thử sai, sửa lỗi, đổi môn, tải bản sao và nhập trên tài khoản thử.
- [ ] Kiểm tra Android và máy tính, xác nhận phạm vi học liệu được phép công khai, ghi rõ dịch vụ nào đã bật. Kiểm tra phiên bản đang phục vụ và nhánh chính đúng với bản đã nghiệm thu.
- [ ] Nếu xuất hiện mất tiến độ, đọc chéo tài khoản, đáp án sai hàng loạt hoặc lỗi mở bài, dừng mở rộng. Giữ bản sao, quay về phiên bản ứng dụng đã kiểm chứng, đối chiếu dữ liệu trước khi bật lại. Không tự động khôi phục đè dữ liệu mới.

## Quy trình kiểm tra cho mỗi đợt

Chạy từ thư mục gốc với Node 24 và các phụ thuộc của dự án. Dùng cấu hình thử cho phần máy chủ. Dựng bản chia nhỏ tệp máy cờ ở bước cuối khi đưa lên Cloudflare.

```sh
npm ci --no-audit --no-fund
npm run format:check
npm run verify
npm run check:postgres
npm run check:scale
MEW_SPLIT_ENGINE=1 npm run build
```

**Bằng chứng của bản 22**. Bộ kiểm thử đạt 299/299, gồm 15 kiểm thử mới trong [daily.test.mjs](../tests/daily.test.mjs). Bài thử SQLite lớn nhất dùng 10.000 tài khoản giả, 20 tác vụ đồng thời và 50.000 yêu cầu. Kết quả này chưa xác định sức tải của D1 hay máy chủ thật.

**Đợt tiếp theo**. Tiếp tục nghiệm thu J và N trên thiết bị thật, đặc biệt khi có bàn phím ảo và khi hai máy cùng chỉnh ghi chú. Song song với việc rà D3, bổ sung từng nhóm câu TOEIC còn thiếu ở C3. Ghi kết quả theo mẫu dưới đây khi đóng từng mục, tránh đưa thông tin cá nhân vào báo cáo.

| Mã việc | Môi trường | Thao tác | Kết quả mong đợi | Kết quả quan sát | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| H | Trình duyệt thử | Sai câu đầu, ghi chú, tải lại và sửa bài | Mở đúng câu kế, giữ ghi chú và hẹn lại | Lượt 4/5, sửa 1/1, năm câu hẹn ngày mai | Đạt |
| D2 | Trình duyệt thử | Đánh dấu Writing 3, bài 40, lượt 3 rồi tải lại | Mở đúng lượt và giữ cờ riêng | Hiện “Cần xem lại” | Đạt |
| I | Trình duyệt thử | Chọn Tra từ trong buổi HSK | Tự mở kho tiếng Trung | Hiện 11.000 mục | Đạt |
| M | Trình duyệt thử | Lọc Part 4, tải lại, sửa đúng 1 câu và nộp | Sổ giảm 1 câu, giữ lịch sử | Còn 0 câu, tuần này 1/1, tuần trước 0/4 | Đạt |
| N | Hai phiên mô phỏng trên SQLite | Một bên ghi chú, bên kia trả lời câu mới | Không mất ghi chú hoặc nhân đôi câu | Khớp dữ liệu sau khi tải lại | Đạt |
| J | Android thật | Mở bàn phím khi ghi chú | Dòng xác nhận lưu và điều hướng không bị che | Chưa chạy | Chờ kiểm tra |
| N | Hai thiết bị | Sửa cùng một câu khi mất mạng | Phát hiện xung đột, bảo toàn dữ liệu | Chưa chạy | Chờ kiểm tra |
