// Đơn hàng lưu trong localStorage 'orders'.
// Lần đầu mở web, lấy vài đơn mẫu trong data/orders.json để trang Lịch sử có dữ liệu.
import { store } from './store.js';
import { getData } from './api.js';

export const STEP_MS = 5000; // giả lập: mỗi 5 giây đơn chuyển sang trạng thái kế tiếp

export async function getOrders() {
  if (localStorage.getItem('orders') === null) store.set('orders', await getData('orders'));
  return store.get('orders');
}

export const saveOrders = (orders) => store.set('orders', orders);

// Trạng thái của đơn đang chạy, tính theo thời gian đã trôi qua (tải lại trang vẫn đúng)
export function liveStatus(order) {
  if (order.status === -1 || order.status === 3) return order.status;
  return Math.min(3, Math.floor((Date.now() - new Date(order.createdAt)) / STEP_MS));
}
