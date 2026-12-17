# API của Mew Languages

Mọi đường dẫn đều tương đối với tên miền đang chạy. API yêu cầu JSON với `Content-Type: application/json` và `Origin` cùng nguồn khi ghi. Phản hồi riêng tư dùng `Cache-Control: private, no-store`. Trình duyệt nhận cookie từ máy chủ xác thực. Các endpoint không nhận ID người học để chọn chủ dữ liệu.

## Hồ sơ và đồng bộ

| Phương thức | Đường dẫn | Dữ liệu | Kết quả |
| --- | --- | --- | --- |
| GET | `/api/me` | Cookie hiện tại | Khách nhận `signedIn=false`. Tài khoản nhận `namespace` và `docs`. Node trả thêm `provider`. `ai=true` khi đã đăng nhập và máy chủ có khóa |
| PUT | `/api/progress/{kind}` | `revision` và `data` cùng header `X-Mochi-Learner` bằng namespace của phiên | Phiên bản mới hoặc HTTP 409 nếu có thay đổi khác |
| GET | `/api/reports` | Phiên đăng nhập và `X-Mochi-Learner` | Tối đa 10 góp ý gần nhất của người gửi |
| POST | `/api/reports` | Phiên đăng nhập, `X-Mochi-Learner` và nội dung góp ý | Mã góp ý hoặc lỗi giới hạn |
| POST | `/api/grade` | Bài làm theo bảng bên dưới | Điểm và dữ liệu giải thích |
| GET | `/api/content?track=toeic&level=t0&offset=0` | Môn, mốc hợp lệ, vị trí bắt đầu tùy chọn | Đến 20 câu đã đăng, gồm đáp án và giải thích dùng để tự luyện, cùng `nextOffset` |
| GET, POST | `/api/admin/content` | Phiên quản trị, `X-Mochi-Learner`. Ghi có thao tác, phiên bản khi sửa và xác nhận khi gửi duyệt | [Nội dung, phiên bản và trạng thái biên tập](ADMIN.md) |
| GET, POST | `/api/community` | Phiên, `X-Mochi-Learner`. Tạo hoặc vào nhóm cần đồng ý và biệt danh | [Nhóm, ngày học, lời cổ vũ và quản lý mã mời](COMMUNITY.md) |
| GET | `/api/account/overview` | Phiên và `X-Mochi-Learner` | Dung lượng tiến độ, lần cập nhật và lượt AI |
| GET | `/api/admin/reports` | Quyền quản trị, bộ lọc trạng thái, con trỏ | Tối đa 15 góp ý |
| POST | `/api/admin/reports` | Quyền quản trị, định danh góp ý, phiên bản, trạng thái | Trạng thái và phiên bản mới |
| GET | `/api/admin/overview` | Phiên quản trị và `X-Mochi-Learner` | Thống kê tổng hợp trong môi trường hiện tại |
| POST | `/api/mentor` | Câu hỏi, mục tiêu, chấp thuận, phiên và `X-Mochi-Learner` | Phản hồi bằng văn bản hoặc lỗi hạn mức |
| POST | `/api/grade/ai` | Bài làm, chấp thuận, cookie, `X-Mochi-Learner` | Nhận xét theo mục tiêu trên Worker hoặc Node đã cấu hình |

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
| curriculum | 26.000 byte | Điểm, số lượt, danh sách lỗi và lượt đang làm theo mốc. [Quy tắc chấm](CURRICULUM.md) |
| workshop | 140.000 byte | Tối đa 1.000 mã câu. Mỗi mã lưu `at` theo mili giây, `v` là phiên bản và `ok` là đúng hay sai. Khi gộp ưu tiên bản mới hơn rồi đến lần trả lời gần nhất. |
| rewards | 64.000 byte | Nhiệm vụ đã nhận theo ngày, tủ đồ, phụ kiện được chọn, ngày chơi, chăm Mew và tùy chọn lời thoại. [Cách tính xu](REWARDS.md) |
| goals | 24.000 byte | Mục tiêu, ngày học, thời lượng và kiểm tra tuần |
| diagnostics | 5.000 byte | Mã mốc, lượt chọn và dữ liệu tạo bài đầu vào theo từng môn |
| mentor | 110.000 byte | Theo từng môn, gồm `focus`, `note` tối đa 180 ký tự và `days` tối đa 31 ngày, mỗi ngày tối đa 12 mục |
| sentences | 48.000 byte | Theo mã cấp độ, lưu thẻ ôn và thứ tự các cụm đã nộp trong lượt kiểm tra hiện tại |
| chess | 8.000 byte | `seat` tùy chọn nhận white hoặc black. Bản cũ mặc định cầm Trắng. `mode` nhận easy, coach hoặc duo. `moves` chứa tối đa 500 nước theo tọa độ như e2e4, a7a8q. `updated` tính bằng mili giây. Máy chủ kiểm tra lại toàn bộ ván |
| journey | 24.000 byte | 16 hoạt động gần nhất, mã bài đã lưu, tiến độ và điểm tốt nhất theo bài. Xem [mô hình dữ liệu](../dist/client/journey.mjs) |
| plan | 12.000 byte | Tên tối đa 40 ký tự. `track` thuộc toeic, aptis, hsk, jlpt. `path` thuộc t0, t200, t400, t600, t800. Thời lượng 15, 30 hoặc 45 phút |
| study | 500.000 byte | Ngày bắt đầu, nhật ký, từ, bài kỹ năng, bản nháp, lịch ôn |
| exams | 1.200.000 byte sau đóng gói | Tối đa 5.000.000 byte JSON đầu vào. Bài dở, lịch sử, sổ sai và ghi chú |
| dictation | 1.200.000 byte | Tối đa 620 mục gồm bài nghe và tùy chỉnh |
| feedback | 1.400.000 byte | Tối đa 650 mục, thang điểm luyện tập từ 0 đến 100 |
| practice | 1.200.000 byte | Theo mã hoạt động. `a21.speaking`, `h1.writing` hay `j5.vocab.0` lưu `text` tối đa 3.000 ký tự và `done`. Bài như `h1.grammar` lưu `answers` đúng độ dài cùng `best` |
| languages | 460.000 byte | Mã bài có trong danh mục. Mỗi bài có thể có `draft` tối đa 3.000 ký tự, `sentences` cho 5 từ, mỗi câu tối đa 350 ký tự, `done` kiểu boolean, `best` từ 0 tới 7, `last` gồm 7 lựa chọn từ 0 tới 2 |
| hsklab | 120.000 byte | `written` lưu số lượt hoàn thành và số lỗi ít nhất theo chữ. `pending` lưu một bài dở mỗi cấp, `history` giữ năm lượt đã nộp gần nhất mỗi cấp. Xem [bộ kiểm tra dữ liệu](../dist/client/hsk-lab-model.mjs) |
| hsk | 1.400.000 byte | Thẻ và lịch ôn `cards`, từ đã lưu `pins`, câu `sentences` tối đa 240 ký tự mỗi từ, `heard`, `grammar`, `cursor`, `daily` và `goal`. Định dạng trong [hsk-model.mjs](../dist/client/hsk-model.mjs) |
| basics | 100.000 byte | Tiến độ nhập môn cho `zh`, `ja`, `en` và câu tự viết, kiểm tra bằng `validBasics` |
| aptis | 460.000 byte | Cờ ôn như `short-0` và kết quả gần nhất `result-short-0` kiểu boolean. Bài viết từ `club-0` tới `club-39` tối đa 2.500 ký tự mỗi bài |

