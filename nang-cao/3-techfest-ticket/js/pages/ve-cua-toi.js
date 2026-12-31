// Vé của tôi: thẻ vé có mã QR, tab sắp diễn ra / đã tham dự, in vé
import { store } from '../store.js';
import { esc } from '../utils.js';

const tickets = store.get('tickets');
let tab = 'upcoming';
const $ = (s) => document.querySelector(s);

// Mã QR bằng thư viện qrcode-generator. Thiếu thư viện thì hiện mã bằng chữ.
function qrSvg(text) {
  if (typeof window.qrcode !== 'function') return `<b style="font-size:16px">${esc(text)}</b>`;
  const qr = window.qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

const ticketHtml = (t) => `
  <article class="ticket">
    <div class="l">
      <span class="bd y">${esc(t.tier)}</span>
      <h3 style="font-size:22px;margin:10px 0 4px">${esc(t.event)}</h3>
      <p style="opacity:.85;font-size:14px">${new Date(t.date).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })} · Hội trường A</p>
      <div style="display:flex;gap:26px;margin-top:16px">
        <div><small style="opacity:.7">Ghế</small><b style="display:block;font-size:24px">${esc(t.seat)}</b></div>
        <div><small style="opacity:.7">Cổng</small><b style="display:block;font-size:24px">${t.gate}</b></div>
        <div><small style="opacity:.7">Người dự</small><b style="display:block;font-size:16px;margin-top:6px">${esc(t.name)}</b></div>
      </div>
    </div>
    <div class="r"><div class="qr" role="img" aria-label="Mã QR của vé ${esc(t.code)}">${qrSvg(t.code)}</div><span>Mã vé ${esc(t.code)}</span></div>
  </article>`;

function render() {
  const now = Date.now();
  // Vé đã tham dự: ngày sự kiện + 2 ngày đã qua
  const list = tickets.filter((t) => (tab === 'upcoming') === (new Date(t.date).getTime() + 2 * 864e5 > now));
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  $('#tickets').innerHTML = list.length ? list.map(ticketHtml).join('') : `<div class="empty" style="grid-column:1/-1">
    <h3>${tab === 'upcoming' ? 'Bạn chưa có vé nào' : 'Chưa có vé đã tham dự'}</h3>
    ${tab === 'upcoming' ? '<a class="btn" href="chon-ghe.html" style="margin-top:12px">Mua vé</a>' : ''}</div>`;
  $('#print').disabled = !list.length;
}

$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (b) { tab = b.dataset.tab; render(); }
});

// "Tải vé PDF": mở hộp thoại in của trình duyệt, chọn "Lưu dưới dạng PDF"
$('#print').addEventListener('click', () => window.print());

render();
