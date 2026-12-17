# Quy ước commit của dự án MEW

Khi thực hiện công việc cho Trọng và đẩy mã lên GitHub, đặt tiêu đề từng commit theo mẫu `[Trong] <mô tả công việc đã làm>`. Dùng tiếng Việt và ghi cụ thể phần đã thay đổi.

Ví dụ `[Trong] Thêm bài ghép câu và lưu lịch ôn theo cấp độ`.

## Nhánh làm việc

Mặc định kiểm thử rồi cập nhật trực tiếp nhánh `main` cho các thay đổi tiếp theo của MEW, trừ khi Trọng yêu cầu nhánh khác. Push mã nguồn không đồng nghĩa với triển khai website hoặc chuyển dữ liệu người học. Giữ riêng cấu hình môi trường và không đưa bản ghi cá nhân hay bí mật lên GitHub.

## Cấu trúc và định dạng

Xem [bản đồ mã nguồn](docs/CAU-TRUC-MA.md). Đặt mã mới gần tính năng liên quan,
dùng hai dấu cách để thụt lề, và chạy `npm run format:check` cùng `npm run verify`
trước khi cập nhật main. Không sửa file sinh tự động để thay đổi hành vi.