Trong `basics`, các chỉ số bắt đầu từ 0. Mỗi ô bảng âm có khóa dạng `ja-sound-0-45` (ô cuối bảng Hiragana), giá trị boolean. Số ô theo thứ tự nhóm của `ja` là 46, 46, 25, 33, 8. Tương ứng `zh` có 21, 36, 5, 8 và `en` có 26, 12, 8, 24. Các bước `mix`, `word`, `sentence` lưu boolean cho bài 0 đến 17, ví dụ `zh-mix-0`. Khóa `en-draft-0` lưu bản nháp của bài đầu, tối đa 350 đơn vị UTF-16. Tài liệu này dùng cùng quy tắc phân quyền và phiên bản với các mục tiến độ khác. Bản thu âm được lưu ở thiết bị.

Trong `aptis`, chỉ số bắt đầu từ 0. Số mục tối đa theo nhóm là `short` 210, `pairs` 13, `speakers` 17, `long` 59, `gaps` 45, `order` 39, `people` 14, `headings` 11 và `grammar` 28. Tiền tố `recall-` ghi kết quả thẻ ghi nhớ cho tám nhóm Nghe và Đọc, ví dụ `recall-long-58`. Không nhận `recall-grammar-`. Xem đáp án trước không thay đổi trạng thái thẻ. Tiền tố `result-` ghi kết quả tự luyện, `false` biểu thị cần ôn, `true` biểu thị đúng toàn bộ. Bỏ trống khi chưa chấm. Điểm tự luyện tính trên thiết bị, không dùng cấp chứng chỉ.

