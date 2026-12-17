# Thiết kế web app Mew Languages

[Bản Alpha](MEW-ALPHA.md) bổ sung luồng học nhanh và sơ đồ lưu tiến độ, góp ý theo tài khoản.

## Hành trình của học viên

```mermaid
flowchart TD
  A[Trang chủ] --> B[Kiểm tra đầu vào TOEIC]
  A --> C[Chọn lộ trình và thời lượng]
  B --> C
  C --> D[Chặng học hiện tại]
  D --> E[Học từ và đặt câu]
  D --> F[Luyện nghe, đọc, nói, viết]
  D --> G[Kiểm tra cuối chặng]
  E --> H[Tiến độ và nhận xét]
  F --> H
  G --> I[Chữa bài và sổ câu sai]
  I --> H
  H --> D
  H --> J[Đề TOEIC 200 câu]
```

| Màn hình | Đường dẫn | Tác vụ chính |
| --- | --- | --- |
| Tổng quan | `/#home` | Chọn mục tiêu, xem tuần học, học tiếp và chuyển ngôn ngữ |
| Học nhanh | `/#quick`, `/#sprint/nuance` | Học theo từng câu, xem giải thích và ôn riêng câu sai |
| Cờ vua | `/#chess` | Tập đi quân và bắt quân trong một nước |
| Bài của tôi | `/#saved`, `/#activity` | Đánh dấu bài, mở lại bài gần đây |
| Góp ý | `/#report` | Gửi phản hồi và xem lịch sử cá nhân |
| Cài đặt | `/#settings` | Chọn sáng, tối hoặc theo thiết bị và sáu màu nhấn |
| Đăng nhập | `/#login` | Dùng phương thức đăng nhập của bản triển khai |
| Phòng học | `/#learn/en`, `/#learn/zh`, `/#learn/ja` | Thanh bên và lựa chọn theo đúng ngôn ngữ. Quay lại Trang chủ để đổi |
| Luyện theo mục tiêu | `/#coach/a21/speaking`, `/#coach/a22/vocab/3` | Chọn cấp, chủ đề và kỹ năng, lưu nháp, nhận gợi ý hoặc chấm AI |
| Bài kỹ năng | `/#drill/h1/grammar`, `/#drill/j5/script` | Luyện và chấm từng kỹ năng, lưu lần gần nhất và kết quả tốt nhất |
| Học từ đầu | `/#start/zh`, `/#start/ja`, `/#start/en` | Bảng âm, ghép âm, từ và câu theo phòng |
| Môn học | `/#plan/aptis`, `/#plan/hsk`, `/#plan/jlpt`, `/#plan/toeic` | Chuyển môn và chọn cấp độ riêng |
| Tập viết HSK | `/#hsk/write/1`, `/#hsk/roots/1` | Xem thứ tự nét, viết theo, tự viết và tra bộ thủ |
| Kiểm tra HSK | `/#hsk/check/1` | Làm bài theo cấp, lưu dở, xem lại và luyện câu sai |
| Bài theo cấp | `/#unit/h1`, `/#quiz/h1` | Học năm từ theo đoạn văn, luyện phát âm và kiểm tra bảy câu |
| Aptis | `/#keys`, `/#studio` | Tra cứu, đối chiếu, đánh dấu và luyện nói, viết theo chủ đề |
| Nghe và ghép câu | `/#sentences/a2` | Từ trong ngữ cảnh, nghe mẫu, ghép cụm, thu âm, kiểm tra, lịch ôn và gợi ý theo cấp |
| Góp ý | `/#report`, `/#overview` | Học viên theo dõi trạng thái. Quản trị viên được chỉ định phân loại và cập nhật theo phiên bản |
| Gia sư Mew | `/#mentor`, `/#mentor/aptis` | Chọn mục tiêu, xem lịch và mở lại câu sai. Hỏi AI khi máy chủ đã bật dịch vụ |
| Bàn cờ | `/#board` | Chọn màu, tập với máy, hai người trên một thiết bị, xem lại biên bản và luyện sáu khai cuộc |
| Tổng quan | `/#overview` | Tiến độ đã lưu, lượt AI và số liệu tổng hợp nếu có quyền |
| Chuyển tiến độ | `/#transfer` | Xem trước trên máy, xác nhận theo nhóm, tải và khôi phục bản sao gần nhất. Xem [ERD Alpha](MEW-ALPHA.md) |
| Hồ sơ | `/#account` | Đăng nhập, mở công cụ chuyển tiến độ, tải dữ liệu JSON, đổi tên, mục tiêu và nhịp học |
| Lộ trình | `/#plan`, `/#plan/s01` | Xem chặng, ôn ngữ pháp, mở đúng chủ đề, học bốn kỹ năng và thi |
| Sổ từ | `/#vocab`, `/#word/0` | Lọc, nghe câu, đặt câu, thu âm, kiểm tra, đặt lịch ôn |
| Luyện tập | `/#skills`, `/#lesson/writing/0` | Trắc nghiệm, nhập bài viết, thu âm, tự đối chiếu hoặc nhận nhận xét |
| Chép chính tả | `/#dictation` | Chọn tốc độ, nghe, đối chiếu lời chép, thu âm nhắc lại |
| Phòng đề | `/#exams`, `/#exams/run` | Bài đầu vào, đề ngắn, đề đủ, đồng hồ, đánh dấu và tiếp tục |
| Chữa bài | `/#exams/history`, `/#exams/mistakes` | Chi tiết từng Part, ghi chú, làm lại câu sai |
| Tiến độ | `/#progress` | Từ đã học, lịch ôn, chuỗi ngày, kỹ năng và nhận xét gần đây |

