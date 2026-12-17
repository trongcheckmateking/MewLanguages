# Giao diện học Mew Languages

## Hành trình học

Trang chủ ưu tiên bài đang làm. `home-study.js` vẫn quyết định bài xuất hiện trên cùng, kể cả khi người học còn một đề tính giờ hoặc một bản nháp. Thẻ **Nhiệm vụ hôm nay** đọc cùng dữ liệu với trang **Mew và XP**. Vòng tiến độ kèm tỉ lệ bằng chữ, nhiệm vụ kế tiếp và nút nhận thưởng. Bấm thẻ mở `#pet`. Việc xem trang chủ không phát điểm hay xu.

Bốn thẻ môn học dẫn vào không gian riêng của từng môn. Trong Tiếng Anh, hai lộ trình TOEIC và Aptis chia sẻ phòng học. Học viên chọn chứng chỉ để đổi nội dung trong phòng. Để đổi môn, quay về **Trang chủ**. Khi đã qua cấp đầu của tiếng Anh hoặc tiếng Nhật, phần ôn chữ, âm và câu cơ bản thu gọn lại và mở được bằng bàn phím.

| Điểm vào | Hành vi |
| --- | --- |
| `#curriculum/<track>` | Xem chương trình học theo mốc hiện tại. Cờ vua ưu tiên cấp đã đặt trong mục tiêu, mặc định là Căn bản. |
| `#curriculum/<track>/<level>` | Mở lại bài đang dở cùng môn ở cấp cụ thể. Trang chủ ưu tiên lượt dở gần nhất của môn đang học. |
| `#workshop/<track>` | Giữ nhóm **Chương trình học** được chọn trong thanh bên. |
| `#mentor/<track>` | Gợi ý theo thời lượng của môn. Khi chưa đặt mục tiêu riêng, dùng thời lượng trong hồ sơ. |
| `#community` | Mở từ trang chủ hoặc thanh bên ngoài phòng học. |
| `#overview` | Xem tổng quan tài khoản. Trang quản trị không nằm trong danh sách chức năng công khai. Kiểm tra quyền luôn thuộc về máy chủ. |

## Điều hướng và khả năng tiếp cận

- Trên màn hình lớn, dùng thanh bên hoặc tìm bằng Ctrl+K hay ⌘K. Tìm kiếm nhận tiếng Việt có dấu và không dấu. Phím mũi tên để chọn, Enter để mở, Escape để đóng.
- Trên điện thoại, thẻ nhiệm vụ chuyển thành hàng gọn. Thanh dưới đổi lối tắt thứ hai từ **Học nhanh** thành **Bài học** khi vào môn. Các mục tiêu và bàn cờ vẫn có trong thanh bên.
- Khi mở ngăn điều hướng, nền tạm ngừng nhận tương tác. Khi đóng, tiêu điểm trở về nút mở. Viền tiêu điểm, đường viền ở chế độ tương phản cao và tùy chọn giảm chuyển động đều có quy tắc trong `design.css`.
- Giữ màu nhấn, nền và màu chữ qua các biến chủ đề. Hình minh họa và biểu tượng chỉ trang trí. Các liên kết vẫn có tên và số liệu khi tắt hình. Tệp `design.js` không nạp trước đề thi hay trình điều khiển của từng phòng.

## Kiểm tra trước khi phát hành

Chạy bộ kiểm thử từ gốc kho mã.

```sh
node --test tests/design.test.mjs tests/room-navigation.test.mjs tests/views.test.mjs tests/resume-across-levels.test.mjs
```

Khi kiểm tra trên trình duyệt, thử bề ngang 320, 390, 768, 1024 và 1440 px, giao diện sáng và tối, phóng to 200% cùng chế độ giảm chuyển động. Kiểm tra tên dài, đề đang đếm ngược, bài ôn còn một câu, ngày mới, và liên kết vào một cấp khác. Thử mở rồi đóng thanh bên, tìm chức năng bằng bàn phím, thay môn và quay về môn trước. Xác nhận mọi điều khiển còn nhìn thấy, không bị thanh dưới che và không có cuộn ngang ngoài khung bài tập riêng.
