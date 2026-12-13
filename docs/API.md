# API của Mew Languages

Mọi đường dẫn đều tương đối với tên miền đang chạy. API yêu cầu JSON với `Content-Type: application/json` và `Origin` cùng nguồn khi ghi. Phản hồi riêng tư dùng `Cache-Control: private, no-store`. Trình duyệt nhận cookie từ máy chủ xác thực. Các endpoint không nhận ID người học để chọn chủ dữ liệu.

## Hồ sơ và đồng bộ

| Phương thức | Đường dẫn | Dữ liệu | Kết quả |
| --- | --- | --- | --- |
| GET | `/api/me` | Cookie hiện tại | Khách nhận `signedIn=false`. Tài khoản nhận `namespace` và `docs`. Node trả thêm `provider` và `ai` |
| PUT | `/api/progress/{kind}` | `revision` và `data` cùng header `X-Mochi-Learner` bằng namespace của phiên | Phiên bản mới hoặc HTTP 409 nếu có thay đổi khác |
| POST | `/api/grade` | Bài làm theo bảng bên dưới | Điểm và dữ liệu giải thích |
| POST | `/api/grade/ai` | Bài làm, chấp thuận, cookie, `X-Mochi-Learner` | Nhận xét AI của bản Node có cấu hình |

Ví dụ lần đầu lưu lộ trình qua `PUT /api/progress/plan`.

```json
{
  "revision": 0,
  "data": {"name":"An","track":"hsk","path":"t600","levels":{"aptis":"b2","hsk":"1","jlpt":"n4"},"minutes":30}
}
```

Lần lưu tiếp theo sử dụng `revision` nhận được từ lần trước. Có thể gửi lại nội dung y hệt khi mất phản hồi. Nếu nhận 409, phía máy chủ trả dữ liệu hiện tại và phiên bản của nó. Ứng dụng ngừng ghi để tránh mất bài, cho phép tải bản sao trước khi tải lại. Các kiểu dữ liệu và quan hệ có trong [ERD](THIET_KE.md).

| kind | Giới hạn nội dung UTF-8 | Điều kiện |
| --- | ---: | --- |
| plan | 12.000 byte | Tên tối đa 40 ký tự. `track` thuộc toeic, aptis, hsk, jlpt. `path` thuộc t0, t200, t400, t600, t800. Thời lượng 15, 30 hoặc 45 phút |
| study | 500.000 byte | Ngày bắt đầu, nhật ký, từ, bài kỹ năng, bản nháp, lịch ôn |
| exams | 1.200.000 byte | Bài hiện tại, danh sách lịch sử, sổ sai và ghi chú |
| dictation | 1.200.000 byte | Tối đa 620 mục gồm bài nghe và tùy chỉnh |
| feedback | 1.400.000 byte | Tối đa 650 mục, thang điểm luyện tập từ 0 đến 100 |
| languages | 460.000 byte | Mã bài có trong danh mục. Mỗi bài có thể có `draft` tối đa 3.000 ký tự, `sentences` cho 5 từ, mỗi câu tối đa 350 ký tự, `done` kiểu boolean, `best` từ 0 tới 7, `last` gồm 7 lựa chọn từ 0 tới 2 |
| aptis | 460.000 byte | Cờ ôn như `short-0` kiểu boolean. Bài viết từ `club-0` tới `club-39` tối đa 2.500 ký tự mỗi bài |

`levels` lưu từng cấp riêng. Aptis dùng `a1`, `a2`, `b1`, `b2`, HSK dùng chuỗi `1` đến `6` và `7-9`, JLPT dùng `n5` đến `n1`. API vẫn nhận các khóa lộ trình cũ và giữ tên header `X-Mochi-Learner` để tương thích với phiên bản trước.

## Chấm bài theo đáp án và tiêu chí

Gửi một trong các cấu trúc sau đến `POST /api/grade`. Vị trí bài và đáp án đếm từ 0. API lấy đáp án từ học liệu đi kèm. Khách được chấm bài. Ứng dụng lưu kết quả qua luồng đồng bộ riêng sau khi đăng nhập.

| kind | Trường bắt buộc | Cách tính |
| --- | --- | --- |
| `unit` | `id`, `answers` | Bảy lựa chọn từ 0 tới 2 theo thứ tự, trả `correct`, phần trăm `score` và `checks` chứa đáp án và giải thích từng câu |
| `listening`, `reading` | `index`, `choice` | Trả `answer`, `explanation`, `score` bằng 0 hoặc 100 |
| `exam` | `ids`, `answers` | Tối đa 200 ID duy nhất, trả `correct`, `wrong`, `blank`, `byPart` và % đúng |
| `dictation` | `index`, `source` bằng vocab hoặc listening, `text` | Đối chiếu chuỗi từ, trả số lỗi, danh sách từ thiếu, thừa hoặc thay thế. Giao diện chép chính tả chạy cùng thuật toán tại máy |
| `vocab` | `index`, `text` | Từ đích, số từ, chữ hoa và dấu câu |
| `writing` | `index`, `text` | Độ dài, nhóm từ khóa, độ đa dạng từ, dấu câu và xuống đoạn theo bài |
| `speaking` | `index`, `text` | Dùng lời người học nhập lại. Hai bài đọc to đối chiếu lời mẫu, bài khác kiểm tra dấu hiệu nội dung |