TOEIC chia thành năm khoảng 0–200, 200–400, 400–600, 600–800 và 800–990, lần lượt gồm các chặng 1–2, 3–4, 5–7, 8–10 và 11–12. Bài đầu vào lấy tỷ lệ đúng thấp hơn của Nghe và Đọc, sau đó chọn khoảng theo các ngưỡng 25%, 50%, 75% và 100%. Đây là gợi ý chọn bài học. Người học có thể đổi bất cứ lúc nào. Mỗi chặng có 50 từ thuộc hai chủ đề, bốn bài kỹ năng và một đề ngắn. Tiến độ tính trên 55 mục, trong đó đề ngắn được tính khi đạt ít nhất 8/12. Ba bài nâng cao là phần mở rộng tự chọn.

Ở Aptis, HSK và JLPT, một bài được tính hoàn thành khi người học lưu phần thực hành và từng đạt 5/7 câu trắc nghiệm. Chỉnh bài viết mở lại phần thực hành, giữ nguyên điểm cao nhất. Khi chuyển giữa các môn, hồ sơ khôi phục cấp độ đã chọn. Hồ sơ cũ được ánh xạ theo chặng đã học hoặc đã thi, mặc định về chặng đầu tiên, riêng `target` bắt đầu sớm nhất ở chặng 5.

## Kiến trúc triển khai

```mermaid
flowchart TB
  UI[Trình duyệt · dist/client] -->|HTTPS cùng nguồn| A{Môi trường}
  UI --> L[sessionStorage cho khách, IndexedDB cho giọng nói]
  A --> S[ChatGPT Sites · Worker]
  A --> N[Máy chủ Node.js]
  S --> ID[Định danh từ cổng Sites]
  N --> SA[Supabase Auth]
  SA --> G[Google OAuth]
  SA --> M[SMTP gửi OTP]
  S --> API[API tiến độ và chấm theo đáp án]
  N --> API
  API --> DB[(D1 trên Sites hoặc SQLite khi tự triển khai)]
  API -->|Chủ động yêu cầu chấm AI| O[OpenAI]
```

Mã xử lý API dùng chung nằm trong `server/api.mjs`. Lệnh build đóng gói học liệu và mã chấm vào `dist/server/index.js`. Node chỉ phục vụ tệp công khai từ `dist/client`. Dữ liệu học viên của hai môi trường tách biệt. Khi tự triển khai, Supabase quản lý xác thực và email, máy chủ Node quản lý phiên ứng dụng và dữ liệu học tập.

## ERD vật lý

```mermaid
erDiagram
  LEARNERS ||--o{ PROGRESS : owns
  LEARNERS ||..o{ AI_USAGE : budgets
  AI_USAGE {
    TEXT day PK
    TEXT owner PK
    INTEGER calls
  }
  LEARNERS {
    TEXT learner_id PK
    TEXT namespace UK
    INTEGER created_at
  }
  PROGRESS {
    TEXT learner_id PK,FK
    TEXT kind PK
    INTEGER revision
    TEXT content
    INTEGER updated_at
  }
```

