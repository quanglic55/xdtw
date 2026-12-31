// Lịch sử: thống kê bằng reduce, lọc theo tháng, tìm theo món, đặt lại
import { money, esc, debounce, dateVN } from '../utils.js';
import { statusBadge } from '../ui.js';
import { getOrders, liveStatus } from '../orders.js';
import { addItem, openCart } from '../cart.js';
import { getData } from '../api.js';

const [orders, menu] = await Promise.all([getOrders(), getData('menu')]);
const monthOf = (o) => o.createdAt.slice(0, 7); // "2026-12"
const months = [...new Set(orders.map(monthOf))].sort().reverse();
let month = months[0] ?? 'all';
let keyword = '';

function render() {
  const inMonth = orders.filter((o) => month === 'all' || monthOf(o) === month);
  const done = inMonth.filter((o) => liveStatus(o) !== -1);

  // ----- Thống kê bằng reduce -----
  const spent = done.reduce((s, o) => s + o.total, 0);
  const saved = done.reduce((s, o) => s + o.discount, 0);
  const counts = done.flatMap((o) => o.items).reduce((acc, it) => {
    acc[it.name] = (acc[it.name] ?? 0) + it.qty;
    return acc;
  }, {});
  const fav = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  document.querySelector('#stats').innerHTML = `
    <div><small>Số đơn</small><b>${inMonth.length}</b></div>
    <div><small>Đã chi</small><b>${money(spent)}</b></div>
    <div><small>Món hay gọi</small><b style="font-size:20px;margin-top:8px">${esc(fav)}</b></div>
    <div><small>Tiết kiệm nhờ mã</small><b>${money(saved)}</b></div>`;

  document.querySelector('#months').innerHTML = [...months, 'all'].map((m) =>
    `<button type="button" data-month="${m}" class="${m === month ? 'on' : ''}">${m === 'all' ? 'Tất cả' : 'Tháng ' + Number(m.slice(5)) + '/' + m.slice(0, 4)}</button>`).join('');

  // ----- Bảng đơn, lọc theo tên món -----
  const k = keyword.toLowerCase();
  const rows = inMonth.filter((o) => !k || o.items.some((it) => it.name.toLowerCase().includes(k)));
  document.querySelector('#table').innerHTML = rows.length ? `
    <table style="border:1px solid var(--line);border-radius:12px;overflow:hidden">
      <tr><th>Mã đơn</th><th>Ngày</th><th>Món</th><th>Tổng</th><th>Trạng thái</th><th></th></tr>
      ${rows.map((o) => `<tr>
        <td><b><a href="theo-doi.html?id=${esc(o.id)}">#${esc(o.id)}</a></b></td>
        <td>${dateVN(o.createdAt)}</td>
        <td>${o.items.map((it) => `${esc(it.name)}${it.qty > 1 ? ' ×' + it.qty : ''}`).join(', ')}</td>
        <td><b>${money(o.total)}</b></td>
        <td>${statusBadge(liveStatus(o))}</td>
        <td><button class="btn o" style="padding:5px 12px;font-size:13px" data-reorder="${esc(o.id)}">Đặt lại</button></td></tr>`).join('')}
    </table>` : '<p class="empty">Không có đơn phù hợp.</p>';
}

document.querySelector('#months').addEventListener('click', (e) => {
  const m = e.target.closest('[data-month]')?.dataset.month;
  if (m) { month = m; render(); }
});
document.querySelector('#find').addEventListener('input', debounce((e) => { keyword = e.target.value.trim(); render(); }));

// Đặt lại: chép món của đơn cũ vào giỏ rồi mở ngăn kéo
document.querySelector('#table').addEventListener('click', (e) => {
  const id = e.target.closest('[data-reorder]')?.dataset.reorder;
  if (!id) return;
  const o = orders.find((x) => x.id === id);
  o.items.forEach((it) => {
    const d = menu.find((m) => m.id === it.id);
    addItem({ ...it, colors: it.colors ?? d?.colors ?? ['#ccc', '#999'], toppings: it.toppings ?? [] });
  });
  openCart();
});

render();