Ví dụ chấm bài HSK 1 bằng `POST /api/grade`.

```json
{"kind":"unit","id":"h1","answers":[0,2,0,1,1,2,1]}
```

Điểm trắc nghiệm do máy chủ tính lại từ đáp án của bài. Khi không kết nối được, trình duyệt có thể chấm cùng bộ câu hỏi ngoại tuyến sau khi tải trang. Phần nói và viết trong bài theo cấp và chủ đề câu lạc bộ dùng tự đối chiếu. API AI của bản tự triển khai phục vụ các bài Nói và Viết TOEIC.

Ví dụ thực hiện trong một ứng dụng web cùng nguồn bằng JavaScript.

```js
const response = await fetch('/api/grade', {
  method: 'POST',
  headers: {'Content-Type':'application/json'},
  body: JSON.stringify({
    kind: 'exam',
    ids: ['p1-01_1', 'p1-02_1'],
    answers: {'p1-01_1': 1}
  })
});
const result = await response.json();
```

Kết quả gồm 1 câu đúng, 1 câu trống, 0 câu sai và 50%. Các bài luyện dùng thang tự học. Phần trắc nghiệm có thể làm khi máy chủ chấm gián đoạn nếu học liệu đã tải được.

## Chấm AI khi tự triển khai

Đăng nhập trước, kiểm tra `ai=true` từ `GET /api/me` và lấy namespace của phiên. Chỉ gửi bài sau khi người học chủ động chọn chấm bằng AI.

```json
{
  "kind": "writing",
  "index": 0,
  "text": "We need to submit the report before Friday's deadline.",
  "consent": true
}
```

- `kind=writing` và `kind=vocab` nhận `text` có tối đa 12.000 ký tự.
- `kind=speaking` nhận `audio` là base64 của WAV PCM 16 bit mono 16 kHz trong 1–180 giây. Trình duyệt chuyển bản thu bằng Web Audio trước khi gửi. Máy chủ kiểm tra cấu trúc WAV, giới hạn toàn bộ yêu cầu 7.750.000 byte.
- Máy chủ tự chọn đề theo ID, gọi mô hình và kiểm tra đủ bốn tiêu chí. Mỗi tiêu chí gồm `label`, `points` từ 0 đến 5, `evidence` và `advice`. Tổng điểm luyện tập là tổng bốn mục nhân 5. `revision` trong nhận xét AI là cách diễn đạt gợi ý, `next` là bài luyện tiếp theo.
- Bài nói đánh giá đáp ứng đề, độ rõ khi phát âm, nhịp và ngữ điệu, từ vựng và ngữ pháp. Bài viết đánh giá đáp ứng đề, ngữ pháp, từ vựng và liên kết. Đặt câu đánh giá từ đích, ngữ pháp, tính tự nhiên và ngữ cảnh.
- Tối đa một bài AI đang xử lý trên mỗi tài khoản, 5 bài cùng lúc trên mỗi tiến trình. Mặc định 10 lượt/người/ngày và 100 lượt toàn hệ thống/ngày UTC. Lượt gửi đến mô hình vẫn được tính nếu nhà cung cấp trả lỗi. Hạn mức là số yêu cầu, không bảo đảm một mức phí cố định.

## Xác thực trên máy chủ Node

| Phương thức và đường dẫn | Nội dung gửi | Xử lý |
| --- | --- | --- |
| POST `/auth/google` | `{}` | Nhận URL Google thông qua Supabase và cookie PKCE ngắn hạn |
| GET `/auth/callback` | `code` trên URL và cookie PKCE | Đổi mã một lần, lập phiên và về Hồ sơ |
| POST `/auth/email` | `email` | Gửi OTP đăng nhập hoặc tạo tài khoản |
| POST `/auth/verify` | `email, token` | Kiểm tra OTP và lập phiên |
| POST `/auth/password` | `email, password` | Đăng nhập bằng mật khẩu |
| POST `/auth/recover` | `email` | Yêu cầu Supabase gửi mã khôi phục. Phản hồi chung giúp giữ riêng tư trạng thái tài khoản |
| POST `/auth/reset` | `email, token, password` | Xác nhận mã loại recovery, đổi mật khẩu, thu hồi phiên |
| POST `/auth/logout` | `{}` | Hủy phiên và xóa cookie |

Mã gồm 6–10 chữ số. Mật khẩu dài 12–128 ký tự. Khi chạy Sites, dùng đường dẫn đăng nhập và đăng xuất do nền tảng cung cấp. Việc khôi phục mật khẩu thuộc nhà cung cấp tài khoản.

## Mã lỗi

| HTTP | Cách xử lý |
| --- | --- |
| 400, 413, 422 | Sửa đầu vào, giảm kích thước, hoặc yêu cầu mã mới khi mật khẩu bị từ chối |
| 401 | Đăng nhập lại hoặc kiểm tra mã |
| 403 | Kiểm tra nguồn gửi, phiên và namespace |
| 404, 405 | Kiểm tra đường dẫn và phương thức |
| 409 | Có phiên bản khác. Giữ bản sao trước khi tải lại |
| 429 | Chờ lượt đang chạy kết thúc hoặc đợi hạn mức được làm mới |
| 500, 502, 503 | Kiểm tra trạng thái ứng dụng, DB và cấu hình dịch vụ bên ngoài |
