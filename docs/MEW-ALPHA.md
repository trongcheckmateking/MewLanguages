# MEW 1.0 · Alpha cho chủ dự án

Bản ngày 16/12/2026 chạy trên môi trường riêng. Nhánh `development/mew-1.0` dùng cơ sở dữ liệu riêng với nhánh `main`. Quyền mở website do máy chủ quản lý. Chỉ chủ dự án được thử trong giai đoạn này. Chưa có lời mời thử nghiệm hay dữ liệu tài khoản từ website công khai.

## Thử học trong năm phút

1. Mở `/#chess`, chọn **Cách đi của 6 quân cờ**. Chọn sai một nước để đọc giải thích và làm tiếp đến thế thứ hai.
2. Về trang chủ, vào phòng tiếng Nhật xem lộ trình rồi tải lại trang. Trở về trang chủ và bấm **Học tiếp**. Bàn cờ mở đúng vị trí vừa làm. Chỉ xem một phòng khác sẽ không thay đổi bài đang học.
3. Hoàn tất sáu thế và ôn riêng câu sai. Kết quả ôn một câu được tách khỏi điểm tốt nhất của lượt đủ sáu thế.
4. Vào `/#quick`, đánh dấu **Đọc giữa những dòng chữ**. Mở `/#saved` để tìm lại bài và nghe ví dụ. Tiếng đọc phụ thuộc giọng có trên thiết bị.
5. Mở `/#activity` xem tối đa 16 bài gần nhất. Dùng `/#report` nếu gặp lỗi. Có thể tự chọn gửi kèm thời gian mở ứng dụng. Tránh nhập thông tin cá nhân.

## Thử Gia sư Mew

1. Mở `/#mentor/aptis`. Chọn A2, ưu tiên **Nói** và đặt 15 phút mỗi ngày. Lịch gồm ba việc. Mở bài luyện nói, xem mục tiêu trước khi thu âm.
2. Vào `/#quick/aptis`, làm một câu A2 rồi bấm **Hỏi Mew về câu này**. Mew hiển thị lựa chọn của bạn, đáp án và lời giải. Chọn **Quay lại bài luyện** để làm tiếp.
3. Đánh dấu việc đã xong, ghi chú và mở lại trang. Các môn có ghi chú riêng, thời lượng hằng ngày dùng chung. Khi chuyển dữ liệu, chế độ hợp nhất giữ ưu tiên và ghi chú đã có, ghép các việc đã đánh dấu trong 31 ngày có dữ liệu gần nhất.
4. Mở `/#overview` sau khi đăng nhập. Kiểm tra lần lưu gần nhất và dung lượng phần tiến độ. Con số này không bao gồm học liệu, bản thu, tệp sao lưu hay chi phí lưu trữ của hệ quản trị dữ liệu.

