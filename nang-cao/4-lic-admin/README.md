# Website 4 · LIC Admin

Trang quản trị đào tạo dạng ứng dụng. Chạy bằng Live Server (xem README ở thư mục gốc).

| Trang | File JS | Điểm chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | KPI tính từ dữ liệu; `barChart()` trả về SVG; biểu đồ tròn bằng `conic-gradient` |
| `sinh-vien.html` | `sinh-vien.js` | Tìm (debounce 300 ms), lọc lớp/trạng thái, sắp xếp ▲▼, chọn dòng, phân trang 8 dòng, xuất CSV bằng `Blob` |
| `ho-so.html` | `ho-so.js` | Đọc `?id=`, 4 tab ghi lên `#hash`, `grade(diem)` xếp loại, chuyên cần dưới 80% cảnh báo |
| `lop-hoc.html` | `lop-hoc.js` | Thêm/sửa/xóa lớp bằng `<dialog>` + `showModal()`, sĩ số tối đa 45, lưu localStorage |
| `cai-dat.html` | `cai-dat.js` | Công tắc `role="switch"`: chế độ tối, thu gọn thanh bên, màu chủ đạo `--pri` |

- Dùng chung: `components/app-topbar.js` (Ctrl + K để tìm, nút đổi sáng/tối), `components/app-sidebar.js`, `components/app-footer.js`, `js/ui.js`.
- `js/theme.js` là script thường đặt trong `<head>`, chạy trước khi trang hiện ra để không bị “nháy” màu sáng khi đang ở chế độ tối.
- Dữ liệu: `data/students.json` (40 sinh viên mẫu, tên giả định), `data/classes.json`, `data/dashboard.json`.
- localStorage: `theme`, `notify`, `classes`.

**Gợi ý mở rộng:** form thêm sinh viên; lọc theo khoảng GPA; in danh sách lớp.
