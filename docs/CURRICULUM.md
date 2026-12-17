# Chương trình học theo mốc

Mở `#curriculum/<môn>/<mốc>` để xem một chủ đề. Khi bỏ mốc, trang lấy cấp độ đang học của môn đó. Cờ vua lấy mốc bắt đầu trong mục tiêu, mặc định là Căn bản. Xem thử một mốc khác vẫn giữ nguyên cấp độ trong kế hoạch. Khi chọn bài luyện kèm như Khởi động, ứng dụng có thể chuyển kế hoạch sang cấp độ của bài đó theo cách điều hướng hiện có.

| Môn | Mốc theo thứ tự | Nội dung trọng tâm |
| --- | --- | --- |
| `toeic` | `t0`, `t200`, `t400`, `t600`, `t800` | Từ giờ hẹn và đơn hàng đến điều khoản và ngoại lệ |
| `aptis` | `a1`, `a2`, `b1`, `b2`, `c1` | Từ giới thiệu bản thân đến lập luận, giọng điệu và xếp đoạn |
| `hsk` | `1`, `2`, `3`, `4`, `5`, `6`, `7-9` | Từ gọi món, hỏi đường đến đọc phản biện, có Pinyin cho cụm trọng tâm |
| `jlpt` | `n5`, `n4`, `n3`, `n2`, `n1` | Từ cách đọc, trợ từ đến phạm vi quy định và hàm ý, có Kana cho cụm trọng tâm |
| `chess` | `ch0`, `ch1`, `ch2` | Luật đi quân, đòn chiến thuật và chiếu hết một nước |

## Một lần học

1. Đọc mục tiêu, kiểm tra kiến thức cần có, nghe cụm từ và mở bài khởi động nếu cần. Các bài từ giáo viên đi qua `#workshop/<môn>/<mốc>`.
2. Làm sáu câu. Mỗi mốc ngôn ngữ có hai bài nghe, một câu điền khuyết, một câu đọc hiểu, một bài xếp bốn mảnh và một câu vận dụng. Có thể nghe chậm hoặc mở lời thoại khi thiết bị thiếu giọng phù hợp. Các thế cờ có mô tả tên quân, màu và tọa độ cho trình đọc màn hình.
3. Xem lời giải ngay sau khi chọn. Bấm **Câu tiếp theo** hoặc **Xem kết quả** để ghi nhận bước này. Nếu rời trang giữa chừng, mở đúng mốc để tiếp tục. Hệ thống lưu các câu đã xác nhận. Các mảnh đang xếp dở chưa lưu.
4. Ôn riêng các câu sai. Một mốc đạt khi đã có một lượt trọn bộ đúng ít nhất 5/6 và không còn câu sai cần sửa. Nếu làm lại trọn bộ, phải xử lý lỗi của lượt mới. Ôn riêng giữ nguyên điểm và số lần làm trọn bộ.
5. Thực hiện nhiệm vụ tự vận dụng. Khung viết nháp dùng để nghe và đọc theo, tự xóa khi chuyển bài. Giọng đọc dùng chức năng phát âm hiện có của thiết bị. Không lưu bản nháp trong tài liệu tiến độ và không chấm tự động bài nói hay viết ở trang này.

Mew soạn 132 câu ngôn ngữ và 18 câu cờ. Trong phần cờ, 12 thế mới đi kèm sáu thế lấy từ kho tàn cuộc của dự án. Các mốc là nhãn định hướng học. Kết quả sáu câu chưa đủ để suy ra điểm thi, chứng chỉ hoặc trình độ thi đấu. Nội dung cần được giáo viên rà soát trước khi dùng cho đánh giá chính thức.

## Dữ liệu và kiểm tra

- `dist/client/features/curriculum/curriculum-lessons.mjs` chứa mục tiêu, điều kiện đầu vào, cụm trọng tâm, câu hỏi, phương án và lời giải. Giữ ổn định mã mốc, thứ tự câu và thứ tự đáp án gốc để lượt cũ vẫn mở đúng. Giao diện đảo vị trí đáp án theo hạt giống của lượt. Khi đổi cấu trúc cần chuyển đổi cả dữ liệu đang lưu.
- `dist/client/features/curriculum/curriculum-model.mjs` dùng chung cho máy khách và máy chủ. Tài liệu `curriculum` chứa từng mốc với `attempts`, `best`, `last`, `wrong`, `at` và `run`. Lượt đang học lưu `seed`, `review`, `answers`, `checked`. Khi nhập hai bản tiến độ, giữ lượt mới hơn theo thời gian từng mốc, điểm cao nhất và số lượt lớn hơn. Số lượt trên hai thiết bị không cộng dồn.
- Hoàn tất một lượt phát sự kiện `curriculum-<môn>-<mốc>`. Hoàn tất ôn sai phát `curriculum-review-<môn>-<mốc>`. Điểm tự luyện tính trên máy khách. Không dùng điểm này làm bằng chứng cho chứng nhận hay phần thưởng có giá trị.
- Chạy `node --test tests/curriculum.test.mjs`. Bộ kiểm tra đối chiếu cấp độ, câu hỏi, tuyến học kèm, luật cờ và nước chiếu hết, kiểm tra dữ liệu, ghép tiến độ và mô phỏng tương tác khách ở cả 25 mốc. Mô phỏng không xác minh khả năng phát âm thanh thật hoặc bố cục trên thiết bị.
