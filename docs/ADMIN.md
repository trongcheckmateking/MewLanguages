# Biên tập và xuất bản câu hỏi bổ sung

Mở **Tổng quan tài khoản → Quản trị học liệu** hoặc `/#admin`. Học viên làm bài ở `/#workshop/<track>/<level>`. Kho bổ sung dùng cùng môn và mốc với lộ trình chính. Trong mô hình hiện tại, mỗi môi trường có một tài khoản quản trị. Người soạn có thể tự duyệt, chưa có bước bắt buộc để một người thứ hai phê duyệt.

## Thiết lập

1. Sao lưu cơ sở dữ liệu trước khi nâng cấp. Bản Node dùng `scripts/sqlite.mjs` để áp dụng các tệp SQL còn thiếu lúc khởi động. Với D1, áp dụng các migration theo thứ tự đến [0007_admin_content.sql](../drizzle/0007_admin_content.sql) trước khi mở API mới.
2. Khi tự triển khai, cấu hình [đăng nhập](API.md) với `PUBLIC_ORIGIN`, `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY`. Dùng đúng nguồn công khai của trang. Chế độ học thử cục bộ không cấp quyền quản trị.
3. Đăng nhập đúng tài khoản quản trị. Đối chiếu `namespace` của `GET /api/me` với bản ghi `learners` của tài khoản đã xác minh. Đặt biến môi trường máy chủ `MEW_ADMIN_NAMESPACE` bằng giá trị này rồi khởi động lại máy chủ. Không đưa giá trị thật vào Git hoặc mã giao diện.
4. Kiểm tra bằng một tài khoản học viên khác. Trang `/#admin` phải từ chối truy cập. Bỏ biến quản trị và khởi động lại để thu hồi quyền. Quyền này cũng cho phép xử lý góp ý và xem thống kê theo [quyền hiện có](API.md).

## Quy trình biên tập

1. Trong **Theo dõi chất lượng**, chọn mốc còn ít câu bổ sung rồi chọn **Soạn câu hỏi**. Soạn một câu trắc nghiệm, chọn một đáp án, viết lời giải gắn với ngữ cảnh và ghi nguồn. Chỉ dùng tài liệu được phép công khai. Tránh thông tin cá nhân trong mọi trường, kể cả nguồn.
2. Xem trước và **Lưu bản nháp**. Khi đã kiểm tra đáp án, lời giải, mốc và quyền sử dụng, đánh dấu xác nhận rồi **Gửi duyệt**. Kiểm tra lại nội dung trong hàng chờ trước khi **Xuất bản**. Có thể mở lớp học từ màn hình chi tiết.
3. Khi sửa câu đã đăng, học viên tiếp tục thấy bản cũ đến khi bản mới được xuất bản. Nếu cần ngừng hiển thị ngay, chọn **Gỡ khỏi lớp**. Thao tác này giữ lịch sử và đưa bản biên tập về trạng thái nháp.
4. Để quay lại nội dung trước đó, mở **Nhật ký phiên bản → Dùng làm bản nháp** rồi lưu và duyệt lại. Không được đổi môn hoặc mốc của câu đã tạo. Nếu chọn nhầm mốc, hãy gỡ bản cũ và tạo câu ở mốc đúng.
5. Khi gặp xung đột do tab khác đã cập nhật, sao chép phần đang soạn rồi mở bản mới nhất để đối chiếu. Tránh tải lại trang khi còn thay đổi chưa lưu.

**Theo dõi chất lượng** có số câu chờ duyệt trên bảy ngày, góp ý học liệu chưa giải quyết, số lần gọi AI thất bại trong ngày UTC và độ phủ câu bổ sung. Các bộ đếm áp dụng toàn kho. Bộ lọc trạng thái xét bản biên tập mới nhất, nên một câu đang sửa có thể vừa thuộc nhóm nháp vừa có bản đang mở cho học viên.

## Dữ liệu và quyền riêng tư

