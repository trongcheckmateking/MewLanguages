# Phòng hội thoại có kịch bản

- Vào **Gia sư Mew → Trò chuyện với Mew**, hoặc **Đối thoại và phát âm → Trò chuyện theo kịch bản**.
- Thử tiếng Anh (`#talk/toeic/t0/chat`), tiếng Trung (`#talk/hsk/1/chat`) và tiếng Nhật (`#talk/jlpt/n5/chat`). Mỗi ngôn ngữ có sáu tình huống gồm bốn lượt; lời nhắc theo mốc học.
- Có thể nhập câu trả lời, nói để nhập chữ rồi sửa, hoặc tự thu và nghe lại. Khi trình duyệt không hỗ trợ nhận dạng hoặc từ chối micro, vẫn có thể dùng chữ. Nút đọc mẫu dùng giọng có sẵn trên thiết bị.
- Có thể hỏi ngắn về yêu cầu, xin gợi ý hoặc cách đọc. Đây là trợ giúp theo kịch bản. Phần đối thoại AI hiện có là chế độ khác, phụ thuộc vào cấu hình và hạn mức của máy chủ; nâng cấp này không bật API trả phí.
- Mew chỉ so với một câu mẫu hoặc đo âm lượng và khoảng nghỉ trên bản thu. Không dùng kết quả này làm điểm phát âm hay điểm thi. Trình duyệt có thể gửi âm thanh đến dịch vụ nhận dạng của riêng nó sau khi người học chọn nói để nhập chữ. Luồng tự thu/nghe lại không gửi bản thu; bản thu này bị bỏ khi sang lượt. Hồ sơ chỉ ghi việc đã hoàn thành tình huống, không giữ câu trả lời hay bản thu của phòng.
- Kiểm tra trên Android thật: mở phòng bằng Chrome, cho phép và từ chối quyền micro ở hai lượt riêng, sửa chữ trước khi bấm gửi, thử nghe chậm và tự thu/nghe lại. Dùng ô nhập chữ nếu trình duyệt không nhận giọng. Chạy `node --test tests/speaking-room.test.mjs` để kiểm tra các kịch bản, kết quả cục bộ, huỷ phiên nhận dạng và ghi nhận hoạt động.
