# 5 website nâng cao – MĐCT07 Xây dựng trang web

Mã nguồn mẫu cho bộ slide “5 website nâng cao – bài tập tổng hợp”.
Mỗi thư mục là một website hoàn chỉnh 5 trang, chạy độc lập.

| Thư mục | Website | Kỹ thuật chính |
|---|---|---|
| `1-lic-viec-lam` | LIC Việc làm | Bộ lọc lưu trên URL, form 3 bước, kéo thả file CV |
| `2-lic-canteen` | LIC Canteen | Giỏ hàng dùng chung, ngăn kéo giỏ hàng, tính giá theo tùy chọn, setInterval |
| `3-techfest-ticket` | Techfest Ticket | Đếm ngược, sơ đồ ghế từ mảng 2 chiều, sessionStorage, mã QR, in vé |
| `4-lic-admin` | LIC Admin | Bố cục ứng dụng, biểu đồ SVG, bảng dữ liệu, `<dialog>`, chế độ tối |
| `5-taskboard` | TaskBoard | Kéo thả Kanban, lịch tháng bằng Date, burndown, phân quyền theo vai trò |

## Cách chạy

Các trang dùng `<script type="module">` và `fetch()` để đọc `data/*.json`.
Trình duyệt **chặn** hai thứ này khi mở file trực tiếp (bấm đúp, địa chỉ `file:///…`),
nên phải chạy qua một máy chủ web:

1. Mở thư mục này (hoặc một website con) bằng VS Code.
2. Cài tiện ích **Live Server**, chuột phải `index.html` → **Open with Live Server**.
3. Hoặc đưa lên **GitHub Pages**.

Mở `index.html` ở thư mục gốc để có mục lục 5 website.

## Cấu trúc chung của mỗi website

```
ten-website/
├─ index.html … (5 trang)
├─ components/        Web Component dùng chung (header/footer hoặc topbar/sidebar)
├─ data/*.json        Dữ liệu mẫu
├─ css/base.css       CSS nền dùng chung cho cả 5 website
├─ css/theme.css      Màu (biến trong :root) và phần riêng của website
├─ js/api.js          getData(name): đọc data/name.json
├─ js/store.js        store.get / store.set: localStorage
├─ js/utils.js        money, esc, param, debounce, toast, isEmail…
└─ js/pages/*.js      Mỗi trang một file
```

## Ghi chú

- Dữ liệu (tên người, công ty, giá, điểm…) là **dữ liệu mẫu, giả định**.
  Các chỗ `[Địa chỉ]`, `[Số điện thoại]`, `[Email]`, `[ngày]` để điền thông tin thật.
- Thanh toán, đăng nhập, gửi hồ sơ, mã QR đều là **giả lập**, không gửi dữ liệu đi đâu.
- Muốn đưa website về trạng thái ban đầu: mở DevTools (F12) → Console → gõ `localStorage.clear()` rồi tải lại trang.
  Lưu ý các website chạy cùng một địa chỉ Live Server sẽ dùng chung localStorage.
- Phông Inter tải từ Google Fonts, mã QR (website 3) tải thư viện qua CDN jsDelivr: cần có mạng.
