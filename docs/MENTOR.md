# Gia sư Mew

Mở `#mentor/toeic`, `#mentor/aptis`, `#mentor/hsk`, `#mentor/jlpt` hoặc `#mentor/chess`. Học viên có thể chọn ưu tiên và quỹ thời gian, vào thẳng bài được gợi ý hoặc bấm **Thử nhanh 2 câu**. Học viên chưa đăng nhập dùng được phần gợi ý, lời giải, luyện nhanh và ghi chú trên thiết bị.

## Cách xếp lịch

Mỗi buổi có ba việc. Lịch 15 phút chia đều 5 phút mỗi việc. Lịch 30 phút chia 15, 10, 5 phút. Lịch 45 phút chia 20, 15, 10 phút. Đây là thời lượng gợi ý. Đồng hồ đang chạy của đề thi vẫn giữ nguyên.

- Gia sư ưu tiên đề TOEIC còn giờ, sau đó đến kỹ năng người học chủ động chọn.
- Bài theo mốc đang làm, câu cần sửa, lịch ôn câu, từ, truyện, key Aptis và kỹ năng có điểm thấp được xét trước bài mới. Bài kiểm tra của một học phần dùng kết quả lượt gần nhất khi có đủ đáp án. Điểm tốt nhất vẫn được giữ riêng.
- Kết quả kiểm tra tuần cùng mốc được ưu tiên hơn chẩn đoán đầu vào. Lỗi đầu vào được tính riêng cho mốc đang học. Các lượt trả lời thiếu hoặc chọn “Chưa biết” không được tính đúng.
- Với mốc đang theo trong lịch mục tiêu, sau khi đạt ít nhất 5/6 và đã sửa hết lỗi, gia sư có thể đề nghị kiểm tra tuần. Kết quả từ 80% trong tuần mở gợi ý thử mốc tiếp theo đến giới hạn mục tiêu. Học viên tự quyết định chuyển mốc trong lịch học.
- Mỗi gợi ý nêu lý do. Mục **Kế hoạch của tôi** hiển thị các số liệu sẵn có. Điểm các bài luyện chỉ phản ánh nội dung đã làm. Đây không phải điểm thi chính thức.

Thời lượng và ưu tiên được cập nhật vào lịch môn nếu đã có lịch. Đổi trình độ luyện trong Gia sư giữ nguyên mốc bắt đầu của lịch đã lập. Chọn **Xem lịch học** để sửa lịch dài hạn. Đánh dấu một việc chỉ thay đổi danh sách cá nhân, không tính điểm, XP hay kỷ lục.

## Luyện nhanh và dữ liệu

Câu đầu ưu tiên lỗi ở Học nhanh, kiểm tra học phần hoặc xếp lớp. Câu tiếp theo dành cho nghe và nhắc lại, ưu tiên câu đến hạn. Có bản chữ nếu thiết bị thiếu giọng đọc. Với cờ vua, cả hai câu sử dụng kiến thức cờ hoặc tình huống bắt quân.

Các lựa chọn được xáo vị trí, giữ nguyên mã đáp án. Lượt đầu có điểm riêng. Có thể thử lại đúng nhóm câu sai. Khi xem kết quả lượt đầu, hệ thống ghi sự kiện `mentor-recall-{track}-{band}` vào `study.days`. Cùng ngày, môn và mốc dùng chung một khóa. Điểm và lựa chọn của lượt luyện nhanh chỉ tồn tại trong trang đang mở. Chúng không thay đổi điểm bài gốc hoặc ngày ôn. Muốn cập nhật sổ lỗi, người học trở về bài gốc.

## Hỏi AI khi tự triển khai

Gia sư cục bộ dùng dữ liệu học trên thiết bị. Khi đã đăng nhập và máy chủ có `OPENAI_API_KEY`, học viên có thể gửi câu hỏi qua `POST /api/mentor`. Giữ khóa trong biến môi trường máy chủ. API dùng cùng cơ chế kiểm tra tài khoản, nguồn yêu cầu và hạn mức với chấm bài.

Ngoài câu hỏi, môn, trình độ và ưu tiên, học viên có thể chọn riêng từng mục gửi kèm. Ba lựa chọn đều tắt ban đầu.

| Trường tùy chọn | Dữ liệu |
| --- | --- |
| `example` | Mã bài và vị trí câu. Máy chủ kiểm tra môn và trình độ, rồi lấy câu và lời giải từ kho học liệu. |
| `stats` | Tổng số câu đã trả lời và số câu sai trong Học nhanh của mốc đó. |
| `plan` | Chính xác ba trường `minutes`, `band` và `activity`. Thời lượng là 15, 30 hoặc 45. |

Với ngôn ngữ, `band` phải trùng `level`. Hoạt động được phép gồm `practice`, `speak`, `write`, `listen`, `context` và `vocab`. Aptis có thêm `keys`, TOEIC có thêm `exam`. Với cờ vua, `level` giữ giá trị `basic`, `band` từ `ch0` đến `ch2`, hoạt động là `practice` hoặc `play`. API từ chối ghép `plan` với `role` hoặc `sentence`.

Hệ thống không tự đính kèm ghi chú, lịch sử làm bài, bản ghi âm hay hồ sơ vào câu hỏi AI. Thời lượng và hoạt động chỉ dùng để gợi ý bài tập. Không dùng dữ liệu tự khai để cấp quyền hay xác nhận thành tích.

## Kiểm thử

Chạy `node --test tests/mentor-adaptive.test.mjs tests/studio.test.mjs tests/room.test.mjs` sau khi build máy chủ. Test dùng nhà cung cấp AI giả lập. Kiểm tra thủ công với hai tài khoản riêng biệt, màn hình hẹp, bàn phím và thiết bị thiếu giọng đọc để xác nhận trải nghiệm thực tế.
