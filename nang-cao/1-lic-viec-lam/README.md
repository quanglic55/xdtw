# Website 1 · LIC Việc làm

Cổng việc làm cho sinh viên. Chạy bằng Live Server (xem README ở thư mục gốc).

| Trang | File JS | Điểm chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | Form tìm kiếm chuyển sang `viec-lam.html?q=…&noi=…`; 3 việc mới nhất; tag phổ biến tính từ dữ liệu |
| `viec-lam.html` | `viec-lam.js` | Lọc nhiều điều kiện, đồng bộ URL bằng `history.replaceState`, chip ✕, sắp xếp, phân trang 4 việc/trang |
| `chi-tiet.html` | `chi-tiet.js` | Đọc `?id=`, 4 tab, hộp thông tin `position: sticky`, lưu việc ♡/♥, việc tương tự theo tag |
| `ung-tuyen.html` | `ung-tuyen.js` | Form 3 bước, kéo thả PDF ≤ 2 MB, thư ≥ 50 ký tự, lưu nháp tự động |
| `da-luu.html` | `da-luu.js` | Tab Đã lưu / Đã ứng tuyển, bỏ lưu, trạng thái trống |

- Dùng chung: `components/site-header.js` (số trên ♥ tự cập nhật qua sự kiện `store:change`), `components/site-footer.js`, `js/ui.js` (`jobCard`, `toggleSave`).
- Dữ liệu: `data/jobs.json`, `data/companies.json`.
- localStorage: `saved` (mảng id việc đã lưu), `applications` (đơn đã gửi), `draft-apply-<id>` (nháp).

**Gợi ý mở rộng:** thêm bộ lọc theo tag; trang “Nhà tuyển dụng” liệt kê việc theo công ty; xem trước nội dung PDF bằng `URL.createObjectURL`.
