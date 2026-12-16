# MEW 1.0 · Alpha cho chủ dự án

Bản ngày 16/12/2026 chạy trên môi trường riêng. Nhánh `development/mew-1.0` dùng cơ sở dữ liệu riêng với nhánh `main`. Quyền mở website do máy chủ quản lý. Chỉ chủ dự án được thử trong giai đoạn này. Chưa có lời mời thử nghiệm hay dữ liệu tài khoản từ website công khai.

## Thử học trong năm phút

1. Mở `/#chess`, chọn **Cách đi của 6 quân cờ**. Chọn sai một nước để đọc giải thích và làm tiếp đến thế thứ hai.
2. Về trang chủ, vào phòng tiếng Nhật xem lộ trình rồi tải lại trang. Trở về trang chủ và bấm **Học tiếp**. Bàn cờ mở đúng vị trí vừa làm. Chỉ xem một phòng khác sẽ không thay đổi bài đang học.
3. Hoàn tất sáu thế và ôn riêng câu sai. Kết quả ôn một câu được tách khỏi điểm tốt nhất của lượt đủ sáu thế.
4. Vào `/#quick`, đánh dấu **Đọc giữa những dòng chữ**. Mở `/#saved` để tìm lại bài và nghe ví dụ. Tiếng đọc phụ thuộc giọng có trên thiết bị.
5. Mở `/#activity` xem tối đa 16 bài gần nhất. Dùng `/#report` nếu gặp lỗi. Có thể tự chọn gửi kèm thời gian mở ứng dụng. Tránh nhập thông tin cá nhân.

## Học liệu mới

| Nội dung | Đường dẫn | Mục tiêu |
| --- | --- | --- |
| TOEIC 0–200 | `/#sprint/office` | Hiểu hướng dẫn trong ngày đầu đi làm |
| Aptis B1 | `/#sprint/club` | Hiểu một lời mời cuối tuần |
| Aptis C1 | `/#sprint/nuance` | Nhận ra hàm ý trong văn bản |
| HSK 1 | `/#sprint/cafe` | Hẹn bạn ở quán trà |
| JLPT N5 | `/#sprint/tokyo` | Một buổi sáng tại Tokyo |
| Cờ vua | `/#sprint/pieces` | Sáu bài về đường đi của quân |
| Cờ vua | `/#sprint/capture` | Năm bài bắt quân trong một nước |

Năm bài ngoại ngữ có năm câu mỗi bài. Lộ trình `/#plan/aptis` có thêm ba bài C1 về đọc báo cáo, thương lượng và nhận biết lời phê bình kín đáo. Mỗi bài có năm từ trong ngữ cảnh, phần luyện kỹ năng và bảy câu kiểm tra. Điểm luyện tập chỉ dùng cho tự học.

Bàn cờ minh họa từng quy tắc bằng một số quân được chọn. Chưa có ván đấu đầy đủ, ghép đối thủ hay phân tích bằng Stockfish.

## Dữ liệu và quyền riêng tư

Bản Alpha dùng danh tính ChatGPT và D1. Bản ghi âm vẫn nằm trên thiết bị, gắn với trình duyệt và tên miền. Giữ nguyên dữ liệu của trang cũ nếu cần nghe lại. Chưa có đồng bộ Google Drive. Tính năng chấm bằng AI cần cấu hình khóa máy chủ và ngân sách riêng. Alpha chưa bật dịch vụ này.

`progress` lưu `kind=journey` với danh sách gần đây, bài đã lưu và lượt làm. Cập nhật theo `revision` như các loại tiến độ khác. Có thể xem quy tắc kiểm tra trong [journey.mjs](../dist/client/journey.mjs). Phần góp ý lưu riêng tại [migration 0002](../drizzle/0002_alpha_reports.sql).

```mermaid
erDiagram
    learners ||--o{ progress : saves
    learners ||--o{ learner_reports : writes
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
        INTEGER created_at
    }
```

`GET /api/reports` chỉ lấy mười góp ý mới nhất của chính người gửi. `POST /api/reports` nhận tối đa 20 góp ý mới mỗi tài khoản trong 24 giờ liên tiếp. [Tài liệu API](API.md) mô tả dữ liệu, xác thực và trường hợp gửi lại.

## Chạy và kiểm tra

Dùng Node.js 22.13 trở lên. Chạy tại thư mục gốc.

```sh
npm ci
npm test
npm run dev
```

`npm test` tạo lại học liệu chữ Hán và gói Worker trước khi chạy kiểm thử. Bản chạy cục bộ dùng Node.js và SQLite. Khi tự triển khai có thể cấu hình Supabase Auth theo [README](../README.md). Cần đặt khóa bí mật ở máy chủ và giữ riêng từng môi trường.

Trước khi mở cho nhiều người, kiểm tra lại việc lưu từ hai thiết bị, thử sao lưu và phục hồi, kiểm tra xung đột tiến độ và đánh giá quyền truy cập bằng các tài khoản thử riêng.

## Các giai đoạn kế tiếp

- **Development và Alpha** dành cho phát triển và kiểm tra của chủ dự án. Giữ bản công khai ổn định.
- **Closed Beta** dự kiến dành cho 10–30 người sau khi chủ dự án duyệt việc mời. Cần bản sao lưu, phương án quay lại phiên bản trước và đầu mối tiếp nhận sự cố.
- **Open Beta** mở rộng sau khi theo dõi lỗi, chi phí và khả năng phục hồi dữ liệu.
- **Production** chỉ chuyển sau khi kiểm tra đăng nhập, đồng bộ, giới hạn dịch vụ và thử khôi phục thành công.

Kế hoạch tự triển khai sau này gồm Next.js với TypeScript, FastAPI và PostgreSQL. Khi chuyển tiến độ, xác minh quyền truy cập cả hai tài khoản, cho xem trước dữ liệu, sao lưu trước khi nhập và hỗ trợ hoàn tác. Không tự động nối hai tài khoản chỉ vì trùng email. Đồng bộ bản thu lên Drive sẽ cần người học chủ động cho phép.
