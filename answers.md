# Bài 09 · Tách phần lịch

## Rà soát trước khi sửa

Đối chiếu server/index.js ở 9a5ac47 với tests/booking.api.test.js và tests/safety.api.test.js. Cột cuối nêu những ca còn thiếu ở thời điểm đó. Ký hiệu **mới** đánh dấu bốn ca đã bổ sung trong tests/characterization.api.test.js.

| Đường API | Đã kiểm tra | Ca còn thiếu lúc rà soát |
|---|---|---|
| GET /api/health | 200 sau JSON lỗi | Nội dung chính xác của phản hồi |
| GET /api/rooms | Khung giờ đã đặt theo ngày, mở lại sau hủy | Không truyền date, thứ tự nhiều khung giờ |
| GET /api/bookings | Đọc lịch sau đặt và hủy | **Mới** · Loại lịch của người khác, sắp theo ngày, giờ bắt đầu rồi ID khi trùng giờ |
| POST /api/bookings | Đặt đơn, dữ liệu sai, chồng giờ, giờ liền kề, lặp và trùng một phần | **Mới** · Trùng toàn bộ dù skipConflicts bật vẫn trả 409 và không thêm dòng. Còn thiếu owner toàn khoảng trắng |
| PATCH /api/bookings/:id/cancel | Hủy đơn, hủy các buổi tiếp theo, lịch đã qua, ID sai, JSON lỗi | Scope lạ, cả chuỗi đã qua |
| POST /api/bookings/:id/cancel | Chưa có test cho phương thức này | **Mới** · Không gửi body, lần đầu 200 kèm ID, lần hai 200 với danh sách rỗng |
| PATCH /api/bookings/:id/reschedule | Đổi thành công, sai giờ, trùng giờ, ID sai, lịch đã qua hoặc đã hủy | **Mới** · JSON hỏng trả 400 và lịch giữ nguyên. Còn thiếu kiểm tra khung giờ phòng sau khi đổi thành công |
| /api/* còn lại | Chưa kiểm tra trực tiếp | Sai đường hoặc phương thức trả 404 |

## Đối chiếu kết quả

Chạy npm ci với Node 24.18.0, sau đó chạy npm test ở từng mốc. Mỗi máy chủ test dùng SQLite tạm.

| Commit | Tổng | Đạt | Lỗi | Tệp thay đổi |
|---|---:|---:|---:|---|
| [9a5ac47](evidence/initial.txt) | 27 | 27 | 0 | Bản gốc gồm 20 test API và 7 test ngày giờ |
| [beff999](evidence/before.txt) | 31 | 31 | 0 | Thêm tests/characterization.api.test.js |
| [340b5ad](evidence/after.txt) | 31 | 31 | 0 | Thêm server/bookings.js và sửa server/index.js |

[Nhật ký Git](evidence/git.txt) ghi kết quả git log --oneline --reverse và git diff --name-status giữa các mốc. Lệnh git diff --exit-code beff999 340b5ad -- tests trả 0. Không có test nào bị sửa hoặc bỏ qua khi tách mã.

Hàm handleBookings xử lý đọc, đặt, hủy và đổi giờ. server/index.js tiếp tục phục vụ giao diện, health, phòng và trả 404 nếu chưa có phản hồi.

## Hành vi đáng lưu ý được giữ nguyên

- Hủy lại lịch tương lai đã hủy vẫn trả 200 với cancelledIds rỗng.
- Chỉ giá trị following kích hoạt hủy các buổi tiếp theo. Scope lạ được xử lý như hủy một buổi.
- Có thể đặt lịch trong quá khứ, nhưng không thể hủy đơn hoặc đổi giờ khi lịch đã bắt đầu.

## Kiểm tra trên web

Sau npm run build, chạy bản dựng trên Chrome headless với CSDL tạm. Dùng tài khoản mặc định Nam, Phòng Sen, 09:00–10:00.

| Thao tác | Kết quả sau khi tải lại Lịch của tôi |
|---|---|
| [Đặt Họp đơn Ex09 ngày 17/03/2027](evidence/01-single.png), chọn Hủy lịch rồi Xác nhận hủy | [Thẻ vẫn còn, hiện Đã hủy và mất nút hủy](evidence/02-single-cancelled.png) |
| [Đặt Họp tuần Ex09 vào đúng giờ vừa giải phóng, lặp 4 tuần](evidence/03-series.png), chọn Hủy các buổi còn lại từ buổi đầu | [Cả 4 buổi ngày 17/03, 24/03, 31/03 và 07/04/2027 đều hiện Đã hủy](evidence/04-series-cancelled.png) |
