# Mew và XP

Từ trang chủ, chọn **Nhiệm vụ hôm nay** để vào `#pet`. Bạn có thể làm bài từ các liên kết trên màn hình này hoặc từ lớp học. Khi về lại `#pet`, chọn **Nhận xu** ở từng nhiệm vụ đã xong.

| Nhiệm vụ | Điều kiện trong ngày | Xu |
| --- | --- | ---: |
| Khởi động | Có ít nhất một hoạt động học đã ghi nhận | 5 |
| Thử sức | Hoàn thành một bài phù hợp, ví dụ một vòng theo trình độ, bài của giáo viên, bài của gia sư hoặc bài thi | 10 |
| Đổi gió | Có ba hoạt động học khác nhau | 15 |
| Rương ngày | Đã nhận cả ba phần thưởng trong ngày | 10 |

Một hoạt động có thể góp vào nhiều nhiệm vụ. Chẳng hạn, làm trọn vòng luyện đầu tiên mở cả Khởi động và Thử sức. Phiên tập trung 25 phút được tính là một hoạt động mỗi ngày. Mở đường dẫn và chọn việc muốn làm không tạo hoạt động. Nhận đủ ba phần thưởng tự mở rương. Tổng tối đa là 40 xu mỗi ngày.

Nhiệm vụ đổi ngày theo lịch của thiết bị. Nếu màn hình mở qua nửa đêm, lần bấm tiếp theo sẽ cập nhật ngày trước khi xử lý giao dịch. Xu đã nhận và phụ kiện đã mua được giữ lại. Các phần chưa nhận của ngày cũ hết hạn.

## Chơi và học

- Mỗi hoạt động mới trong ngày cho 10 XP, tối đa 50 XP. Mỗi 100 XP tăng một cấp. Điểm, chuỗi và số ngày học dùng chung phép tính `growth` với màn hình mục tiêu.
- Bốn huy hiệu giữ điều kiện cũ. **Bước đầu tiên** cần 10 XP, **Ba ngày liền** cần chuỗi hiện tại ít nhất 3 ngày, **Bảy ngày học** cần 7 ngày tích lũy và **300 XP** cần 300 XP.
- Chạm vào Mew để vuốt ve hoặc mời cá. Có thể tắt **Lời thoại vui của Mew** dưới huy hiệu. Trò lật thẻ có ba cặp, không giới hạn thời gian. Hai thẻ sai giữ nguyên tới lần chọn tiếp theo.
- Chọn một trong sáu phụ kiện để thử. Chỉ nút **Mua và mặc** mới trừ xu. Mặc lại món đã có luôn miễn phí. Chăm mèo, chơi, mua sắm và nhận xu đều không phát sinh XP hay ngày học.

## Tích hợp và dữ liệu

`rewardSummary(days, today, data)` trong `dist/client/features/rewards/rewards-model.mjs` phục vụ cả trang chủ và màn hình chi tiết. `days` là `readDoc('study')?.days`, `today` là `dayKey()` và `data` là `readDoc('rewards')`. Chỉ các khóa có giá trị `true` trong ngày tham gia nhiệm vụ. `isChallenge` nhận diện nhóm bài thử sức qua tiền tố sự kiện. Khi thêm học liệu, gọi `log` sau khi người học thực hiện bài và thêm kiểm thử cho loại sự kiện mới. Giữ khóa ổn định cho cùng một hoạt động để học lại trong ngày không cộng lặp.

Tài liệu `rewards` dùng cùng `readDoc` và `saveDoc` với phần học. Khách trên máy chủ lưu theo tab. Bản chạy ở chế độ cục bộ lưu trên thiết bị. Tài khoản đã đăng nhập dùng hàng đợi đồng bộ và cơ chế kiểm tra phiên bản hiện có. Mỗi ván lật thẻ chỉ nằm trong bộ nhớ của trang. Ngày hoàn thành ván gần nhất được lưu.

| Trường | Ý nghĩa |
| --- | --- |
| `claims` | Ngày theo mẫu `YYYY-MM-DD` và tổng các bit 1, 2, 4 tương ứng ba phần đã nhận. Giá trị 7 tính thêm rương. Tối đa 3.650 ngày, giới hạn tài liệu 64.000 byte. |
| `owned`, `outfit` | Danh sách mã duy nhất gồm khăn mặc định và các món đã mua, cùng mã món đang mặc |
| `humor` | Cho phép lời thoại vui |
| `care`, `play` | Ngày mời cá và ngày ghép đủ ba cặp gần nhất |
| `at` | Thời gian cập nhật tính bằng mili giây để chọn tùy chọn mới hơn khi nhập bản sao |

Số dư được tính lại từ phần thưởng đã nhận trừ tổng giá phụ kiện. Việc đổi giá hoặc đổi thứ tự nhiệm vụ cần kèm chuyển đổi dữ liệu cũ. Khi nhập bản sao, `mergeRewards` gộp bit cùng ngày, giữ phụ kiện hiện có và chỉ thêm món trong khả năng chi trả. Nếu hai thiết bị ngoại tuyến dùng cùng số xu cho hai món khác nhau, món đã có tại nơi nhập được ưu tiên. Nếu kết quả vượt giới hạn, màn hình nhập giữ bản hiện tại theo mặc định.

**Giới hạn tin cậy.** Máy chủ kiểm tra cấu trúc, ngày hợp lệ, mã phụ kiện, tính duy nhất và số dư không âm. Nhật ký học và đồng hồ do thiết bị cung cấp. Xu chỉ dùng để đổi đồ trang trí. Các quyền lợi có giá trị thực hoặc thứ hạng cạnh tranh cần sổ giao dịch và xác nhận kết quả học độc lập phía máy chủ.

## Kiểm tra

Chạy `node --test tests/rewards.test.mjs tests/design.test.mjs` từ thư mục gốc. Kiểm tra thủ công với hồ sơ thử như sau.

1. Làm một bài theo mức. Mở lại trang chủ, nhận hai thưởng đầu, bấm lại và tải lại trang. Ví phải giữ nguyên 15 xu.
2. Làm thêm hai hoạt động khác. Nhận phần cuối và xác nhận ví cộng cả rương một lần, tổng 40 xu nếu chưa mua đồ.
3. Thử phụ kiện, bỏ thử, mua, mặc lại khăn và tải lại. Kiểm tra số dư và món đang mặc. Tắt lời thoại, mời cá rồi chơi hết một ván bằng bàn phím. Xác nhận XP không thay đổi.
4. Xuất bản sao và nhập lại hai lần trên hồ sơ thử. Kiểm tra xu, huy hiệu và phụ kiện. Thử đổi giao diện sáng, tối, giảm chuyển động và thu nhỏ màn hình.