`levels` lưu từng cấp riêng. Aptis dùng `a1`, `a2`, `b1`, `b2`, `c1`, HSK dùng chuỗi `1` đến `6` và `7-9`, JLPT dùng `n5` đến `n1`. API vẫn nhận các khóa lộ trình cũ và giữ tên header `X-Mochi-Learner` để tương thích với phiên bản trước.

## Nhập và khôi phục tiến độ

Các thao tác dưới đây yêu cầu phiên đăng nhập và `X-Mochi-Learner` lấy từ `/api/me`. Máy chủ xác định chủ sở hữu từ phiên. Mỗi lần ghi yêu cầu `Origin` cùng nguồn và `Content-Type: application/json`. Tên tệp và thông tin tài khoản nguồn không thuộc dữ liệu nhập.

| Phương thức | Đường dẫn | Kết quả |
| --- | --- | --- |
| GET | `/api/transfers` | `backup` bằng null hoặc gồm `id`, `created` (giây Unix), `kinds`, `hasData`, `canUndo` |
| GET | `/api/transfers?backup={id}` | `docs` chứa dữ liệu cũ của các nhóm đã thay đổi và có nội dung trước khi nhập, sai mã trả 404 |
| POST | `/api/transfers` | 201 và `id` cùng số nhóm `count` khi ghi thành công |
| POST | `/api/transfers/undo` | Gửi `{"id":"<mã lần nhập>"}`. Trả `{"restored":true}` khi khôi phục thành công |

Ví dụ yêu cầu nhập lần đầu sau khi đã xem trước trên thiết bị. Từng nhóm mang toàn bộ kết quả sau khi hợp nhất, kèm phiên bản hiện tại của tài khoản đích.

```json
{
  "previous": null,
  "changes": {
    "languages": {"revision": 0, "data": {"c11":{"best":6,"draft":"The report suggests a link."}}},
    "hsk": {"revision": 0, "data": {"pins":{"1":true,"2":true}}}
  }
}
```

Nếu đã có bản sao tự động, gửi mã `backup.id` vào `previous`. Mã mới được sinh trên máy chủ. Khi một nhóm sai cấu trúc, ứng dụng từ chối toàn bộ yêu cầu với HTTP 400. Khi mã bản sao hoặc phiên bản nhóm đã thay đổi, máy chủ trả 409. Tải lại tiến độ, kiểm tra bản sao và xem trước lại trước khi gửi tiếp.

Máy chủ thực hiện cùng lúc việc kiểm tra phiên bản, lưu trạng thái cũ và ghi các nhóm được chọn trong một giao dịch. Mỗi lần nhập thành công thay thế bản sao tự động trước đó. Xem [cách dùng batch của D1](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch) và [mã xử lý](../server/transfers.mjs). Khi hoàn tác, hệ thống tăng phiên bản kể cả với nhóm trước đây chưa có dữ liệu. Trong trường hợp này `/api/me` trả `data: null` kèm `revision` mới. Khi ghi lần tiếp theo, phải dùng phiên bản này để tránh ghi đè từ tab cũ.