Các bảng trên dùng chung cho D1 và SQLite. `ai_usage.owner` dùng cùng mã băm, không áp đặt khóa ngoại. `learner_id` là SHA-256 của định danh từ nhà cung cấp. `namespace` là UUID riêng cho từng tài khoản để phát hiện tab cũ khi đổi tài khoản và tách vùng bản thu. Khóa chính ghép giới hạn một bản hiện tại cho mỗi loại dữ liệu của mỗi học viên. `revision` tăng khi lưu. `updated_at` và `created_at` là Unix time theo giây.

| Loại | Trường trong JSON | Nguồn cập nhật |
| --- | --- | --- |
| `plan` | `name, path, track, english, levels, minutes` | Hồ sơ và cấp độ theo từng môn |
| `practice` | `text, done` hoặc `answers, best` theo bài và kỹ năng | Phòng luyện và hoạt động theo mục tiêu |
| `languages` | `draft, done, best, last, sentences` theo mã bài | Bài theo cấp độ và kiểm tra |
| `basics` | Ô âm đã nhớ, trạng thái từng bước và câu tự viết theo ngôn ngữ và số bài | Học từ đầu |
| `aptis` | Dấu ôn tập theo mã tham chiếu và bài viết theo mã câu lạc bộ | Tra cứu và luyện nói, viết |
| `study` | `words, saved, reviews, drafts, lessons, days, first` | Sổ từ, 4 kỹ năng, nhật ký |
| `dictation` | `settings` cùng từng bản nháp, số lượt và lần đối chiếu gần nhất | Phòng nghe chép |
| `exams` | `active, history, mistakes, notes, mini` | Làm đề, nộp đề, sửa câu sai |
| `feedback` | Từng khóa bài gắn với phương pháp, điểm, nhận xét gần nhất và thời gian | Chấm nhanh hoặc chấm AI |

### Các bảng bổ sung khi tự triển khai

```mermaid
erDiagram
  AUTH_SESSIONS {
    TEXT hash PK
    TEXT principal
    INTEGER expires
  }
  OAUTH_REQUESTS {
    TEXT hash PK
    TEXT verifier
    INTEGER expires
  }
  AUTH_LIMITS {
    TEXT hash PK
    INTEGER n
    INTEGER expires
  }

  MIGRATIONS {
    TEXT name PK
  }
```

`auth_sessions.principal` gồm nhà cung cấp, địa chỉ dự án Supabase và ID người dùng. Máy chủ băm principal để tìm `learners.learner_id` và `ai_usage.owner`. Đây là quan hệ do ứng dụng thực hiện. Phiên tồn tại tối đa 12 giờ. `oauth_requests` giữ thông tin PKCE tối đa 10 phút để đổi mã Google một lần. `auth_limits` giới hạn số yêu cầu theo địa chỉ kết nối và email đã băm. `ai_usage` đếm lượt gửi theo ngày UTC. `migrations` ghi nhận SQL đã chạy.

### Mô hình học liệu và dữ liệu trong JSON

```mermaid
erDiagram
  PATH ||--|{ STAGE : includes
  STAGE ||--|{ TOPIC : groups
  TOPIC ||--|{ WORD : contains
  STAGE ||--|{ LESSON : trains
  STAGE ||--|| SHORT_TEST : checks
  SHORT_TEST ||--|{ QUESTION : asks
  LEARNER ||--o{ ATTEMPT : submits
  ATTEMPT ||--|{ RESPONSE : records
  QUESTION ||--o{ RESPONSE : receives
  LEARNER ||--o{ REVIEW : schedules
  WORD ||--o{ REVIEW : practices
  LEARNER ||--o{ FEEDBACK : receives
```

Đây là mô hình logic. Danh mục từ, bài, câu hỏi và đề là JSON có phiên bản trong Git. Mỗi lần nộp lưu danh sách ID, đáp án và thời gian để đối chiếu. Giữ ổn định ID câu hỏi, thứ tự bài kỹ năng, vị trí chủ đề và tên từ khi cập nhật học liệu. Nếu cần đổi khóa, chuyển dữ liệu cũ trước khi sử dụng khóa mới.

### Học và ôn HSK

