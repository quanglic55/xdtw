# Website 2 · LIC Canteen

Đặt món căng tin. Chạy bằng Live Server (xem README ở thư mục gốc).

| Trang | File JS | Điểm chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | Chip nhóm món dính đầu trang (sticky), nút + thêm vào giỏ |
| `mon.html` | `mon.js` | Cỡ (radio), topping (checkbox), số lượng; `calcPrice()` tính lại mỗi lần `change` |
| `thanh-toan.html` | `thanh-toan.js` | Khung giờ hết chỗ bị `disabled`, ô phòng học chỉ hiện khi giao tới lớp, mã `LIC10`, tạo đơn |
| `theo-doi.html` | `theo-doi.js` | `setInterval` cập nhật trạng thái mỗi 5 giây (giả lập), đồng hồ mm:ss, `clearInterval` khi xong, đánh giá sao |
| `lich-su.html` | `lich-su.js` | Thống kê bằng `reduce`, lọc theo tháng, tìm theo món (debounce), “Đặt lại” |

- Dùng chung: `components/site-header.js`, `components/cart-drawer.js` (ngăn kéo giỏ hàng, mở bằng sự kiện `cart:open`, đóng bằng Esc hoặc bấm nền), `components/site-footer.js`.
- `js/cart.js`: `addItem`, `updateQty`, `removeItem`, `subtotal`, `discount`; mỗi thay đổi phát sự kiện `cart:change`.
- `js/orders.js`: đơn hàng; trạng thái tính theo thời gian đã trôi qua nên tải lại trang vẫn đúng.
- Dữ liệu: `data/menu.json`, `data/orders.json` (đơn mẫu cho trang Lịch sử ở lần mở đầu tiên).
- localStorage: `cart`, `voucher`, `orders`.

**Gợi ý mở rộng:** hủy đơn khi còn ở trạng thái “Đã nhận”; giới hạn số đơn mỗi khung giờ; món yêu thích.