## Góp ý trong Alpha

Mỗi lần gửi mới, trình duyệt sinh một UUID cho `ticket`. Với `POST /api/reports`, gửi đúng các trường bên dưới. Bỏ `elapsed_ms` nếu người gửi không đồng ý đính kèm thời gian tải.

```json
{
  "ticket": "e13d7f23-5191-4c96-b3b8-138ce22b0138",
  "category": "lesson",
  "content": "Mình muốn nghe lại câu mẫu ở tốc độ chậm hơn.",
  "elapsed_ms": 820
}
```

- `category` nhận `bug`, `lesson` hoặc `idea`. Nội dung từ 5 tới 1.000 ký tự. Thời gian là số nguyên từ 0 tới 600.000 mili giây.
- Máy chủ xác định người gửi từ phiên và kiểm tra namespace. Không gửi ID tài khoản trong nội dung.
- Bản ghi mới trả 201. Gửi lại cùng mã và cùng dữ liệu trả 200. Dùng lại mã với nội dung khác trả 409. Quá 20 mục mới trong 24 giờ gần nhất trả 429.
- `GET /api/reports` trả về `reports` theo thứ tự mới nhất trước, chỉ gồm `ticket`, `category`, `content`, `elapsed_ms`, `created_at`. Thời gian tạo tính bằng giây Unix.

## Chấm bài theo đáp án và tiêu chí

Gửi một trong các cấu trúc sau đến `POST /api/grade`. Vị trí bài và đáp án đếm từ 0. API lấy đáp án từ học liệu đi kèm. Khách được chấm bài. Ứng dụng lưu kết quả qua luồng đồng bộ riêng sau khi đăng nhập.

| kind | Trường bắt buộc | Cách tính |
| --- | --- | --- |
| `drill` | `id`, `skill`, `answers` | Luyện riêng listening, reading, grammar, script hoặc kana theo môn. Mỗi lựa chọn từ 0 đến 2. Sai độ dài hoặc kỹ năng bị từ chối |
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

Điểm trắc nghiệm do máy chủ tính lại từ đáp án của bài. Khi không kết nối được, trình duyệt có thể chấm cùng bộ câu hỏi ngoại tuyến sau khi tải trang. Phần nói và viết trong bài theo cấp và chủ đề câu lạc bộ dùng tự đối chiếu. Phòng Luyện theo mục tiêu và bài TOEIC hỗ trợ nhận xét AI khi được cấu hình.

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

## Chấm AI trên Sites và Node

Đăng nhập trước, kiểm tra `ai=true` từ `GET /api/me` và lấy namespace của phiên. Chỉ gửi bài sau khi người học chủ động chọn chấm bằng AI.

```json
{
  "kind": "writing",
  "index": 0,
  "text": "We need to submit the report before Friday's deadline.",
  "consent": true
}
```

Với phòng Luyện theo mục tiêu, dùng `unit` thay cho `index`. Ví dụ đặt câu với từ thứ tư của bài gọi món A2.

```json
{"kind":"vocab","unit":"a22","word":3,"text":"Can I have a salad without onions?","consent":true}
```