`/#learn/zh` mở phòng học. Các trang `/#hsk/vocab/1`, `/#hsk/review/1`, `/#hsk/listen/1` và `/#hsk/grammar/1` dùng cấp đã chọn. Học liệu tĩnh trong `dist/client/data/hsk` dùng chung cho mọi người. Trình duyệt tải từng cấp khi cần. Lọc toàn bộ kho từ mới tải cả bảy tệp từ vựng.

- Mỗi thẻ trong `v*.json` có ID ổn định, chữ, pinyin, nghĩa Việt, từ loại và liên kết câu nghe hoặc ví dụ riêng. Số thứ tự hiển thị thay đổi được mà vẫn giữ ID.
- Mã câu nghe bằng số nhóm cấp nhân 10.000 cộng thứ tự câu bắt đầu từ 1. Nhóm 7 tương ứng HSK 7–9. `s*.json` chia tối đa 1.200 câu mỗi tệp. ID bài xếp câu chạy từ 0 đến 111, mỗi cấp có 16 câu theo thứ tự trong `grammar.json`.
- `PUT /api/progress/hsk` lưu cùng cơ chế phiên bản và chủ sở hữu trong bảng `progress`. `cards[id]` lưu mốc 0–6 và thời điểm ôn tiếp theo theo giây Unix. `heard` và `grammar` đánh dấu các câu đã tự làm đúng. `pins` và `sentences` dùng ID thẻ. `cursor` ghi vị trí học dở theo cấp. `daily` đếm thẻ mới trong ngày trên toàn bộ các cấp.
- Giọng đọc mẫu tải theo mã câu. Máy chủ học tập lưu tiến độ và câu tự viết của người đã đăng nhập. Bản thu nghe chép nằm trong IndexedDB của thiết bị. Học liệu, cơ chế cấp phép và giới hạn của từng bộ được ghi trong [credits.txt](../dist/client/data/hsk/credits.txt).

### Luyện nét và bài kiểm tra nhanh

Khi dựng ứng dụng, `scripts/prepare-hanzi.mjs` ghép dữ liệu từ hai phụ thuộc đã khóa phiên bản. Mỗi nhóm tối đa 40 chữ. Trình duyệt tải mục lục và nhóm chứa chữ đang học. Các điểm bút chỉ xử lý tại trình duyệt. Khi hoàn tất chữ, dữ liệu `written` lưu số lượt và số lỗi ít nhất. Một chữ xuất hiện ở nhiều cấp dùng cùng thành tích. Chế độ viết, gợi ý và số lỗi phục vụ luyện tập cá nhân.

Mỗi lượt kiểm tra dùng một số khởi tạo để dựng lại 12 câu theo cùng thứ tự. Khi quay lại, ứng dụng đọc phiên bản thuật toán, số khởi tạo, vị trí và lựa chọn. Mỗi cấp có một bài làm dở và tối đa năm kết quả. Phiên bản 1 dựa trên thứ tự học liệu hiện tại. Khi đổi thứ tự dữ liệu hoặc thuật toán sinh đề, cần giữ đường đọc phiên bản cũ hoặc chuyển đổi các bản ghi tương ứng. Chấm tại trình duyệt, không dùng điểm này để cấp chứng nhận hay xếp hạng.

`PUT /api/progress/hsklab` dùng cùng cơ chế chủ sở hữu và kiểm soát phiên bản với các tài liệu khác. Máy chủ kiểm tra danh sách chữ, cấp độ, cấu trúc và giới hạn giá trị. Không lưu bản vẽ tay hoặc ghi âm trong tài liệu này. Thẻ Học tiếp HSK trên trang chủ tính tỉ lệ từ đã nhớ tại cấp được chọn và ưu tiên mở bài kiểm tra đang làm dở.

### Bảng âm và bài nhập môn

`intro-sounds.mjs` cung cấp các bảng phát âm và ví dụ. `intro-words.mjs` giữ các phần của từ, câu đã tách cụm, cách đọc và nghĩa. Một bài giữ cùng chỉ số khi chuyển từ `mix` sang `word` và `sentence`. Trình duyệt so sánh nội dung từng thẻ theo thứ tự nên có thể hoán đổi hai thẻ giống nhau. Khi luyện Pinyin, người học có thể đổi thanh mà vẫn giữ âm đầu và vần. Thẻ âm trong `sound` có chỉ số riêng theo nhóm. Giữ nguyên thứ tự của các ô và bài cũ khi bổ sung dữ liệu.

