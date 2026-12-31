// Chọn ghế: vẽ sơ đồ từ mảng 2 chiều, chọn tối đa 4 ghế, giữ ghế trong sessionStorage
import { money } from '../utils.js';
import { loadSeats, tierOf } from '../seats.js';
import { icon } from '../icons.js';

const MAX = 4;
const HOLD_MINUTES = 10;
const { rows, map, event } = await loadSeats();
let picked = []; // ví dụ ["D7", "D8"]
const $ = (s) => document.querySelector(s);

// ----- Vẽ sơ đồ: mỗi hàng = chữ cái + 14 ghế -----
$('#seats').innerHTML = rows.map((L, r) =>
  `<span class="rowl" aria-hidden="true">${L}</span>` +
  map[r].map((sold, c) => {
    const code = L + (c + 1);
    const vip = tierOf(event, L).id === 'vip';
    return `<button type="button" class="st ${vip ? 'vi' : ''} ${sold ? 'so' : ''}" data-seat="${code}"
      aria-label="Ghế ${code}, ${tierOf(event, L).name}${sold ? ', đã bán' : ''}" aria-pressed="false" ${sold ? 'disabled' : ''}></button>`;
  }).join('')).join('');

function render() {
  document.querySelectorAll('[data-seat]').forEach((b) => {
    const on = picked.includes(b.dataset.seat);
    b.classList.toggle('se', on);
    b.setAttribute('aria-pressed', on);
  });

  const items = picked.map((code) => ({ code, tier: tierOf(event, code[0]) }));
  $('#picked').innerHTML = items.length
    ? items.map((s) => `<span class="chip-x">${s.code} <button type="button" data-unpick="${s.code}" aria-label="Bỏ ghế ${s.code}">${icon('close', { size: 14 })}</button></span>`).join('')
    : '<p style="color:var(--mut)">Bấm vào ghế trống để chọn.</p>';

  const total = items.reduce((sum, s) => sum + s.tier.price, 0);
  $('#sum').innerHTML = items.map((s) => `<div><span>${s.code} · ${s.tier.name}</span><b>${money(s.tier.price)}</b></div>`).join('') + `
    <div><span>Số ghế</span><b>${items.length} / tối đa ${MAX}</b></div>
    <div class="t"><span>Tạm tính</span><span>${money(total)}</span></div>`;
  $('#hold').disabled = !items.length;
}

$('#seats').addEventListener('click', (e) => {
  const b = e.target.closest('[data-seat]');
  if (!b || b.disabled) return;
  const code = b.dataset.seat;
  $('#msg').textContent = '';
  if (picked.includes(code)) picked = picked.filter((x) => x !== code);
  else if (picked.length >= MAX) $('#msg').textContent = `Mỗi lần chỉ chọn tối đa ${MAX} ghế`;
  else picked.push(code);
  render();
});

$('#picked').addEventListener('click', (e) => {
  const code = e.target.closest('[data-unpick]')?.dataset.unpick;
  if (code) { picked = picked.filter((x) => x !== code); render(); }
});

// Giữ ghế 10 phút: lưu vào sessionStorage (đóng tab là mất), rồi sang thanh toán
$('#hold').addEventListener('click', () => {
  const hold = {
    seats: picked.map((code) => ({ code, tier: tierOf(event, code[0]).name, price: tierOf(event, code[0]).price })),
    until: Date.now() + HOLD_MINUTES * 60 * 1000,
  };
  sessionStorage.setItem('hold', JSON.stringify(hold));
  location.href = 'thanh-toan.html';
});

render();
