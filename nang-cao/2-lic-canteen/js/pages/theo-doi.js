// Theo dõi đơn: trạng thái tự chuyển mỗi 5 giây (giả lập), đồng hồ đếm ngược
import { money, esc, param } from '../utils.js';
import { STATUS } from '../ui.js';
import { getOrders, saveOrders, liveStatus, STEP_MS } from '../orders.js';
import { icon } from '../icons.js';

const main = document.querySelector('#track');
const orders = await getOrders();
// Có ?id= thì xem đơn đó, không thì xem đơn mới nhất
const order = orders.find((o) => o.id === param('id')) ?? orders[0];

if (!order) {
  main.innerHTML = `<div class="wrap" style="padding:60px 0"><div class="empty"><h2>Chưa có đơn nào</h2>
    <a class="btn" href="index.html" style="margin-top:14px">Đặt món</a></div></div>`;
} else {
  main.innerHTML = `
    <section class="pg-hd"><div class="wrap">
      <p class="crumb"><a href="lich-su.html">Lịch sử</a> / <b>Theo dõi đơn</b></p>
      <h1 id="headline"></h1>
      <p>Trạng thái cập nhật mỗi 5 giây (giả lập bằng setInterval).</p>
    </div></section>
    <section class="sec" style="padding-top:28px"><div class="wrap side r">
      <div class="box">
        <div class="prog-steps" id="steps" style="justify-content:center" aria-live="polite"></div>
        <div style="display:flex;gap:20px;align-items:center;background:var(--soft);border-radius:14px;padding:18px;margin-top:6px">
          <div class="big-time" id="clock">00:00</div>
          <div><b id="where"></b><p style="color:var(--mut);font-size:14px">Giờ nhận đã chọn: ${esc(order.slot)}</p></div>
        </div>
        <div id="done" hidden style="margin-top:16px">
          <h3>Bạn thấy món ăn thế nào?</h3>
          <div class="stars" id="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} sao">${icon('star', { size: 28, fill: true })}</button>`).join('')}</div>
        </div>
      </div>
      <div class="box"><h3>Món trong đơn</h3>
        <div class="sum">${order.items.map((it) => `<div><span>${esc(it.name)} × ${it.qty}</span><b>${money(it.price * it.qty)}</b></div>`).join('')}
          ${order.discount ? `<div><span>Giảm giá</span><b>−${money(order.discount)}</b></div>` : ''}
          <div class="t"><span>Tổng</span><span>${money(order.total)}</span></div></div>
      </div>
    </div></section>`;

  const tick = () => {
    const s = liveStatus(order);
    if (s !== order.status) { // lưu trạng thái mới
      order.status = s;
      saveOrders(orders);
    }
    // Thanh 4 trạng thái
    document.querySelector('#steps').innerHTML = s === -1 ? '<span class="bd r">Đơn đã hủy</span>' : STATUS.map((name, i) =>
      (i ? `<hr class="${i <= s ? 'dn' : ''}">` : '') +
      `<div class="${i < s || s === 3 ? 'dn' : i === s ? 'on' : ''}"><i>${i < s || s === 3 ? icon('check', { size: 16 }) : i + 1}</i>${name}</div>`).join('');

    // Đồng hồ: thời gian còn lại tới lúc Hoàn tất
    const left = Math.max(0, new Date(order.createdAt).getTime() + 3 * STEP_MS - Date.now());
    const mm = String(Math.floor(left / 60000)).padStart(2, '0');
    const ss = String(Math.floor(left / 1000) % 60).padStart(2, '0');
    document.querySelector('#clock').innerHTML = s === 3 ? icon('check', { size: 44 }) : `${mm}:${ss}`;
    document.querySelector('#headline').textContent = `Đơn #${order.id} · ${s === 3 ? 'đã hoàn tất' : s === -1 ? 'đã hủy' : STATUS[s].toLowerCase()}`;
    document.querySelector('#where').textContent = s === 3 ? `Đã giao tới ${order.place}` : `Dự kiến tới ${order.place}`;

    if (s === 3 || s === -1) {
      clearInterval(timer); // xong thì dừng đếm
      document.querySelector('#done').hidden = s !== 3;
    }
  };
  const timer = setInterval(tick, 1000);
  tick();

  // Đánh giá sao
  document.querySelector('#stars').addEventListener('click', (e) => {
    const n = Number(e.target.closest('[data-star]')?.dataset.star);
    if (!n) return;
    order.rating = n;
    saveOrders(orders);
    document.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('on', Number(b.dataset.star) <= n));
  });
}