`intro-progress.mjs` kiểm tra các khóa và giới hạn bản nháp khi ghi `basics` theo tài khoản. Tài liệu dùng chung bảng lưu tiến độ theo phiên bản nên không cần thêm bảng hay di chuyển dữ liệu. IndexedDB lưu riêng bản thu của từng bài trên thiết bị.

### Dữ liệu các môn và kho Aptis

```mermaid
erDiagram
  COURSE ||--|{ LEVEL : includes
  LEVEL ||--o{ UNIT : groups
  UNIT ||--|{ ITEM : asks
  UNIT ||--o{ UNIT_PROGRESS : tracks
  LEARNER ||--o{ UNIT_PROGRESS : owns
  LEARNER ||--o{ BOOKMARK : saves
  REFERENCE ||--o{ BOOKMARK : identifies
  LEARNER ||--o{ PRACTICE_RESULT : revises
  REFERENCE ||--o{ PRACTICE_RESULT : checks
  LEARNER ||--o{ CLUB_DRAFT : writes
  CLUB ||--o{ CLUB_DRAFT : prompts
```

`modules.mjs` chứa bài và câu hỏi. `key-data.mjs` chứa mã đối chiếu và gợi ý. Số thứ tự trên màn hình bắt đầu từ 1, còn mã đánh dấu và chủ đề trong dữ liệu bắt đầu từ 0. Không đổi thứ tự các mục cũ khi bổ sung dữ liệu. Bài kiểm tra gửi bảy lựa chọn đến API. `aptis-audio.mjs` và `aptis-practice.mjs` ghép bài luyện Mew với mã tham khảo. `aptis-lab.js` hiển thị theo nhóm hoặc bộ, chấm tại thiết bị và chỉ đồng bộ kết quả đúng hoặc sai gần nhất, dấu ôn và bản nháp qua tài liệu `aptis`. Lựa chọn đang làm, hẹn giờ và lượt nghe chỉ giữ trong bộ nhớ trang. Hai bản hội thoại dùng chung kết quả theo mục. Đánh dấu bỏ chọn không xóa kết quả ôn. Với Reading 2–3, `aptis-stories.mjs` lưu câu dẫn, năm câu và lý do sắp xếp. `aptis-order.js` trộn câu, nhận thao tác kéo, chạm hoặc bàn phím và chỉ hiện mã sau khi chấm. Kiểm thử đối chiếu thứ tự của cả 195 câu với các mã trong `key-data.mjs`. Bài nhớ mã tiêu đề có liên kết tới nội dung đầy đủ bên ngoài. Mở bài ở nguồn bằng liên kết riêng, Mew không thu thập thông tin đăng nhập của trang nguồn.

### Thẻ học thuộc Aptis

`/#keys/memo` mở tám nhóm thẻ. Mỗi thẻ có đường dẫn riêng, ví dụ `/#keys/memo/long/1`. `aptis-cues.mjs` ghép ý Anh – Việt với mã trong `key-data.mjs`. Các phương án được trộn và loại trùng trước khi hiển thị. `aptis-recall.js` lưu kết quả từng thẻ qua tài liệu `aptis`. Khi đề nguồn đảo lựa chọn, bản chữ chỉ hiển thị ý đúng. Bài tập Mew vẫn dùng mã theo thứ tự phương án của chính bài đó.

Chạy lại lệnh bên dưới khi sửa gợi ý. Kiểm thử đối chiếu toàn bộ tệp tải xuống với dữ liệu đang hiển thị. Các liên kết mẫu Speaking và Writing chỉ mở trang nguồn, không chuyển tài khoản, nội dung bài viết hay bản thu sang trang đó.

```sh
node --input-type=module -e "import {writeFileSync} from 'node:fs';import {studyText} from './dist/client/aptis-cues.mjs';writeFileSync('dist/client/assets/Mew-Aptis-408-key.txt','\ufeff'+studyText()+'\n')"
```

## Luồng khôi phục mật khẩu của bản tự triển khai

