# MEW Alpha v14 · Dữ liệu, gói học và vận hành thử

**Quyết định hiện tại**. Giữ chương trình học cơ bản, luyện đề và lưu tiến độ miễn phí. Quyền Plus có thời hạn do quản trị viên cấp để thử hạn mức AI và sao lưu bản thu. Tất cả tùy chọn mới về gói, kho âm thanh và ghi số liệu đều tắt mặc định. Chưa thu tiền, chưa tự gia hạn và chưa kết nối cổng thanh toán.

Bản Git dùng Node + SQLite khi tự chạy hoặc Worker + D1 khi triển khai theo môi trường tương ứng. Supabase Auth xử lý danh tính cho bản Node. Tạo một dự án Supabase Auth chưa chuyển tiến độ sang PostgreSQL. Chưa cần thuê thêm máy chỉ vì có nhiều tài khoản đăng ký. Hãy đo giờ cao điểm, độ trễ ghi điểm, dung lượng, chi phí AI và thời gian phục hồi trước khi quyết định.

## 1. Sơ đồ dữ liệu và nâng cấp

```mermaid
erDiagram
    learners ||--o{ progress : "lưu theo nhóm"
    learners ||--o{ exam_attempts : "nộp bài"
    learners ||--o| memberships : "quyền hiện tại"
    learners ||--o{ membership_events : "lịch sử thay đổi"
    learners ||--o| progress_transfers : "lần nhập gần nhất"
    progress_transfers ||--o{ progress_snapshots : "bản trước nhập"
    progress_transfers ||--o{ exam_attempt_snapshots : "bài thi trước nhập"
    learners {
      text learner_id PK
      text namespace UK
      integer created_at
    }
    progress {
      text learner_id PK,FK
      text kind PK
      integer revision
      text content
      integer updated_at
    }
    exam_attempts {
      text learner_id PK,FK
      text attempt_id PK
      integer position
      text content
    }
    memberships {
      text learner_id PK,FK
      integer revision
      integer expires_at
      text change_id UK
    }
    membership_events {
      text learner_id PK,FK
      integer revision PK
      text actor
      text action
      integer expires_at
      integer created_at
    }
```

`learner_id` được băm từ danh tính do máy chủ xác thực. `namespace` là mã nhận diện tài khoản, không cấp quyền đăng nhập. `ai_usage` cộng lượt theo ngày UTC và chủ thể, gồm cả các lượt gọi nhà cung cấp thất bại được ghi riêng. Vì vậy trường `owner` không phải khóa ngoại bắt buộc tới người học. Xem thêm [thiết kế nền](THIET_KE.md) và [lịch sử thi](EXAM_HISTORY.md).

1. Sao lưu và thử phục hồi ở vị trí khác. Kiểm tra đúng môi trường đăng nhập và định danh cũ. Thay nhà cung cấp hoặc URL dự án có thể làm thay đổi khóa học viên.
2. Áp dụng các migration còn thiếu theo thứ tự đến `drizzle/0010_account_access.sql`. Node tự chạy khi khởi động. Với D1, kiểm tra từng tệp trên staging và xác nhận đã có bảng trước khi nâng Worker.
3. Đăng nhập hai tài khoản thử, lưu bài, xem lại lịch sử và thử gỡ quyền. Bản cũ không hiểu dữ liệu thi tách dòng cần bản sao tương thích để quay lui.
4. `GET /api/me?exam=preview` trả lượt gần nhất. Khi đã tải đủ lịch sử và máy chủ hỗ trợ, ứng dụng gửi `PATCH /api/progress/exams` với `revision`, các trường của bài đang học và tối đa 32 lượt mới ở đầu `data.history`. Một yêu cầu lặp sau khi mất phản hồi trả cùng phiên bản. Yêu cầu khác với phiên bản cũ nhận 409. Giữ PUT cho lần lưu đầu, lịch sử cũ hoặc thay đổi thứ tự. Mỗi lần thêm vẫn cần cập nhật vị trí cũ trong SQLite. Lịch sử tích lũy có thể vượt 5 MB. Công cụ nhập cả nhóm thi qua một yêu cầu còn giới hạn 5 MB. Khi đó giữ cơ sở dữ liệu gốc và dùng bản sao cấp máy chủ để phục hồi.

### Diễn tập PostgreSQL

Chạy `npm run check:postgres` trên Node 24. Công cụ tạo SQLite giả và PostgreSQL tạm trong bộ nhớ với PGlite. [Lược đồ staging](../ops/postgres.sql) có sáu bảng đã định kiểu cho học viên, tiến độ, lượt thi, gói, sự kiện và lượt AI. 14 bảng khác được giữ theo dòng JSONB trong `pending_modules` để đối chiếu. Không sao chép phiên đăng nhập, OAuth, giới hạn đăng nhập hay lịch sử migration. Tên bảng lạ, sai cột lõi, sai khóa hoặc schema đích đã tồn tại sẽ làm dừng thử nghiệm.

