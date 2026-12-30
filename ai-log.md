# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Rà soát chỉ đọc starter-booking-app, liệt kê tất cả đường API và trường hợp chưa test, đề xuất 3+ ca giữ hành vi. Báo lại ngay, không sửa file. | Danh sách API, khoảng trống và bốn ca đề xuất | Đối chiếu server/index.js với hai bộ test API và 27 test ban đầu. |
| 2 | Trong ex09, chỉ thêm tests/characterization.api.test.js cho POST cancel không body và hủy lại, POST lặp trùng hết với skipConflicts, PATCH đổi giờ JSON hỏng không đổi dữ liệu, GET lọc owner và sắp xếp. Chạy test rồi commit riêng file này trước refactor. Dùng thư mục ex09 làm gốc Git. | beff999 thêm bốn test | Đọc từng assertion, kiểm tra git show --stat và chạy lại npm test trước khi giao tách mã. |
| 3 | Trong ex09, tách các đường /api/bookings và đường con sang server/bookings.js. Giữ nguyên hành vi và phần phòng, health, giao diện, 404 trong server/index.js. Không sửa test. Chỉ commit hai file server này, báo lại. | 340b5ad tách handleBookings | Đọc danh sách file đổi, so thư mục tests, chạy npm test, build và thử đặt, hủy đơn, hủy chuỗi trên Chrome. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

Không thấy agent làm lệch trong phạm vi đã kiểm. Commit test đứng trước commit tách mã. Cả hai mốc đều đạt 31/31 test, thư mục tests không đổi. Sau khi tải lại trang, lịch đơn và cả bốn buổi lặp vẫn hiện Đã hủy. Đã ghi các hành vi lạ vào answers.md và giữ nguyên trong mã.