```mermaid
sequenceDiagram
  participant U as Học viên
  participant N as Node
  participant S as Supabase Auth
  participant M as Email
  U->>N: Gửi yêu cầu khôi phục
  N->>S: resetPasswordForEmail
  N-->>U: Thông báo trung lập
  S->>M: Gửi mã qua SMTP
  U->>N: Email, mã và mật khẩu mới
  N->>S: verifyOtp với loại recovery
  alt Mã hợp lệ
    N->>S: updateUser
    N->>N: Hủy các phiên ứng dụng cũ
    N->>S: Thu hồi phiên Supabase
    N-->>U: Yêu cầu đăng nhập lại
  else Mã sai hoặc hết hạn
    N-->>U: Từ chối thay đổi
  end
```

## Luồng chấm bài

```mermaid
sequenceDiagram
  participant U as Trình duyệt
  participant N as API
  participant D as Cơ sở dữ liệu
  participant A as OpenAI
  alt Đáp án và đối chiếu nhanh
    U->>N: POST /api/grade
    N->>N: Tra học liệu theo ID, kiểm tra câu trả lời
  else Chấm AI theo mục tiêu khi có khóa
    U->>N: POST /api/grade/ai, bài làm và đồng ý
    N->>D: Xác minh phiên, chủ tài khoản và hạn mức
    N->>A: Đề cùng văn bản hoặc WAV
    A-->>N: Nhận xét 4 tiêu chí
    N->>N: Kiểm tra cấu trúc, tính tổng
  end
  N-->>U: Điểm và phản hồi
  opt Đã đăng nhập
    U->>N: PUT tiến độ kèm revision
    N->>D: Ghi có điều kiện theo chủ sở hữu
    D-->>N: Phiên bản mới hoặc xung đột
    N-->>U: Trạng thái đồng bộ
  end
```

## Ranh giới dữ liệu

- Khách trên web công khai lưu bài trong tab. Trên Alpha, người dùng đã đăng nhập có thể xem và xác nhận nhập theo nhóm ở `/#transfer`.
- Giao diện sáng tối, màu nhấn, bốn bài bổ sung cũ và bản thu gắn với tên miền. Đổi địa chỉ không tự chuyển các nội dung cục bộ này.
- Trình duyệt lưu bản thu trong IndexedDB theo namespace. Khi chọn chấm Nói bằng AI, trình duyệt chuyển bản thu sang PCM 16 kHz, một kênh rồi gửi WAV cho máy chủ. API chấm không ghi bản WAV vào SQLite.
- Chỉ cổng Sites cấp danh tính cho Worker. Khi tự triển khai, adapter Node bỏ qua danh tính do trình duyệt khai báo và tra phiên theo cookie HttpOnly. Chỉ chạy Worker sau cổng Sites.
- Mỗi lần lưu kiểm tra người dùng, nguồn yêu cầu, namespace và phiên bản. Nếu có xung đột, xuất bản sao ở Hồ sơ trước khi tải lại bản mới. Dữ liệu được chia theo loại, hai thiết bị sửa cùng một loại có thể phải xử lý xung đột.
- Đáp án phục vụ tự học có trong tài nguyên phía trình duyệt. Kết quả là số đo luyện tập do học viên quản lý. Thi có giám sát cần hệ thống phân phối đề, kiểm soát thời gian và lưu điểm độc lập.
- SQLite cần ổ đĩa bền vững và một tiến trình Node khi chạy cấu hình này. Sao lưu cả tệp SQLite bằng cơ chế backup nhất quán và giữ bản sao ngoài thư mục công khai. Người quản trị cần bảo vệ bản sao như dữ liệu tài khoản.
## Alpha 6 · Phòng riêng và kết quả cờ

```mermaid
erDiagram
  LEARNERS ||--o{ PROGRESS : saves
  LEARNERS ||--o{ STUDY_ROOMS : hosts
  LEARNERS o|--o{ STUDY_ROOMS : joins
  LEARNERS ||--o{ CHESS_RESULTS : white
  LEARNERS ||--o{ CHESS_RESULTS : black
  LEARNERS {
    text learner_id PK
    text namespace UK
  }
  PROGRESS {
    text learner_id PK,FK
    text kind PK
    int revision
    text content
  }
  STUDY_ROOMS {
    text token PK
    text host FK
    text guest FK
    text track
    int revision
    text state
    int expires
    text finish_key
  }
  CHESS_RESULTS {
    text result_id PK
    text white_id FK
    text black_id FK
    int delta
    int finished_at
  }
```