- Gửi bài nói A2 bằng `kind=speaking`, `unit=a21`, `audio` và `consent=true`. Gửi bài viết HSK 3 bằng `kind=writing`, `unit=h3`, `text` và `consent=true`. Máy chủ tra cấp độ và đề từ danh mục, bỏ qua nội dung chỉ dẫn do máy khách tự gửi. Kết quả có thêm `target` và `locale`.
- `kind=writing` và `kind=vocab` nhận `text` có tối đa 3.000 ký tự khi dùng `unit` hoặc 12.000 ký tự khi dùng `index` TOEIC. `word` cho từ vựng có chỉ số 0 đến 4.
- `kind=speaking` nhận `audio` là base64 của WAV PCM 16 bit mono 16 kHz trong 1–180 giây. Trình duyệt chuyển bản thu bằng Web Audio trước khi gửi. Máy chủ kiểm tra cấu trúc WAV, giới hạn toàn bộ yêu cầu 7.750.000 byte.
- Máy chủ tự chọn đề theo ID, gọi mô hình và kiểm tra đủ bốn tiêu chí. Mỗi tiêu chí gồm `label`, `points` từ 0 đến 5, `evidence` và `advice`. Tổng điểm luyện tập là tổng bốn mục nhân 5. `revision` trong nhận xét AI là cách diễn đạt gợi ý, `next` là bài luyện tiếp theo.
- Bài nói đánh giá đáp ứng đề, độ rõ khi phát âm, nhịp và ngữ điệu, từ vựng và ngữ pháp. Bài viết đánh giá đáp ứng đề, ngữ pháp, từ vựng và liên kết. Đặt câu đánh giá từ đích, ngữ pháp, tính tự nhiên và ngữ cảnh.
- Tối đa một bài AI đang xử lý trên mỗi tài khoản, 5 bài cùng lúc trên mỗi tiến trình. Mặc định 3 lượt/người/ngày và 100 lượt toàn hệ thống/ngày UTC. Khi dịch vụ trả lỗi, máy chủ hoàn lượt cá nhân bằng giao dịch cơ sở dữ liệu. Lượt đã gửi vẫn tính vào ngân sách chung. Hạn mức là số yêu cầu, không bảo đảm một mức phí cố định.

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
## Gia sư Mew và hạn mức

Gợi ý bài luyện và giải thích đáp án có sẵn trên thiết bị. Muốn dùng `POST /api/mentor` khi tự triển khai, cấu hình đăng nhập theo hướng dẫn ở trên, đặt `OPENAI_API_KEY` trong môi trường máy chủ rồi khởi động lại. Không đưa khóa vào Git hoặc gửi khóa qua giao diện học. Mẫu yêu cầu từ màn hình hỏi đáp sau khi người học đồng ý gửi.

```json
{
  "consent": true,
  "track": "aptis",
  "level": "a2",
  "focus": "speaking",
  "question": "Cho mình một cách hẹn lại lịch bằng câu ngắn.",
  "example": { "id": "meet", "index": 0 },
  "stats": { "attempted": 2, "missed": 1 }
}
```

- `question` bắt buộc và dài tối đa 600 ký tự. `level` thuộc một trong các mốc của [lộ trình](../dist/client/course.mjs). Cờ vua dùng `chess` và `basic`. `focus` có thể là `auto`, `review`, thêm `play` cho cờ hoặc `speaking`, `writing`, `vocab` cho ngoại ngữ.
- `example`, `sentence` và `stats` là các trường tùy chọn. `sentence` thay cho `example` khi ghép câu và gồm chỉ số câu `index` từ 0 đến 3 và hoán vị `order` của bốn chỉ số 0 đến 3. Máy chủ dựng lại câu từ học liệu gốc. Máy chủ lấy câu và đáp án từ mã bài cùng chỉ số bắt đầu từ 0, kiểm tra đúng môn và mốc. Thống kê do người học chọn gửi chỉ gồm số đã thử và số sai. Máy chủ gửi câu hỏi và ngữ cảnh này đến OpenAI với `store=false`. Luồng này không tự đính kèm ghi chú, bản thu, tên, bản nháp hoặc mã người học.
- Thành công trả về `{"answer":"…"}`. Yêu cầu sai trả 400, chưa đăng nhập trả 401, sai phiên hoặc nguồn trả 403. Không có cấu hình AI trả 503. Hết lượt hoặc đang bận trả 429. Nhà cung cấp lỗi trả 502. Khi không thể gọi AI, người học vẫn xem được lời giải có sẵn.
- Hỏi đáp và chấm bài dùng chung bảng `ai_usage`, mặc định 3 lượt mỗi tài khoản và 100 lượt toàn hệ thống mỗi ngày UTC. Đặt `MEW_AI_PER_DAY` và `MEW_AI_TOTAL_PER_DAY` để đổi hạn mức. Máy chủ giữ trước một lượt. Khi dịch vụ lỗi, lượt này được chuyển sang bộ đếm chung `!failed` và trả lại cho cá nhân. Hạn mức lượt không giới hạn được chính xác số tiền.

