// Lưu và đọc trạng thái trong localStorage của trình duyệt.
// localStorage chỉ lưu chuỗi, nên phải JSON.stringify khi lưu và JSON.parse khi đọc.
export const store = {
  get(key, fallback = []) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback; // dữ liệu hỏng thì dùng giá trị mặc định
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    // Báo cho các thành phần khác (header, thanh bên…) biết dữ liệu đã đổi
    window.dispatchEvent(new CustomEvent('store:change', { detail: { key } }));
  },
  remove(key) {
    localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent('store:change', { detail: { key } }));
  },
};
