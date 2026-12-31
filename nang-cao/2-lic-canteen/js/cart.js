// Giỏ hàng dùng chung mọi trang, lưu trong localStorage 'cart'.
// Mỗi lần giỏ thay đổi sẽ phát sự kiện 'cart:change' để header, ngăn kéo… cập nhật.
import { store } from './store.js';

export const CODES = { LIC10: 0.1 }; // mã giảm giá: LIC10 giảm 10%

export const getCart = () => store.get('cart');

function save(cart) {
  store.set('cart', cart);
  window.dispatchEvent(new Event('cart:change'));
}

// item: { id, name, price (đơn giá đã gồm tùy chọn), qty, size, toppings[], note, colors }
export function addItem(item) {
  const key = [item.id, item.size ?? '', (item.toppings ?? []).join('+'), item.note ?? ''].join('|');
  const cart = getCart();
  const found = cart.find((x) => x.key === key);
  if (found) found.qty += item.qty ?? 1;
  else cart.push({ ...item, key, qty: item.qty ?? 1 });
  save(cart);
}

export function updateQty(key, delta) {
  const cart = getCart();
  const it = cart.find((x) => x.key === key);
  if (!it) return;
  it.qty += delta;
  save(it.qty > 0 ? cart : cart.filter((x) => x.key !== key));
}

export const removeItem = (key) => save(getCart().filter((x) => x.key !== key));
export const clearCart = () => save([]);

export const count = (cart = getCart()) => cart.reduce((s, x) => s + x.qty, 0);
export const subtotal = (cart = getCart()) => cart.reduce((s, x) => s + x.price * x.qty, 0);

// Mã giảm giá đang áp dụng (lưu để dùng ở ngăn kéo và trang thanh toán)
export const getVoucher = () => store.get('voucher', '');
export const setVoucher = (code) => store.set('voucher', code);
export const discount = (cart = getCart()) => Math.round(subtotal(cart) * (CODES[getVoucher()] ?? 0));

// Mở ngăn kéo giỏ hàng từ bất kỳ trang nào
export const openCart = () => window.dispatchEvent(new Event('cart:open'));
