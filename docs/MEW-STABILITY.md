# MEW Alpha: kiểm thử độ tin cậy

1. Đồng bộ theo từng nhóm: 413, lỗi mạng hoặc xung đột ở bài thi không chặn gửi lộ trình. Nhóm chưa lưu vẫn nằm trong bộ nhớ và trong tệp xuất Hồ sơ. Đổi phiên đăng nhập dừng toàn bộ ghi để bảo vệ tài khoản. Không tự ghi đè một bản có sửa đổi mới hơn.
2. Kết quả đầu vào đã nộp có nhóm lưu riêng theo từng môn. Khách trên bản có đăng nhập có thể chọn lưu trên thiết bị. Nháp đang làm chỉ nằm trong thẻ hiện tại trong ngày. Bài TOEIC đọc và ngữ pháp không tính giờ được tách khỏi bài Nghe và Đọc 12 phút.
3. Nhận xét đặt câu từ vựng cơ bản không hiện điểm 100 và không nhận định ngữ nghĩa. Việc lặp lại từ mục tiêu không đạt điều kiện bổ sung bối cảnh.
4. Từ checkout sạch: `npm ci && npm run verify`. Bộ thử dùng tài khoản giả trên SQLite hoặc bộ nhớ và không gọi AI trả phí.

## Kiểm tra khôi phục v12

`npm run verify` chạy thử lưu 300 lượt xen kẽ hai đề 200 câu trên SQLite tạm. Kiểm tra đọc lại bằng chính API, nhập, tải bản trước khi nhập, hoàn tác, sao lưu sang tệp mới, kiểm tra tính toàn vẹn và mở lịch sử bằng hai danh tính giả lập khác nhau. Không đưa dữ liệu thử vào hệ thống đang phục vụ.

Dung lượng hàng cơ sở dữ liệu vẫn giới hạn ở 1.200.000 byte. Trước khi lưu hàng lớn, hệ thống kiểm tra các mã và đóng gói lịch sử. Bản ghi vượt 5.000.000 byte JSON hoặc vượt giới hạn sau khi đóng gói vẫn bị chặn. Ghi chú dài và nhiều nhóm đề khác nhau ảnh hưởng sức chứa. Xem [định dạng dữ liệu](API.md#dữ-liệu-học-v12).

Trước khi mở thử bên ngoài, cần diễn tập sao lưu và khôi phục ở môi trường đích, kiểm tra phiên sau khi đổi thiết bị, đăng nhập Google, SMTP và đặt lại mật khẩu, đồng thời xác nhận quyền phát hành học liệu, người trực hỗ trợ và phương án xử lý yêu cầu xóa dữ liệu. Nếu có hiện tượng đọc chéo tài khoản, mất lượt đã lưu hoặc khôi phục sai, dừng mở rộng và giữ bản sao phục vụ đối chiếu.
