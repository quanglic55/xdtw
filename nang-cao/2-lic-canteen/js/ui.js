// Hàm vẽ giao diện dùng ở nhiều trang
import { money, esc } from './utils.js';

export const grad = (colors) => `background:linear-gradient(135deg,${colors[0]},${colors[1]})`;

// Thẻ món trong thực đơn
export const dishCard = (d) => `
  <article class="card dish" data-cat="${esc(d.category)}">
    <a class="im" href="mon.html?id=${d.id}" style="${grad(d.colors)}" aria-label="Xem ${esc(d.name)}">
      ${d.hot ? '<span class="bd y" style="position:absolute;top:10px;left:10px">Bán chạy</span>' : ''}</a>
    <div class="in" style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div><h3><a href="mon.html?id=${d.id}">${esc(d.name)}</a></h3>
        <span class="price" style="font-size:16px">${money(d.price)}</span></div>
      <button class="add" data-add="${d.id}" aria-label="Thêm ${esc(d.name)} vào giỏ">+</button>
    </div>
  </article>`;

// Trạng thái đơn hàng
export const STATUS = ['Đã nhận đơn', 'Đang nấu', 'Đang giao', 'Hoàn tất'];
export const statusBadge = (s) =>
  s === -1 ? '<span class="bd r">Đã hủy</span>'
    : s === 3 ? '<span class="bd g">Hoàn tất</span>'
      : `<span class="bd y">${STATUS[s]}</span>`;
