# Website 5 · TaskBoard

Quản lý công việc nhóm. Chạy bằng Live Server (xem README ở thư mục gốc).

| Trang | File JS | Điểm chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | Kanban 4 cột, kéo thả bằng `dragstart` / `dragover` / `drop`, ô giữ chỗ nét đứt, lọc “Của tôi”, tìm theo `?q=` |
| `chi-tiet.html` | `chi-tiet.js` | Checklist có tiến độ, thêm mục, bình luận gửi bằng Ctrl + Enter, thời gian tương đối (`Intl.RelativeTimeFormat`), nhật ký hoạt động |
| `lich.html` | `lich.js` | `renderMonth(year, month)` dựng lưới 7 cột bằng `Date`, hạn công việc trong từng ô |
| `bao-cao.html` | `bao-cao.js` | KPI từ `tasks`; `lineChart()` vẽ burndown thực tế và lý tưởng bằng SVG |
| `thanh-vien.html` | `thanh-vien.js` | Mời nhiều email cách nhau dấu phẩy, đổi vai trò, “Xem với tư cách” để thử phân quyền |

- Dùng chung: `components/app-topbar.js` (nút “+ Công việc” mở hộp thoại; phím tắt **N** tạo việc, **/** tìm), `components/app-sidebar.js` (tiến độ sprint), `js/tasks.js`.
- Phân quyền: vai trò **Khách** làm `<body>` có class `role-guest`, CSS ẩn mọi phần tử `.can-edit` và thẻ không kéo được.
  Lưu ý: đây chỉ là ẩn giao diện; phân quyền thật phải kiểm tra ở máy chủ.
- Dữ liệu: `data/tasks.json`, `data/members.json`, `data/sprint.json`.
- localStorage: `tasks`, `me`, `roles`, `invites`.

**Gợi ý mở rộng:** kéo thả bằng bàn phím; lọc theo nhãn; xuất báo cáo CSV.
