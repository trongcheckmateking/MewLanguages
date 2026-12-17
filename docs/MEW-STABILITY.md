# MEW Alpha: kiểm thử độ tin cậy

1. Đồng bộ theo từng nhóm: 413, lỗi mạng hoặc xung đột ở bài thi không chặn gửi lộ trình. Nhóm chưa lưu vẫn nằm trong bộ nhớ và trong tệp xuất Hồ sơ. Đổi phiên đăng nhập dừng toàn bộ ghi để bảo vệ tài khoản. Không tự ghi đè một bản có sửa đổi mới hơn.
2. Kết quả đầu vào đã nộp có nhóm lưu riêng theo từng môn. Khách trên bản có đăng nhập có thể chọn lưu trên thiết bị. Nháp đang làm chỉ nằm trong thẻ hiện tại trong ngày. Bài TOEIC đọc và ngữ pháp không tính giờ được tách khỏi bài Nghe và Đọc 12 phút.
3. Nhận xét đặt câu từ vựng cơ bản không hiện điểm 100 và không nhận định ngữ nghĩa. Việc lặp lại từ mục tiêu không đạt điều kiện bổ sung bối cảnh.
4. Từ checkout sạch: `npm ci && npm run verify`. Bộ thử dùng tài khoản giả trên SQLite hoặc bộ nhớ và không gọi AI trả phí.

## Ranh giới nghiệm thu

Giới hạn 1.200.000 byte của tài liệu bài thi chưa thay đổi. Bản sửa chỉ cô lập lỗi: nếu vượt giới hạn, giữ tab và tải bản sao thay vì tải lại ngay. Chưa tách từng lượt thi vào bảng riêng và chưa thử tải trên D1. Không dùng bản Alpha để thay cho bản công khai hoặc dịch chuyển dữ liệu đang học.

Bản sửa kế tiếp cần kiểm tra việc chuyển đủ các lượt đã hoàn thành, nháp đang làm, ghi chú, câu sai và khả năng hoàn tác của công cụ nhập. Ưu tiên dữ liệu giả vượt ngưỡng cũ cùng hai thiết bị, rồi tái chạy thao tác nhập, hoàn tác và xem lại điểm trên D1 thử nghiệm.