`GET /api/account/overview` trả `groups`, `bytes`, `updated` (giây Unix hoặc null), `admin` và `ai` gồm `enabled`, `limit`, `used`, `remaining`. Số byte chỉ tính nội dung các nhóm tiến độ đang lưu. Số lượt khả dụng xét cả ngân sách chung. Đăng nhập một lần trên đúng máy chủ để tạo hồ sơ.

`GET /api/admin/overview` mặc định trả 403. Để cấp quyền khi tự triển khai, chủ máy chủ xác minh đúng tài khoản rồi cấu hình biến máy chủ `MEW_ADMIN_NAMESPACE` bằng `learners.namespace` tương ứng. Máy chủ so sánh với bản ghi gắn với danh tính đã xác thực, không nhận vai trò từ trình duyệt. Phản hồi chỉ có số tài khoản, số người có cập nhật tiến độ và góp ý trong 7 ngày, lượt AI hôm nay, hạn mức chung, số bản nhập có thể tra cứu cùng trạng thái dịch vụ. Không trả nội dung bài, danh sách tài khoản hay ghi chú.

Kiểm tra bằng `npm test`. [Bộ kiểm thử](../tests/studio.test.mjs) chạy với SQLite tạm thời và phản hồi AI mô phỏng. Khi vận hành thực tế, cần thử riêng với tài khoản và hạn mức của môi trường triển khai.
## Hộp thư góp ý

[Migration 0004](../drizzle/0004_report_status.sql) bổ sung `status`, `revision`, `changed_at` và chỉ mục cho hàng đợi. Ba trạng thái là `new` (đã tiếp nhận), `working` (đang xử lý) và `resolved` (đã xử lý). Các góp ý cũ giữ nguyên nội dung và bắt đầu ở `new`, phiên bản 0.

- `GET /api/reports` trả thêm `status` và `changed_at` theo giây Unix, có thể là null. Người học chỉ tra được góp ý của chính họ.
- `GET /api/admin/reports?status=new` trả `reports` và `next`. Tối đa 15 dòng mỗi lần, xếp theo mã dòng giảm dần. Nếu `next` khác null, truyền nó qua `before` để đọc trang kế tiếp với cùng bộ lọc. Mỗi dòng gồm `id`, `ticket`, `category`, `content`, `elapsed_ms`, `created_at`, `status`, `revision` và `changed_at`. Hộp thư không đính kèm định danh người học. Người gửi cần tránh nhập dữ liệu riêng tư vào nội dung tự do.
- `POST /api/admin/reports` nhận bốn trường `id`, `ticket`, `revision` và `status`. Giữ ba trường đầu từ dòng vừa đọc và chọn trạng thái mới. Máy chủ đối chiếu đồng thời cả mã dòng, mã phiếu và phiên bản. Thành công trả `status` và `revision` mới. Khi nhận 409, tải lại để tránh ghi đè thay đổi của tab khác.

Cả hai API quản trị cần phiên đăng nhập và `X-Mochi-Learner` như `/api/admin/overview`. Máy chủ kiểm tra quyền theo `MEW_ADMIN_NAMESPACE`. Yêu cầu ghi cần cùng nguồn và nội dung JSON. Để trống cấu hình quản trị sẽ chặn hộp thư. Thay đổi trạng thái không phát sinh email.

[Kiểm thử phòng luyện và hộp thư](../tests/room.test.mjs) dùng cơ sở dữ liệu tạm, bao gồm hai phiên cập nhật cùng lúc, phân trang khi nhiều góp ý cùng thời điểm, kiểm tra quyền và tách dữ liệu giữa học viên.
## Mục tiêu và phòng hai người