Mew chọn bài từ kết quả gần đây, câu sai và lịch ôn theo quy tắc trên thiết bị. Hỏi AI bằng văn bản là tùy chọn có hạn mức khi tự triển khai. Xem [API và cách bật quyền quản trị](API.md#gia-sư-mew-và-hạn-mức).

## Học liệu mới

Học nhanh gồm 24 bài với 104 câu và thế cờ. Mở `/#quick` rồi lọc theo môn. Các bài dưới đây là điểm bắt đầu để thử từng dạng.

| Nội dung | Đường dẫn | Mục tiêu |
| --- | --- | --- |
| TOEIC 0–200 | `/#sprint/office` | Hiểu hướng dẫn trong ngày đầu đi làm |
| Aptis B1 | `/#sprint/club` | Hiểu một lời mời cuối tuần |
| Aptis C1 | `/#sprint/nuance` | Nhận ra hàm ý trong văn bản |
| HSK 1 | `/#sprint/cafe` | Hẹn bạn ở quán trà |
| JLPT N5 | `/#sprint/tokyo` | Một buổi sáng tại Tokyo |
| Cờ vua | `/#sprint/pieces` | Sáu bài về đường đi của quân |
| Cờ vua | `/#sprint/capture` | Năm bài bắt quân trong một nước |

Năm bài ngoại ngữ trên có năm câu mỗi bài. Mười bảy bài mới có bốn câu mỗi bài. Tổng cộng có 93 câu ngoại ngữ do MEW biên soạn, kèm lời giải. Đây là các bài tập ngắn để tự học.

| Bộ lọc | Mốc có bài nhanh |
| --- | --- |
| `/#quick/toeic` | 0–200, 200–400, 400–600, 600–800, 800–990 |
| `/#quick/aptis` | A1, A2, B1, B2, C1 |
| `/#quick/hsk` | HSK 1 đến 6 và một nhóm nâng cao 7–9 |
| `/#quick/jlpt` | N5, N4, N3, N2, N1 |
| `/#quick/chess` | Cách di chuyển và bắt quân |

Lộ trình `/#plan/aptis` có thêm ba bài C1 về đọc báo cáo, thương lượng và nhận biết lời phê bình kín đáo. Mỗi bài có năm từ trong ngữ cảnh, phần luyện kỹ năng và bảy câu kiểm tra. Điểm luyện tập chỉ dùng cho tự học.

## Bàn cờ tập luyện

Vào `/#board`, chọn **Máy · Dễ**, **Máy · Tập trung** hoặc **Hai người** trên cùng thiết bị. Chọn tốt e2 và chạm e4. Tải lại để kiểm tra biên bản, thử **Gợi ý**, **Đi lại** và **Xoay bàn**. Máy dùng thuật toán đơn giản chạy trên thiết bị. Chưa có đấu trực tuyến hoặc Stockfish.

MEW tự lưu một ván. Hợp nhất tiến độ ưu tiên ván đã có vì không thể ghép hai chuỗi nước đi. Chọn **Dùng bản nhập** nếu muốn phục hồi ván từ tệp. Các luật luyện tập tự xử hòa khi lặp thế ba lần, đủ 50 nước mỗi bên không đi tốt hoặc bắt quân, hoặc không đủ quân chiếu hết. Mỗi ván giới hạn 500 lượt đơn.

## Chuyển tiến độ

Trong **Hồ sơ học tập** của bản cũ, chọn **Tải bản sao**. Giữ tệp `mew-languages.json` ở nơi riêng tư. Trên Alpha, mở **Cài đặt → Chuyển tiến độ** (`/#transfer`). Người dùng có thể thử với bộ dữ liệu minh họa của An mà không gửi bài lên máy chủ.

1. Chọn tệp JSON tối đa 16 MB hoặc kéo thả một tệp. Khi có dữ liệu học thử trong tab hoặc dữ liệu cũ tương thích trên cùng thiết bị và tên miền, công cụ cũng cho chọn các nguồn này.
2. So sánh ba cột **Hiện tại**, **Bản nhập**, **Sau khi nhập**. Chọn riêng cho mỗi nhóm. Có thể bỏ qua nhóm không hợp lệ. Nhóm trùng khớp không tạo lần ghi mới.
3. **Hợp nhất** ưu tiên bản nháp và lịch ôn hiện có. Các bài theo cấp độ lấy điểm tốt nhất. Lịch sử đề thi được gộp theo mã lượt, máy chủ tính lại điểm TOEIC từ đáp án. HSK lấy số lần viết lớn hơn và số lỗi ít hơn. Cờ vua giữ lượt gần đây và điểm tốt nhất.
4. **Giữ hiện tại** bỏ qua nhóm đã chọn. **Dùng bản nhập** thay toàn bộ nhóm, kể cả những mục chỉ có trên tài khoản. Đọc tóm tắt, xác nhận tệp của mình rồi bấm **Xác nhận nhập**.
5. Muốn quay lại, mở `/#transfer` và chọn **Hoàn tác lần nhập**. Bản sao chỉ lưu các nhóm đã thay đổi, tối đa một lần nhập gần nhất. Khi có bài mới trong bất kỳ nhóm vừa nhập nào, MEW khóa hoàn tác để tránh mất bài. Có thể tải bản sao cũ nếu các nhóm trước đó có nội dung. Hãy tải trước khi nhập lần nữa vì bản sao mới sẽ thay bản trước.

Tệp JSON chỉ mang tiến độ học. Công cụ này không liên kết danh tính, chuyển mật khẩu, chuyển góp ý, bản thu hoặc các bài lưu riêng theo trình duyệt. Người học kiểm soát tệp đầu vào. MEW không thể chứng minh tài khoản nguồn chỉ bằng tệp JSON. Tệp được kiểm tra tại máy, tài khoản đích phải đăng nhập và xác nhận mới ghi thay đổi.

## Dữ liệu và quyền riêng tư

Bản Alpha dùng danh tính ChatGPT và D1. Bản ghi âm vẫn nằm trên thiết bị, gắn với trình duyệt và tên miền. Giữ nguyên dữ liệu của trang cũ nếu cần nghe lại. Chưa có đồng bộ Google Drive. Tính năng chấm bằng AI cần cấu hình khóa máy chủ và ngân sách riêng. Alpha chưa bật dịch vụ này.

`progress` lưu thêm `kind=mentor` cho ghi chú, ưu tiên và việc đã đánh dấu, cùng `kind=chess` cho ván cờ. Không cần tạo bảng mới. `ai_usage.owner` dùng mã người học do máy chủ tạo. Đây là liên kết logic theo ngày, không có khóa ngoại trong [mã SQL](../drizzle/0001_ai_usage.sql).

`progress` lưu `kind=journey` với danh sách gần đây, bài đã lưu và lượt làm. Cập nhật theo `revision` như các loại tiến độ khác. Có thể xem quy tắc kiểm tra trong [journey.mjs](../dist/client/journey.mjs). Phần góp ý lưu riêng tại [migration 0002](../drizzle/0002_alpha_reports.sql).

```mermaid
erDiagram
    learners ||--o{ progress : saves
    learners ||--o{ learner_reports : writes
    learners ||..o{ ai_usage : consumes
    ai_usage {
        TEXT day PK
        TEXT owner PK
        INTEGER calls
    }
    learners ||--o| progress_transfers : owns
    progress_transfers ||--|{ progress_snapshots : contains
    progress_transfers {
        TEXT learner_id PK,FK
        TEXT transfer_id UK
        INTEGER created_at
    }
    progress_snapshots {
        TEXT learner_id PK,FK
        TEXT kind PK
        INTEGER after_revision
        TEXT previous_content
    }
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

[Migration 0003](../drizzle/0003_progress_transfers.sql) bổ sung hai bảng khôi phục. Các kiểm thử dùng cơ sở dữ liệu SQLite tạm thời. Chúng bao gồm lỗi giữa chừng, thay đổi từ tab khác, quyền truy cập bản sao, nhập đồng thời, dữ liệu lỗi và hoàn tác.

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

Kế hoạch tự triển khai sau này gồm Next.js với TypeScript, FastAPI và PostgreSQL. Nếu liên kết trực tiếp các tài khoản trong tương lai, cần xác minh quyền truy cập cả hai tài khoản. Không tự động nối hai tài khoản chỉ vì trùng email. Đồng bộ bản thu lên Drive sẽ cần người học chủ động cho phép.