Trước khi chuyển thật cần hoàn thiện 14 bảng còn lại, thay truy vấn SQLite/D1 bằng adapter PostgreSQL, phân quyền theo vai trò máy chủ, kiểm thử dữ liệu song song, so sánh nội dung và thực tập quay lui. Không đưa schema staging ra API công khai. Chưa có lệnh đổi database đang chạy.

## 2. Quyền quản trị, đăng nhập và gói

Cấu hình đăng nhập theo [README](../README.md). Tách dịch vụ Supabase Auth, URL chuyển hướng, SMTP và khóa AI của staging khỏi môi trường thật. Chỉ lưu bí mật trong cấu hình máy chủ. Không đưa `.env` vào Git, ảnh container hay mã phía trình duyệt.

| Biến máy chủ | Cách dùng |
| --- | --- |
| `MEW_ADMIN_NAMESPACE` | Chủ quản trị đã xác minh. Xem thống kê, cấp hoặc thu hồi gói, hỗ trợ gỡ bài. |
| `MEW_EDITOR_NAMESPACE` | Người soạn và gửi duyệt. Không quản lý tài khoản khác. |
| `MEW_REVIEWER_NAMESPACE` | Khi đặt, chỉ người duyệt độc lập được xuất bản. Cần tài khoản riêng với chủ và biên tập viên. Người đã tham gia soạn hoặc gửi duyệt chính câu đó bị chặn. Khi bỏ trống, chủ quản trị có thể xuất bản như cũ. |
| `MEW_MEMBERSHIPS=1` | Mở quyền học thủ công. Khi tắt, hệ thống dùng hạn mức cơ bản. |
| `MEW_AI_PER_DAY`, `MEW_PLUS_AI_PER_DAY` | Hạn mức cơ bản mặc định 3. Plus mặc định kế thừa cơ bản. Ví dụ thử nghiệm 3 và 10. |
| `MEW_AI_TOTAL_PER_DAY` | Trần chung mặc định 100 lượt mỗi ngày. Đổi gói không đặt lại lượt đã dùng. AI còn cần cấu hình nhà cung cấp. |

Người học vào **Tổng quan tài khoản → Mã tài khoản của bạn**. Chủ quản trị vào **Quản lý quyền học viên**, tra đúng mã, kiểm tra người nhận, chọn 1–365 ngày, xác nhận rồi cấp hoặc thu hồi. Giao diện không yêu cầu email, mật khẩu hay khóa API của học viên. Sau khi thay đổi, người học mở lại tổng quan. Kiểm tra thời hạn bằng đồng hồ cơ sở dữ liệu.

`POST /api/admin/membership` cần phiên hợp lệ, vai trò chủ, Origin trùng khớp, JSON và `X-Mochi-Learner` của người thao tác. `lookup` nhận `namespace` đích. `grant` thêm `revision` và `days`, `revoke` thêm `revision`. Cập nhật và nhật ký dùng cùng giao dịch. Khi gặp 409, đọc trạng thái mới trước khi làm tiếp. Tệp chuyển tiến độ không cấp quyền.

## 3. Bản thu riêng tư

Mặc định bài thu ở thiết bị. Chỉ bật khi có kho riêng dành cho MEW, đã đặt chính sách lưu, hỗ trợ xóa và kiểm tra tài khoản khác không đọc được. Với Worker gắn bucket riêng vào `MEW_VOICE_BUCKET`. Với Node cấu hình đủ `MEW_R2_ACCOUNT`, `MEW_R2_BUCKET`, `MEW_R2_KEY` và `MEW_R2_SECRET`. Khóa chỉ cần quyền đọc và ghi đối tượng trong bucket đó. Không bật truy cập công khai. Chưa kiểm tra với bucket thật.

- Học viên chọn bài ghi trên thiết bị, nghe thử, chọn ô và xác nhận trước khi thay thế hoặc xóa. Không tự tải âm thanh lên. Không đưa hội thoại trực tiếp vào danh sách.
- `GET /api/account/voice/1` đọc ô 1. Có ba ô, tối đa 4 MiB mỗi ô. Chỉ nhận WebM, MP4 và Ogg với kiểm tra chữ ký đầu tệp. Đây chưa phải giải mã đầy đủ âm thanh. `PUT` yêu cầu Plus còn hạn. `DELETE` và tải lại vẫn dùng được sau khi hết hạn nếu kho đang kết nối. Cả hai thao tác thay đổi yêu cầu cùng Origin và `X-Mew-Voice: confirmed`.
- Khóa đối tượng được máy chủ đặt theo `voice/<learner_id>/<ô>`. Không dùng tên tệp, email hay đường dẫn do người học cung cấp. Khi xóa tài khoản cần xóa cả ba đối tượng và xử lý bản lưu theo chính sách. Chưa có tác vụ tự dọn sau khi xóa tài khoản.
- Tệp tiến độ và bản sao SQLite không chứa âm thanh. Dự trù tối đa 12 MiB mỗi tài khoản dùng đủ ba ô, kể cả người từng có Plus và còn lưu bản thu. Theo dõi riêng dung lượng, số yêu cầu và băng thông.