`PUT /api/progress/goals` dùng cùng kiểm tra phiên, người học và số phiên bản như các nhóm tiến độ khác. Tối đa 24.000 byte. Dữ liệu theo khóa `toeic`, `aptis`, `hsk`, `jlpt`, `chess`. Mỗi môn có mốc, mục tiêu, thời lượng, phương pháp, trọng tâm, ngày học, hạn tùy chọn, số lượt và tối đa 24 kết quả gần nhất. Kết quả tự kiểm tra của cá nhân không quyết định Elo. Chuyển tiến độ hỗ trợ 16 nhóm, tệp cũ thiếu mục tiêu vẫn nhập được.

`POST /api/rooms` nhận JSON cùng nguồn và `X-Mochi-Learner` khớp với phiên do máy chủ xác thực. Tất cả yêu cầu có `track` và `action`. Các thao tác sau khi tạo hoặc liệt kê dùng `token` phòng gồm 32 ký tự hex. Ứng dụng gửi mã trong nội dung yêu cầu. Mã không kèm tên, email hay định danh chủ phòng.

| action | Dữ liệu bổ sung | Kết quả |
| --- | --- | --- |
| list | Không | Tối đa 12 phòng của chính người dùng trong môn |
| create | Không | Phòng 24 giờ, tối đa 12 phòng do một người tạo trong ngày qua |
| join | token | Đặt chỗ cho người thứ hai nếu còn trống |
| poll | token | Trạng thái dành cho đúng thành viên |
| answer | token, index, answer | Ghi lựa chọn tính từ 0. Sau khi cả hai hoàn thành mới trả điểm và lời giải |
| move | token, revision, move | Kiểm tra lượt, dựng lại lịch sử, xác nhận nước đi dạng `e2e4` hoặc `a7a8q` |
| resign | token, revision | Kết thúc ván, cập nhật kết quả một lần |

Máy chủ trả 400 khi nội dung sai, 401 khi chưa đăng nhập, 403 khi phiên hoặc nguồn không hợp lệ, 404 khi không thể truy cập phòng, 409 khi trạng thái đã đổi và 429 khi quá giới hạn. Khi nhận 409, tải lại trạng thái trước khi hành động. Phòng hết hạn không thể truy cập. Mỗi lần tạo phòng dọn tối đa 50 bản ghi hết hạn. Kết quả Elo tách khỏi dữ liệu phòng.

## Luyện hội thoại

`POST /api/dialogue` yêu cầu đăng nhập, `Origin` trùng nguồn, `Content-Type: application/json` và `X-Mochi-Learner` lấy từ `namespace` của `GET /api/me`. Với màn hình mới, gửi từng lượt bằng cấu trúc sau.

```json
{
  "consent": true,
  "track": "aptis",
  "level": "a2",
  "scene": "hotel",
  "turns": [],
  "text": "I would like to check in."
}
```

Chọn `toeic`, `aptis`, `hsk` hoặc `jlpt` và một cấp tương ứng. Sáu tình huống là `cafe`, `meet`, `hotel`, `exchange`, `interview` và `proposal`. Gửi đúng một trường `text` (1–380 ký tự) hoặc `audio` (base64 của WAV PCM 16 bit mono, 16 kHz, 1–45 giây). Giới hạn toàn thân yêu cầu là 1.990.000 byte. MEW kiểm tra tín hiệu trước khi chuyển bản thu hội thoại cho nhà cung cấp.

Máy chủ trả `answer`, `reply`, `revision`, `tip`, `pronunciation` và `done`. Với lời nói, `answer` là bản chép tự động có thể có sai sót. Nếu nhận `{"unclear":true}`, cho phép thu lại. Ở lượt kế, gửi tối đa hai cặp `{answer,reply}` đã nhận trong `turns`. Máy chủ dựng câu mở đầu theo tình huống, coi lịch sử là nội dung do người học cung cấp và trả `done` bằng true khi có đủ hai lượt trước. Hội thoại giữ ở màn hình hiện tại, không ghi nội dung vào cơ sở dữ liệu của MEW. Khi rời lượt, bản thu hội thoại được giải phóng. MEW yêu cầu nhà cung cấp xử lý với `store: false`.

