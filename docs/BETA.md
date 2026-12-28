# MEW Beta 1 · Bàn giao tài khoản và vận hành

## Chọn đúng môi trường

| Môi trường | Xác thực | Dữ liệu học |
| --- | --- | --- |
| [Mew Languages](https://mew-languages.im-trong-0113.chatgpt.site) | Tài khoản ChatGPT của nền tảng | D1 gắn với chính dự án này |
| Máy chủ riêng với Node 24 | Google, mã email, mật khẩu và khôi phục bằng mã qua Supabase Auth | SQLite trên volume bền vững của máy chủ |
| Phòng Alpha | ChatGPT | D1 riêng của Alpha |

Các nơi này có định danh riêng. Không tự nối hai tài khoản chỉ dựa vào email. Muốn chuyển bài, giữ bản gốc rồi dùng **Hồ sơ học tập → Tải bản sao → Chuyển tiến độ** và xem trước. Bản thu, quyền, mật khẩu và phiên đăng nhập không đi theo tệp. Xem [giới hạn nhập lịch sử thi](EXAM_HISTORY.md). PostgreSQL vẫn là bước diễn tập của [bản hạ tầng](CLOUD.md).

## Kiểm tra quay lại mục học từ bản 24

1. Trong thẻ khách, mở [câu sai Part 5](https://mew-languages.im-trong-0113.chatgpt.site/#exams/mistakes/5) hoặc mục tương ứng trên máy riêng. Bấm Đăng nhập, sau đó bấm Quay lại bài học. Bộ lọc Part 5 vẫn được chọn.
2. Làm lại và hoàn tất đăng nhập trên cùng thẻ trong vòng 30 phút. Kiểm tra ứng dụng trở về đúng mục. Khi bắt đầu đăng nhập từ màn hình làm đề hay lượt học, mở phòng thi hoặc trang buổi học của tài khoản. Tách riêng mã lượt thi và câu trả lời của khách.
3. Trong Hồ sơ, mở Chuyển tiến độ, kiểm tra bản xem trước của khách và hủy. Lịch sử tài khoản phải giữ nguyên. Kiểm tra cả khi hủy Google, đổi tài khoản và khi trình duyệt chặn lưu trữ. Khi thẻ không lưu được địa chỉ, sử dụng Hồ sơ như trước.
4. Chạy `node --test tests/weekly-review.test.mjs tests/self-host-auth.test.mjs tests/beta-users.test.mjs` sau khi dựng dự án để kiểm tra mô phỏng. Việc nhận thư, xác minh Google và cấp quyền quản trị trên máy riêng vẫn cần môi trường thật.

## Đăng nhập Google và khôi phục mật khẩu trên máy chủ riêng

1. Chuẩn bị một tên miền HTTPS cho Node và dự án Supabase dùng riêng cho Beta. Sao lưu SQLite trước khi nâng cấp. Chạy `npm ci` với Node 24 và Python 3.
2. Trong [Supabase](https://supabase.com/dashboard), mở **Authentication → URL Configuration**, đặt Site URL bằng địa chỉ gốc MEW và thêm chính xác `https://hoc.example.org/auth/callback` vào Redirect URLs. Đổi tên miền ví dụ thành địa chỉ thật.
3. Ở [Google Cloud](https://console.cloud.google.com/auth/clients), tạo OAuth client loại Web application. Đặt Authorized JavaScript origins là địa chỉ gốc MEW. Dán URL callback do Supabase hiển thị vào Authorized redirect URIs của Google, thường là `https://<project-ref>.supabase.co/auth/v1/callback`. Bật Google trong Supabase, nhập Client ID và Client Secret trực tiếp ở đó. Nếu Google còn ở chế độ thử, thêm tài khoản thử trên trang Audience.
4. Bật Email, cho phép đăng ký và bật Confirm email. Đặt [mẫu đăng nhập](../emails/signin.html) cho Confirm signup và Magic Link, [mẫu khôi phục](../emails/recovery.html) cho Reset password. Giữ biến `{{ .Token }}` để gửi mã. Bật SMTP tùy chỉnh cho học viên ngoài nhóm dự án, xác thực tên miền gửi thư, kiểm tra hộp thư đến, spam và nhật ký nhà cung cấp.
5. Tạo `.env.beta` chỉ trên máy chủ, giới hạn quyền đọc cho người vận hành. Không đưa thông tin SMTP, Google Client Secret, service_role hay mật khẩu người dùng vào MEW. Ví dụ dưới đây chỉ liệt kê cấu hình cần thiết.

```dotenv
PUBLIC_ORIGIN=https://hoc.example.org
SUPABASE_URL=https://PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
MEW_GOOGLE_AUTH=1
MEW_ADMIN_NAMESPACE=
MEW_MEMBERSHIPS=0
```

6. `npm run check:auth` đọc cài đặt công khai, không gửi thư. Lần đầu có thể báo thiếu mã quản trị. Kiểm tra hai URL chuyển hướng được in ra. Nếu Google chưa sẵn sàng, dùng `MEW_GOOGLE_AUTH=0` để ẩn nút trên bản Node.
7. Dùng lệnh dưới đây sau khi điền cấu hình. Đặt reverse proxy HTTPS trước `127.0.0.1:8800`, giữ nguyên Origin và không ghi chuỗi truy vấn callback, cookie hay thân yêu cầu vào log. Không chạy staging khác cùng cổng. Nếu nâng bản Node đã có dữ liệu, gắn đúng volume cũ sau khi thử phục hồi. Tên dự án Compose mới mặc định tạo volume mới.

```sh
docker compose --env-file .env.beta -p mew-beta -f compose.yaml -f compose.beta.yaml up -d --build --wait
curl -fsS http://127.0.0.1:8800/healthz
```

Không dùng Docker thì chạy `npm run build` rồi `node --env-file=.env.beta scripts/dev.mjs`, mặc định cổng 8000. Duy trì thư mục `.local` khi cập nhật. Chỉ chạy một máy ghi vào SQLite. Lưu ý `npm start` đọc `.env` của bản trước.

## Quản trị viên đầu tiên

- Chính chủ đăng nhập và mở **Hồ sơ → Tổng quan tài khoản → Mã tài khoản MEW**. Chỉ gửi mã này cho người vận hành đã xác minh. Mã thay đổi theo từng môi trường.
- Đặt `MEW_ADMIN_NAMESPACE` bằng mã tài khoản đó trong biến máy chủ của đúng môi trường. Với Node, khởi động lại dịch vụ hoặc chạy lại lệnh Compose. Không có quyền mặc định cho người đăng ký đầu tiên. Không lưu mã quản trị trên GitHub.
- Chủ quản trị vào **Tổng quan tài khoản → Quản lý người dùng** hoặc `/#users`. Tìm theo đầu mã, lọc trạng thái, mở chi tiết và xem số nhóm tiến độ, lượt thi, AI, nhật ký. Thử khóa rồi mở lại một tài khoản giả. Cần xác nhận trước thao tác. Người soạn, người duyệt và chủ được bảo vệ khỏi thao tác khóa qua trang này.
- Tạm khóa ngăn các API cá nhân của MEW. Phiên Node của tài khoản đó bị thu hồi ngay trong giao dịch. Bản ChatGPT chặn truy cập dữ liệu MEW, không thay đổi phiên hoặc mật khẩu tài khoản nền tảng. Khách vẫn học nội dung công khai được.
- Khi bật `MEW_MEMBERSHIPS=1`, chủ có thể cấp hoặc thu hồi Plus theo thời hạn. Không tự tính tiền. Dùng `/#overview` để xem quyền, không cấp quyền qua giao diện công khai.

## Dữ liệu và kiểm thử

Áp dụng migration đến `drizzle/0010_account_access.sql` theo thứ tự. Bản Node tự áp dụng. Không chép dữ liệu từ Alpha vào database công khai. Hai bảng mới của MEW lưu trạng thái và lịch sử thay đổi.

```mermaid
erDiagram
    learners ||--o| account_access : "trạng thái"
    learners ||--o{ access_events : "tác động"
    learners ||--o{ progress : "tiến độ"
    learners ||--o| memberships : "gói học"
    memberships {
      text learner_id PK
      int revision
      int expires_at
    }
    account_access {
      text learner_id PK,FK
      text provider
      text email_hint
      int last_seen
      int suspended
      int revision
      text change_id UK
    }
    access_events {
      text learner_id PK,FK
      int revision PK
      text actor
      text action
      text reason
      int created_at
    }
```

`POST /api/admin/users` chỉ dành cho chủ với phiên hợp lệ, Origin trùng khớp, JSON và `X-Mochi-Learner` của chính chủ. `list` nhận `q`, `filter` và `offset` theo bội số 20. `detail` dùng `code`. `suspend` và `resume` yêu cầu thêm `revision` và `reason`. Lỗi 409 yêu cầu đọc lại dữ liệu. Không trả toàn bộ email, nội dung bài làm hay mã phiên. MEW lưu gợi ý email đã che bớt và cập nhật lần mở gần nhất theo khoảng 15 phút. Học viên cũ có thể chưa có gợi ý cho đến lần đăng nhập mới.

Kiểm tra trước khi mời học viên thực tế

- `npm run format:check`, `npm run verify`, `npm run check:postgres` và `npm run check:scale` dùng dữ liệu giả. Kiểm thử Supabase dùng phản hồi mô phỏng.
- Dùng hai tài khoản thử khác nhau. Đăng nhập Google, đăng xuất, thử mã email, quên mật khẩu, thử sai mã rồi đổi mật khẩu. Kiểm tra phiên MEW cũ trên thiết bị thứ hai hết hiệu lực. Không gửi OTP cho người hỗ trợ.
- Kiểm tra riêng việc chuyển hướng qua Google, nhận thư thực qua SMTP, thời gian nhận thư, khôi phục dữ liệu sau khi khởi động lại, phân quyền và lịch sử quản trị. Lệnh kiểm tra cài đặt không chứng minh email đã tới hộp thư.

Tài liệu nhà cung cấp · [Google OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Cấu hình SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Mẫu OTP](https://supabase.com/docs/guides/auth/auth-email-templates)