## 4. Chạy thử và kiểm tra tự động

```sh
npm ci
npm run format:check
npm run verify
npm run check:postgres
npm run check:scale
docker compose up --build -d --wait
curl -fsS http://127.0.0.1:8800/healthz
docker compose down
```

Compose mặc định chỉ lắng nghe tại loopback. Node chạy dưới người dùng thường, mã ứng dụng chỉ đọc và dữ liệu nằm trong volume `study`. Bản này chạy thử ở chế độ khách. Muốn kiểm tra đăng nhập hãy dùng cấu hình staging riêng qua biến môi trường của dịch vụ web, domain HTTPS và bộ Supabase thử nghiệm. Không dùng chung volume SQLite giữa nhiều máy chủ ghi dữ liệu. Không dùng tùy chọn xóa volume với dữ liệu cần giữ.

Quy trình GitHub Actions kiểm tra định dạng, kiểm thử, diễn tập PostgreSQL, mô phỏng tài khoản và khởi động Compose tạm trên runner. Kiểm tra HTTP và tạo bản sao thử rồi hủy dữ liệu tạm của runner. Không cấp bí mật hay phát hành lên môi trường thật.

## 5. Sao lưu, phục hồi và cảnh báo

Với bản Node tự chạy, thực hiện bằng tài khoản vận hành trong môi trường có thư mục riêng và đủ chỗ trống. Ví dụ chạy từ gốc dự án trên máy chủ thử với SQLite đã tồn tại.

```sh
umask 077
mkdir -p .local/recovery
snap=$(node scripts/backup.mjs snapshot .local/study.sqlite .local/backups)
node scripts/backup.mjs restore "$snap" ".local/recovery/test-$(date +%s).sqlite"
```

Bản sao dùng SQLite online backup, bỏ phiên và mã OAuth khỏi bản sao, kiểm tra toàn vẹn và khóa ngoại, ghi SHA-256. Lệnh phục hồi kiểm tra lại và chỉ tạo tệp mới. SHA-256 giúp phát hiện lỗi tệp, không thay cho mã hóa hoặc chữ ký. Trước khi phục hồi thật cần dừng ghi, giữ bản hiện tại, kiểm tra lịch sử và đối chiếu quyền Plus phát sinh từ sau mốc sao lưu. Kiểm tra lại phiên đăng nhập, không thay tệp DB khi đang có WAL hoạt động.

Đề xuất đặt lịch hằng ngày và trước mỗi lần nâng cấp, sao chép bản mã hóa ra vị trí độc lập, diễn tập phục hồi hằng tháng. Trong Compose cần xuất bản sao khỏi volume. D1, Supabase Auth và bản thu dùng quy trình sao lưu riêng của từng dịch vụ. Chưa cài lịch hay sao lưu thuê ngoài.

`GET /healthz` trên Node thử đọc bảng mới nhất, trả 200 hoặc 503. `MEW_METRICS=1` ghi JSON chứa mã HTTP, độ trễ và sự kiện `http_alert` cho 5xx hoặc từ 1.500 ms. Không ghi URL, tham số, danh tính hoặc câu trả lời. Cần gắn bộ thu log và kênh trực vận hành nếu muốn nhận thông báo. Đo riêng dịch vụ gửi email, AI, dung lượng đĩa và thời điểm sao lưu thành công cuối cùng.

## 6. Đọc đúng kết quả kiểm thử tải

`npm run check:scale` chạy ba lượt độc lập với 100, 1.000 và 10.000 tài khoản giả. Mỗi lượt chạy tối đa 20 kịch bản đồng thời. Mỗi tài khoản tạo hồ sơ, lưu mục tiêu, gửi hai thay đổi cùng phiên bản và đọc lại. Chỉ một thay đổi được chấp nhận. Kịch bản lớn nhất gồm 50.000 yêu cầu, trong đó 10.000 phản hồi 409 là dự kiến. Kết quả in p95, dung lượng JSON và số byte SQLite.

Đây là bài thử trong tiến trình với SQLite trong bộ nhớ. Nó chưa đo mạng, đĩa, SMTP, D1, giới hạn kết nối, chi phí AI hoặc hàng nghìn người thi cùng lúc. Trước khi mua thêm máy, đo ở staging với đề 200 câu, lịch sử dài, tải âm thanh, chấm bài và lưu cùng giờ. Theo dõi p95 và tỷ lệ lỗi 5xx, dung lượng còn trống, thời gian phục hồi và ngân sách trên mỗi học viên hoạt động. Nâng dịch vụ chạm giới hạn thực tế trước.
