# Tìm mã để sửa MEW

| Việc cần làm | Bắt đầu tại |
| --- | --- |
| Sửa lượt học, lịch ôn, từ điển hoặc ghi chú | `dist/client/features/daily/` và `tests/daily.test.mjs` |
| Sửa sổ đối chiếu hoặc lời giải Aptis | `dist/client/features/aptis/compare.js` và `dist/client/features/aptis/solution.mjs` |
| Sửa danh sách tải và bài tập ngoại tuyến | `dist/client/reader-worker.js` và `dist/client/pocket-practice.js` |
| Sửa giao diện phòng thi hoặc cách điều hướng trong lượt | `dist/client/features/exams/exams.js` |
| Sửa thứ tự đáp án, đồng hồ hoặc tính điểm | `dist/client/features/exams/exam-engine.mjs` |
| Sửa dữ liệu đề và nội dung nghe | `dist/client/features/exams/`, `dist/client/data/`, `media/` |
| Sửa hội thoại mẫu hoặc quyền dùng micro | `dist/client/features/speaking/`, `dist/client/media.js` |
| Sửa tải tiến độ, đồng bộ hoặc nhập bản sao | `dist/client/features/account/`, `server/transfers.mjs` |
| Sửa chương trình học, gia sư hoặc truyện | `features/curriculum/`, `features/mentor/`, `features/stories/` trong `dist/client/` |
| Sửa nhiệm vụ, nhóm học hoặc quản trị | `features/rewards/`, `features/community/`, `features/editorial/` trong `dist/client/` |
| Sửa đường dẫn chung hoặc dựng khung trang | `dist/client/app.js`, `dist/client/shell.js`, `dist/client/room-nav.js` |
| Sửa API, lược đồ hoặc kiểm thử | `server/`, `drizzle/`, `tests/` |

## Dựng giao diện từ bản 23

- `dist/client/styles.css` giữ thứ tự các tệp giao diện. Mã nguồn trong từng tính năng vẫn là nơi chỉnh sửa chính.
- `npm run build` chạy `scripts/prepare-client.mjs` để tạo CSS và các mô-đun trong `dist/client/assets/packed/`. Thư mục này do công cụ sinh ra. Khi sửa giao diện trong lúc máy chủ thử đang mở, chạy `node scripts/prepare-client.mjs` và tải lại trang.
- Kiểm tra đường dẫn và kích thước bằng `tests/feature-layout.test.mjs` và `tests/mobile-recap.test.mjs`. Số yêu cầu khi mở trang chỉ tính CSS và JavaScript có liên kết tĩnh, bỏ qua tải động, hình ảnh, phông chữ và API.

## Cách làm việc

- Nghiệp vụ riêng để trong thư mục của tính năng. Tiện ích dùng chung chỉ tách
  khi có nhiều nơi sử dụng, không tạo lớp trung gian chỉ để đổi tên.
- JavaScript dùng hai dấu cách, dấu nháy đơn và dấu chấm phẩy theo cấu hình
  Prettier. Chạy `npm run format` rồi `npm run format:check`.
- Chạy `npm run verify` sau khi sửa. Audio, WASM, dữ liệu nét viết và bundle
  máy chủ được dựng từ nguồn, không chỉnh trực tiếp để sửa lỗi.
- Định dạng và di chuyển tệp không nên thay đổi URL theo hash, quyền truy cập,
  nghĩa bài tập hay mã câu hỏi đã lưu. Thay đổi hành vi phải có kiểm thử riêng.
- Khi đưa lên Alpha Cloudflare, dựng bằng `MEW_SPLIT_ENGINE=1 npm run build`.
  Máy cờ Full vẫn chỉ tải theo yêu cầu; build chia WASM thành mảnh 16 MiB và
  máy chủ ghép theo luồng. Build cục bộ mặc định vẫn dùng tệp WASM nguyên.
