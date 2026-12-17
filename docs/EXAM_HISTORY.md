# Lịch sử thi và khôi phục

- Khi nâng cấp, sao lưu cơ sở dữ liệu và áp dụng `drizzle/0008_exam_attempts.sql` trước khi thay Worker. Node áp dụng migration khi khởi động.
- Bản lưu cũ (JSON hoặc dạng nén) đọc được như trước. Lần ghi tiếp theo mới chuyển từng lượt vào bảng `exam_attempts`, cùng giao dịch với dữ liệu đang làm và phiên bản hồ sơ. Không có thao tác chuyển hàng loạt khi chỉ mở trang.
- Bản sao trước khi nhập giữ cả các dòng thi riêng. Nhập, hoàn tác và kiểm tra phiên bản được thực hiện nguyên tử. Gộp hai bài dở khác nhau giữ cả hai, với bài hiện tại được mở trước. Mục **Bài dở đã giữ lại** xuất hiện tại phòng luyện đề; đồng hồ vẫn chạy theo hạn giờ cũ.
- Khi chỉ sửa bài đang làm, các lượt đã nộp giống hệt không bị ghi lại trong cơ sở dữ liệu. API đồng bộ vẫn gửi toàn bộ nhóm thi để bảo đảm không mất lịch sử, và còn giới hạn dung lượng như bên dưới.
- Trang đầu chỉ tải một lượt mới nhất với tài khoản đã chuyển sang bảng riêng. Phòng TOEIC và công cụ xuất/nhập lấy lịch sử theo từng nhóm tối đa 32 lượt với cùng số phiên bản. Nếu một thiết bị khác thay đổi dữ liệu khi đang đọc, MEW yêu cầu tải lại. Dữ liệu cũ chưa chuyển và API cũ vẫn tương thích.
- Kết quả mới lưu khóa đáp án tại lúc nộp. Bản sao có thể chỉnh sửa, nên chỉ hiển thị đã xác minh nếu máy chủ đối chiếu được với khóa hiện tại. Kết quả cũ thiếu khóa vẫn giữ số điểm đã lưu; nếu cần, phần chữa ghi rõ đang tham chiếu đáp án hiện hành.
- Tệp xuất toàn hồ sơ vẫn có giới hạn 16 MiB; mỗi nhóm thi gửi qua API tối đa 5 MB, với 1,2 MB cho bản nháp và ghi chú. Không hiểu các giới hạn này là lịch sử thi vô hạn. Không xóa dữ liệu cũ trước khi xuất và thử khôi phục thành công.
- Phiên bản Worker trước khi biết định dạng dòng riêng không đọc được hồ sơ đã chuyển. Muốn hạ cấp, cần backup trước phiên bản hoặc duy trì API đọc định dạng mới. Chưa thử quy trình trên D1 đang phục vụ người học; các kiểm thử tích hợp dùng SQLite và dữ liệu giả.
