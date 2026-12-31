// Thanh toán: chọn giờ nhận, nơi nhận, mã giảm giá → tạo đơn và chuyển sang theo dõi
import { store } from '../store.js';
import { money, esc, toast } from '../utils.js';
import { getCart, subtotal, discount, CODES, getVoucher, setVoucher, clearCart } from '../cart.js';
import { getOrders, saveOrders } from '../orders.js';
import { icon } from '../icons.js';

const SLOTS = ['11:00', '11:30', '12:00', '12:30'];
const FULL = ['12:30']; // khung giờ đã đủ đơn (giả lập)

const form = document.querySelector('#checkout');
const $ = (s) => document.querySelector(s);
let slot = '11:30';
let place = 'class';

// Giờ nhận món: khung đã đủ đơn bị vô hiệu
function renderSlots() {
  $('#slots').innerHTML = SLOTS.map((t) => `
    <button type="button" data-slot="${t}" role="radio" aria-checked="${t === slot}"
      class="${t === slot ? 'on' : ''}" ${FULL.includes(t) ? 'disabled title="Đã đủ đơn"' : ''}>
      ${t}${FULL.includes(t) ? ' (hết chỗ)' : ''}</button>`).join('');
}
$('#slots').addEventListener('click', (e) => {
  const b = e.target.closest('[data-slot]');
  if (!b || b.disabled) return;
  slot = b.dataset.slot;
  renderSlots();
});

// Nơi nhận: chỉ hiện ô phòng học khi chọn "Giao tới lớp"
$('#place').addEventListener('click', (e) => {
  const b = e.target.closest('[data-place]');
  if (!b) return;
  place = b.dataset.place;
  $('#place').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  $('#room-box').hidden = place !== 'class';
});

// Tóm tắt giỏ hàng
function renderSummary() {
  const cart = getCart();
  $('#items').innerHTML = cart.length ? cart.map((it) =>
    `<div><span>${esc(it.name)}${it.size ? ` (${esc(it.size)})` : ''} × ${it.qty}</span><b>${money(it.price * it.qty)}</b></div>`).join('')
    : '<p style="color:var(--mut)">Giỏ đang trống. <a href="index.html" style="color:var(--pri-t);font-weight:700">Chọn món</a></p>';
  const dis = discount(cart);
  $('#totals').innerHTML = `
    <div><span>Tạm tính</span><b>${money(subtotal(cart))}</b></div>
    <div><span>Giảm giá</span><b>${dis ? '−' + money(dis) : '0đ'}</b></div>
    <div><span>Phí giao</span><b>Miễn phí</b></div>
    <div class="t"><span>Tổng</span><span>${money(subtotal(cart) - dis)}</span></div>`;
  $('#order').disabled = !cart.length;
}

// Mã giảm giá
$('#code').value = getVoucher();
$('#apply').addEventListener('click', () => {
  const code = $('#code').value.trim().toUpperCase();
  const msg = $('#code-msg');
  if (CODES[code]) {
    setVoucher(code);
    msg.style.color = '#059669';
    msg.innerHTML = `${icon('check', { size: 16 })} Đã giảm ${CODES[code] * 100}%`;
  } else {
    setVoucher('');
    msg.style.color = '#C9373C';
    msg.textContent = code ? 'Mã không hợp lệ' : '';
  }
  renderSummary();
});

// Đặt món
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cart = getCart();
  if (!cart.length) return;
  const room = $('#room').value.trim();
  const roomBox = $('#room-box');
  roomBox.classList.toggle('err', place === 'class' && !room);
  roomBox.querySelector('.m').textContent = place === 'class' && !room ? 'Nhập phòng học để giao món' : '';
  if (place === 'class' && !room) return $('#room').focus();

  const orders = await getOrders();
  const order = {
    id: 'LC' + String(Date.now()).slice(-4),
    createdAt: new Date().toISOString(),
    status: 0,
    slot,
    place: place === 'class' ? room : 'Nhận tại quầy',
    pay: form.pay.value,
    items: cart.map(({ id, name, price, qty, size, toppings, colors }) => ({ id, name, price, qty, size, toppings, colors })),
    subtotal: subtotal(cart),
    discount: discount(cart),
    total: subtotal(cart) - discount(cart),
  };
  saveOrders([order, ...orders]);
  clearCart();
  setVoucher('');
  toast('Đã đặt món!');
  location.href = 'theo-doi.html?id=' + order.id;
});

window.addEventListener('cart:change', renderSummary);
renderSlots();
renderSummary();