Phiên cũ vẫn có thể gọi `POST /api/mentor` với `role` gồm `scene` và `step`. Chấm bài theo mẫu dùng `POST /api/grade/ai` với `scene` (cho phép thêm `lesson`), `step` từ 0 đến 3, `level`, `kind` (speaking hoặc writing), `consent` bằng true và trường `audio` hoặc `text`. Với `speaking`, thêm `shadow: true` để so với câu mẫu. Ngoài bốn tiêu chí còn có `corrections` (tối đa ba mục gồm `before`, `after` và `reason`) và `drill` (cụm `phrase` và gợi ý `hint`) nếu có. Với bài viết, máy chủ chỉ giữ sửa lỗi trích đúng đoạn có trong bài.

Các API AI dùng chung hạn mức tài khoản và toàn ứng dụng. Lượt được tính khi đặt chỗ trước khi gọi nhà cung cấp, kể cả khi dịch vụ sau đó lỗi. Hội thoại trả 400 với dữ liệu sai, 401 hoặc 403 nếu thiếu xác thực hợp lệ, 429 khi bận hoặc hết lượt, 502 khi dịch vụ lỗi và 503 khi AI chưa cấu hình. Giữ khóa trong môi trường máy chủ.

### Kết quả xếp trình độ

`PUT /api/progress/diagnostics` dùng cùng phiên đăng nhập, mã người học và `revision` như các nhóm tiến độ khác. Giới hạn 5.000 byte. Mỗi môn lưu lượt hoàn thành gần nhất với `version` bằng 1, `level`, `day`, `at`, `seed` và `votes`. Với phiên bản 1, mỗi mốc có hai câu, mỗi câu nhận -1 nếu bỏ qua hoặc một trong các chỉ số 0, 1, 2. Ứng dụng dựng lại lựa chọn, điểm và gợi ý theo thứ tự câu đã lưu. Khi thay nội dung đề đầu vào phải giữ phiên bản cũ để đọc lại lịch sử.

Lấy lại bằng `GET /api/me` sau đồng bộ. Từ v13, bản xuất có tối đa 20 nhóm. Nhập dữ liệu cũ vẫn hoạt động khi thiếu nhóm này. Hợp nhất riêng từng môn theo `at`. Bản nhập hỗ trợ hoàn tác. Dữ liệu dùng để học cá nhân, không dùng làm chứng nhận.

## Dữ liệu học v12

- `journey.stories` tùy chọn, khóa theo mã cấp của từng môn. Mỗi bản ghi gồm `step` từ 0 đến 3, `miss` là ba cờ sai, `gap` là chỉ số trong dãy ngày ôn 1, 3, 7, 14, 30, `last` là ngày hoàn tất theo lịch địa phương và `at` là thời điểm cập nhật tính bằng mili giây. Bản nháp tự đặt câu chỉ nằm trong thẻ trình duyệt.
- Lượt đề mới có `order: 1`. Hoán vị dựa trên mã lượt và mã câu. Giá trị đáp án gửi về máy chủ vẫn là chỉ số trong ngân hàng. Part 1–2 giữ nhãn theo âm thanh. Nháp và kết quả của bài bảy câu dùng `draftOrder` và `order`. Lượt cũ thiếu trường này giữ thứ tự ban đầu.
- Máy chủ lưu lịch sử đề lớn bằng danh sách bộ mã câu dùng chung và mảng lựa chọn theo vị trí. Khi vượt ngưỡng ghi, API trả 413, không cắt lịch sử. Dữ liệu trả về, tệp xuất và điểm khôi phục tải xuống luôn dùng đối tượng JSON thông thường. Phải dùng máy chủ v12 để đọc các bản ghi đã đóng gói. Trước khi quay lui máy chủ, sao lưu, đọc thử các bản ghi và giữ bộ giải mã tương thích. Không chạy mã v11 trực tiếp trên dữ liệu dạng mới.