Mỗi phòng nhận một người thứ hai qua cập nhật có điều kiện. Trình duyệt gửi nước đi. Máy chủ dựng lại ván, kiểm tra kết quả, ghi phiên bản mới và bản ghi Elo trong cùng một giao dịch. Chỉ lần cập nhật giữ mã kết thúc vừa sinh được ghi điểm. Điểm Trắng thay đổi theo `delta`, Đen theo số đối của `delta`. Khi xóa phòng quá hạn, bảng kết quả vẫn giữ điểm. Không xuất mã phòng và lịch sử đối thủ trong bản sao tiến độ cá nhân.

Mục tiêu từng môn nằm trong nhóm `goals` của `progress`. XP được tính lại từ ngày hoạt động cá nhân. Thẻ học ngoại tuyến tách khỏi dữ liệu đăng nhập và tiến độ. Xem [luồng học mới](MEW-ALPHA.md) và [giao thức phòng](API.md).
### Lưu kết quả đầu vào trên Alpha v10

Nhóm `diagnostics` trong bảng `progress` giữ lựa chọn của lượt hoàn thành gần nhất cho từng môn. Khóa dữ liệu vẫn gồm mã người học và tên nhóm. Nháp trong ngày được tách khỏi kết quả này. Điểm được tính lại theo đề và lựa chọn. `goals` giữ mục tiêu và báo cáo theo lịch. Người học quyết định khi nào áp dụng gợi ý. Hệ thống dùng chung cơ chế kiểm tra phiên bản, xuất, nhập và khôi phục nên không cần đổi cấu trúc bảng.
## Dữ liệu của Alpha v13

```mermaid
erDiagram
    learners ||--o{ progress : "lưu theo nhóm dữ liệu"
    learners ||--o{ study_clubs : "làm chủ nhóm"
    learners ||--o{ study_club_members : "tham gia"
    learners ||--o| study_club_limits : "có hạn mức"
    study_clubs ||--|{ study_club_members : "bao gồm"
    study_club_members ||--o{ study_club_cheers : "gửi"
    study_club_members ||--o{ study_club_cheers : "nhận"
    admin_questions ||--|{ admin_question_versions : "có phiên bản"
    progress {
      text learner_id PK, FK
      text kind PK
      integer revision
      text content
    }
    study_clubs {
      text club PK
      text owner FK
      text track
      integer goal
      integer capacity
      text invitation UK
      integer valid_until
    }
    study_club_members {
      text club PK, FK
      text learner PK, FK
      text member UK
      text nick
      integer joined
    }
    study_club_cheers {
      text club PK, FK
      text sender PK, FK
      text recipient PK, FK
      text day
    }
    admin_questions {
      text id PK
      text track
      text level
      integer version
      integer live_version
      text status
    }
    admin_question_versions {
      text item_id PK, FK
      integer version PK
      text content
      text action
      text actor_key
    }
```

Sơ đồ nêu các cột chính. [Nhóm học](../drizzle/0006_community.sql) gắn người gửi và nhận lời cổ vũ với cùng một nhóm. Mã mời ngẫu nhiên chỉ lưu dưới dạng băm. Máy chủ đếm các ngày có hoạt động từ `progress.study` kể từ ngày gia nhập, theo tuần ở Việt Nam. Chỉ trả số ngày, trạng thái hôm nay, biệt danh, mã thành viên trong nhóm, vai trò và thông tin cổ vũ cho thành viên. Điểm tự học và xu chưa có xác minh độc lập để dùng làm chứng chỉ hoặc thanh toán.

[Biên tập](../drizzle/0007_admin_content.sql) lưu nội dung từng phiên bản và dùng `live_version` để đọc đúng bản đang phát hành. Mã người sửa trong lịch sử là mã nội bộ. Phiên bản công khai không trả mã này, ghi chú nguồn hoặc bản nháp. Câu tự luyện có đáp án công khai nên cần tách riêng kho thi khi triển khai kiểm tra chính thức.

Ba loại `curriculum`, `workshop` và `rewards` dùng chung cơ chế phiên bản của `progress`. Không sao chép thành viên nhóm, mã mời, quyền quản trị hay lịch sử xuất bản qua tệp chuyển tiến độ. Tệp cá nhân chỉ chứa kết quả bài bổ sung theo mã câu, không có bản sao nội dung do giáo viên soạn.
