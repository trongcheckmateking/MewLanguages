# Học cùng bạn

## Hành trình sử dụng

1. Mở `#community` khi đã đăng nhập. Chọn **Tạo nhóm** cho đôi bạn hoặc nhóm tối đa 8 người. Đặt môn học, biệt danh riêng và mục tiêu từ 1 đến 7 ngày mỗi người mỗi tuần.
2. Đọc thông tin chia sẻ rồi đánh dấu đồng ý. Chủ nhóm sao chép mã mời và gửi riêng cho bạn. Mã chỉ hiện ngay sau khi tạo hoặc đổi mã, có hiệu lực tối đa 48 giờ và cho phép nhiều người vào trong giới hạn chỗ.
3. Người được mời vào **Nhập mã mời**, xem trước tên, môn, quy mô và mục tiêu. Sau khi nhập biệt danh và đồng ý, họ mới thấy bảng thành viên. Biệt danh phải khác các thành viên khác trong cùng nhóm.
4. Chọn **Học** để mở lộ trình của nhóm, **Phiên 25 phút** để tập trung hoặc **Đấu đôi** để mở phòng hai người. Phòng thi có mã riêng. Quay lại nhóm và bấm **Cập nhật** để lấy số liệu đã đồng bộ.
5. Mỗi ngày, một thành viên có thể cổ vũ mỗi bạn khác một lần. Thành viên có thể rời nhóm. Chủ nhóm có thể thu hồi mã, đổi mã, mời thành viên ra hoặc giải tán nhóm. Mời một thành viên ra cũng hủy mã hiện tại. Rời hoặc giải tán nhóm giữ nguyên tiến độ học cá nhân.

## Cách tính mục tiêu

- Chủ đề nhóm quyết định lối vào bài học và phòng đôi. Mọi môn đều đóng góp ngày học như đã nêu trong phần đồng ý.
- Bảng đọc `progress` loại `study`, đếm các ngày có ít nhất một hoạt động `true` trong `days`. Máy chủ tính từ thứ Hai đến hôm nay theo giờ Việt Nam và từ ngày thành viên gia nhập. Ngày gia nhập có tính cả hoạt động xảy ra trước giờ gia nhập trong cùng ngày. Ứng dụng ghi nhãn ngày theo ngày trên thiết bị, vì thế người đi xa có thể thấy lệch ngày.
- Mỗi người đóng góp tối đa số ngày đã đặt. Ví dụ nhóm đặt 3 ngày, hai bạn có 5 và 1 ngày học thì tổng là 4/6. Thứ hạng vẫn dựa trên số ngày thực tế, đồng hạng nếu bằng nhau. Tổng và mục tiêu cập nhật theo thành viên hiện tại.
- Đây là thống kê tự học dựa trên dữ liệu do thiết bị gửi. Người học có thể sửa dữ liệu cá nhân. Tránh dùng xếp hạng này để cấp chứng chỉ hoặc trao giải có giá trị.

## Đồng hồ tập trung

`#community/focus` mở cho cả khách và thành viên. Đồng hồ dùng mốc kết thúc để đếm ngược 25 phút và nghỉ 5 phút, có tạm dừng, tiếp tục, đặt lại và bỏ qua giờ nghỉ. Trạng thái lưu trong `sessionStorage` theo tài khoản, thẻ và ngày trên thiết bị. Nếu trình duyệt chặn lưu, hãy giữ trang đồng hồ mở.

Mở bài học cùng thẻ khi đang đếm và trở lại trang đồng hồ trong ngày để ghi nhận. Khi đồng hồ học về 0, ứng dụng ghi `focus-25` vào nhật ký học, tối đa một dấu hoàn thành mỗi ngày. Giờ nghỉ và phiên đặt lại giữa chừng không tạo hoạt động. Đóng thẻ có thể làm mất phiên chưa ghi nhận. Đồng hồ không chạy dịch vụ nền hoặc gửi thông báo đẩy.

## API và vận hành

Áp dụng `drizzle/0006_community.sql` theo quy trình migration của ứng dụng trước khi mở tính năng. SQLite cục bộ tự áp dụng qua `openDatabase`. Bản có đăng nhập dùng cùng cơ sở dữ liệu người học và cần bật khóa ngoại. Không cần khóa dịch vụ ngoài cho tính năng này.

| Đường dẫn / phương thức | Nội dung |
| --- | --- |
| `GET /api/community` | Danh sách nhóm của mình cùng bảng của một nhóm. Dùng `?club=<uuid>` để chọn nhóm. |
| `POST /api/community` | JSON chứa `action` và đúng các trường trong bảng dưới. |

| `action` | Trường dữ liệu ngoài `action` |
| --- | --- |
| `create` | `name`, `nick`, `kind` là `pair` hoặc `group`, `track`, `goal`, `consent` bằng `true` |
| `preview` | `code` |
| `join` | `club`, `code`, `nick`, `consent` bằng `true` |
| `cheer`, `remove` | `club`, `member` |
| `rotate`, `revoke`, `leave`, `disband` | `club` |

- Dùng danh tính của phiên xác thực cùng `X-Mochi-Learner` của hồ sơ hiện tại. POST cần cùng nguồn và JSON tối đa 1.024 byte. Giới hạn 5 nhóm mỗi người và 24 yêu cầu POST đúng định dạng mỗi phút theo tài khoản, kể cả lần thử mã sai. Phản hồi riêng tư không lưu bộ nhớ đệm.
- Mã mời có 16 ký tự ngẫu nhiên từ bảng 32 ký tự. Chỉ lưu SHA-256 của mã. Không đặt mã trên URL hay ghi mã vào nhật ký. Máy chủ kiểm tra lại mã, hạn và sức chứa khi tham gia.
- `study_clubs` giữ thông tin nhóm và chủ nhóm. `study_club_members` nối nhóm với người học, tạo định danh thành viên riêng mỗi lần tham gia. `study_club_cheers` chỉ giữ ngày cổ vũ gần nhất của từng cặp có hướng. `study_club_limits` giữ một dòng giới hạn truy cập mỗi người. Xóa người học sẽ xóa liên kết, nhóm do họ làm chủ và các lượt cổ vũ liên quan bằng khóa ngoại.
- API trả biệt danh, định danh ngẫu nhiên theo nhóm, vai trò và số tổng hợp. Không trả email, mã người học, lịch cụ thể, bài làm, bản thu, nội dung tiến độ hoặc khóa đăng nhập. Nhắc người dùng tránh đặt thông tin cá nhân vào tên nhóm và biệt danh. Không có thư mục nhóm công khai hoặc trò chuyện tự do.

## Kiểm tra

Chạy `node --test tests/community.test.mjs` để kiểm tra API trên SQLite thật, quyền truy cập, giới hạn nhóm, mã mời, thao tác của chủ nhóm, cổ vũ, tổng hợp tiến độ, múi giờ và đồng hồ. Khi triển khai, thử hai phiên đăng nhập riêng biệt và kiểm tra người thứ ba không xem được bảng chỉ bằng mã định danh nhóm.
