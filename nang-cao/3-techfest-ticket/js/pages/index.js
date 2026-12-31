// Trang sự kiện: đồng hồ đếm ngược, số ghế còn trống, diễn giả, hạng vé
import { getData } from '../api.js';
import { money, esc } from '../utils.js';
import { loadSeats, seatsLeft } from '../seats.js';

const [seatData, sessions] = await Promise.all([loadSeats(), getData('sessions')]);
const { event } = seatData;
const start = new Date(event.start);
const $ = (s) => document.querySelector(s);

$('#when').textContent = `Sự kiện mẫu · ${start.toLocaleDateString('vi-VN')} · Bắc Ninh`;
$('#n-sessions').textContent = sessions.length;
$('#left').textContent = `Còn ${seatsLeft(seatData)} / ${seatData.map.flat().length} ghế`;

// ----- Đồng hồ đếm ngược -----
const pad = (n) => String(n).padStart(2, '0');
function tick() {
  const ms = start - Date.now();
  if (ms <= 0) {
    clearInterval(timer);
    $('#countdown').innerHTML = '<div style="min-width:auto"><b style="font-size:26px">Sự kiện đang diễn ra</b></div>';
    return;
  }
  const s = Math.floor(ms / 1000);
  const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  Object.entries(parts).forEach(([u, v]) => ($(`[data-u="${u}"]`).textContent = pad(v)));
}
const timer = setInterval(tick, 1000);
tick();

$('#speakers').innerHTML = event.speakers.map((p) => `
  <div class="box" style="text-align:center">
    <div class="av" style="background:${p.color};width:84px;height:84px;margin:0 auto 10px;font-size:22px">${p.mark}</div>
    <b>${esc(p.name)}</b><p style="font-size:13px;color:var(--mut)">${esc(p.topic)}</p></div>`).join('');

// Hạng vé, hạng giữa (Tiêu chuẩn) có viền nổi bật
$('#tiers').innerHTML = event.tiers.map((t) => `
  <div class="box" style="${t.id === 'std' ? 'border:2px solid var(--pri)' : ''}">
    <span class="tag">${esc(t.name)}</span>
    <div class="price" style="font-size:28px;margin:8px 0">${money(t.price)}</div>
    <p style="font-size:14px;color:var(--mut)">${esc(t.desc)}</p>
    <a class="btn o" href="chon-ghe.html" style="margin-top:12px">Chọn ghế</a></div>`).join('');