| Bảng hoặc trường | Mục đích |
| --- | --- |
| `admin_questions.id` | UUID v4 của câu hỏi, được máy chủ cấp |
| `admin_questions.version` | Phiên bản làm việc, tăng sau mỗi thao tác thành công |
| `admin_questions.live_version` | Trỏ tới phiên bản công khai của cùng câu, có thể trống |
| `admin_question_versions(item_id, version)` | Khóa ghép lưu lịch sử theo câu, gồm nội dung, thao tác, trạng thái, thời gian UTC và mã băm người thao tác |
| `admin_question_versions.actor_key` | Mã băm định danh dùng nội bộ để kiểm tra khi có sự cố. Không trả qua API |
| `learner_reports`, `ai_usage` | Chỉ lấy số liệu tổng hợp để theo dõi chất lượng |

Máy chủ đối chiếu phiên đăng nhập, bản ghi tài khoản và `X-Mochi-Learner`. Thay đổi bản hiện tại và ghi lịch sử nằm trong cùng một giao dịch. Dùng kết quả công khai để luyện tập vì API trả sẵn đáp án và lời giải. Gỡ câu ngăn lượt tải tiếp theo, không thu hồi dữ liệu người học đã tải. Nhật ký hiện được giữ cho đến khi đơn vị vận hành xử lý dữ liệu theo chính sách lưu giữ của mình.

## API

| Yêu cầu | Phạm vi |
| --- | --- |
| `GET /api/content?track=toeic&level=t0&offset=0` | Công khai, tối đa 20 câu đã xuất bản. Không kèm nguồn, người soạn hoặc bản nháp |
| `GET /api/admin/content` | Quản trị, tối đa 12 câu mỗi trang. Cho lọc theo `track`, `level` kèm `track`, `status` và `offset`. Trả thêm `metrics` và `coverage` |
| `GET /api/admin/content?id=<uuid>&offset=0` | Quản trị, trả `current` và tối đa 10 phiên bản gần nhất theo thứ tự giảm dần |
| `POST /api/admin/content` | Quản trị, cùng nguồn, JSON tối đa 16.500 byte |

Các trang trả `items` và `nextOffset`. Hết dữ liệu khi `nextOffset` bằng `null`. Máy chủ chuẩn hóa chữ hoa, chữ thường, khoảng trắng và Unicode khi phát hiện phương án trùng. Câu hỏi dài 3–640 ký tự, mỗi phương án 1–220 ký tự, giải thích 12–1.000 ký tự và nguồn 3–240 ký tự. Chỉ số đáp án tính từ 0 trong 3 hoặc 4 phương án.

Ví dụ tạo bản nháp cho lớp TOEIC 0 – 200

```json
{
  "action": "create",
  "question": {
    "track": "toeic",
    "level": "t0",
    "prompt": "The train ___ here at eight every day.",
    "choices": ["stops", "stop", "stopping"],
    "answer": 0,
    "explanation": "The train là chủ ngữ số ít. Lịch trình lặp lại dùng hiện tại đơn nên chọn stops.",
    "source": "MEW tự soạn"
  }
}
```

Khi tạo thành công, máy chủ trả HTTP 201 với `id`, `version`, `status` và `liveVersion`. Những thao tác tiếp theo cần `id` và `version` mới nhất. Dùng `action=save` kèm `question` đầy đủ để chỉnh sửa, `action=review` kèm `confirmed=true` để gửi duyệt, `action=publish` để xuất bản và `action=unpublish` để gỡ bài. Máy chủ từ chối ghi đè bản mới hơn với HTTP 409.

## Kiểm tra trước khi đưa vào sử dụng

Chạy `npm run build` rồi `node --test tests/admin.test.mjs`. Bài kiểm tra dùng SQLite trong bộ nhớ, bao gồm thu hồi quyền, kiểm tra cùng nguồn, phiên bản xung đột, hoàn tác giao dịch khi ghi lịch sử lỗi, phân trang và cách ly bản nháp. Sau triển khai, dùng tài khoản quản trị tạo một câu thử, kiểm tra bằng cửa sổ khách trước và sau khi đăng, sau đó gỡ câu và tải lại lớp để xác minh.
