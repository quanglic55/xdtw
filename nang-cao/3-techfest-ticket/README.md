# Website 3 · Techfest Ticket

Bán vé sự kiện (sự kiện mẫu). Chạy bằng Live Server (xem README ở thư mục gốc).

| Trang | File JS | Điểm chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | Đếm ngược ngày/giờ/phút/giây tới `event.start`; số ghế còn trống |
| `lich-trinh.html` | `lich-trinh.js` | Tab theo ngày, lọc theo chủ đề, ★ “Lịch của tôi”, cảnh báo trùng giờ, tải file `.ics` |
| `chon-ghe.html` | `chon-ghe.js` | Sơ đồ từ mảng 2 chiều `data/seats.json`, mỗi ghế là `<button>`, tối đa 4 ghế, giữ ghế vào `sessionStorage` |
| `thanh-toan.html` | `thanh-toan.js` | Đếm ngược giữ ghế 10:00, hết giờ thì nhả ghế; kiểm tra email, mã SV bằng regex; tạo vé |
| `ve-cua-toi.html` | `ve-cua-toi.js` | Thẻ vé có mã QR (thư viện qrcode-generator qua CDN), tab theo ngày, in vé với `@media print` |

- Giá vé theo hàng ghế: VIP (A–B), Tiêu chuẩn (C–E), Sinh viên (F–G, cần mã SV dạng `27A1001`). Xem `data/event.json`.
- `js/seats.js`: gộp ghế đã bán trong `data/seats.json` với ghế bạn đã mua (localStorage `sold`).
- Lưu trữ: localStorage `mySessions`, `tickets`, `sold`; sessionStorage `hold` (mất khi đóng tab).
- Không tải được thư viện QR (mất mạng) thì vé hiện mã bằng chữ.

**Gợi ý mở rộng:** chọn ghế liền nhau tự động; mã giảm giá theo hạng vé; gửi vé qua email (giả lập).
