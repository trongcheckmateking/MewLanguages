# TOEIC-style: Đề luyện 03

Đây là 200 câu Nghe–Đọc tự biên soạn, không lấy câu, mã, hình minh họa hoặc MP3 từ các đề đã có. Bản luyện không phải do ETS phát hành, không ước lượng điểm thi và chưa được giáo viên hiệu chuẩn độ khó.

- Phần 1–4: 6 + 25 + 39 + 30 câu, 45 phút. Phần 1 dùng sáu hình minh họa vector riêng thay ảnh chụp, Phần 3 và 4 không có câu đối chiếu biểu đồ. Giọng tiếng Anh tổng hợp bằng Flite, người học chủ động phát lại.
- Phần 5–7: 30 + 16 + 54 câu, 75 phút. Bốn văn bản điền khuyết đều có mục điền cả câu; đọc hiểu có văn bản đơn, cặp văn bản và bộ ba văn bản.
- Học liệu ở `dist/client/features/exams/paper-three/`, hình ở `dist/client/assets/p03/`. Không đổi mã câu hay đáp án của đề đã phát hành; tạo phiên bản khác nếu cần sửa câu hoặc cách chấm.
- `npm run verify` khôi phục âm thanh từ các ZIP trong `media/` và kiểm tra form, máy chấm, đồng hồ cùng tính hợp lệ của bản sao. Chỉ cần chạy `node tools/build_paper_three_audio.mjs` (Node, Python 3 và FFmpeg có libflite) hoặc `python3 tools/draw_paper_three.py` khi làm phiên bản học liệu mới.

Luồng kiểm thử: **TOEIC → Phòng luyện đề → Đề luyện 03**, phát một câu nghe, trả lời rồi mở lại bài; chuyển sang Reading, nộp và kiểm tra lời giải. Công cụ luyện theo Part cũng cho phép chọn riêng Đề 03.
