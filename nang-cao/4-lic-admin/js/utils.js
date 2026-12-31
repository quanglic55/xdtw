// Các hàm nhỏ dùng ở nhiều trang

// 35000 → "35.000đ"
export const money = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';

// Chống chèn mã HTML khi đưa chữ của người dùng vào innerHTML
export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Lấy tham số trên URL: param('id') với trang chi-tiet.html?id=3
export const param = (name) => new URLSearchParams(location.search).get(name);

// Chỉ chạy hàm sau khi người dùng ngừng gõ ms mili giây
export function debounce(fn, ms = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

// Thông báo nhỏ ở cuối màn hình
export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2500);
}

// Kiểm tra email đơn giản: có chữ@chữ.chữ
export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

// "2026-12-30" → "30/12/2026"
export const dateVN = (iso) => new Date(iso).toLocaleDateString('vi-VN');
