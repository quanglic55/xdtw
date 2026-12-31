// Lịch trình: tab theo ngày, lọc theo chủ đề, ★ thêm vào lịch của tôi, cảnh báo trùng giờ
import { getData } from '../api.js';
import { store } from '../store.js';
import { esc } from '../utils.js';
import { icon } from '../icons.js';

const COLORS = { Web: '#DB2777', 'Khởi nghiệp': '#0EA5E9', Chung: '#7C3AED' };
const [sessions, event] = await Promise.all([getData('sessions'), getData('event')]);
const tracks = ['Tất cả', ...new Set(sessions.map((s) => s.track)), 'Của tôi'];
let day = 1;
let track = 'Tất cả';
const $ = (s) => document.querySelector(s);

const mine = () => store.get('mySessions');
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)); // "09:15" → 555

function render() {
  const my = mine();
  $('#days').innerHTML = event.days.map((d, i) => `<button role="tab" data-day="${i + 1}" aria-selected="${day === i + 1}"
    class="${day === i + 1 ? 'on' : ''}">Ngày ${i + 1} · ${new Date(d).toLocaleDateString('vi-VN')}</button>`).join('');
  $('#tracks').innerHTML = tracks.map((t) => `<button type="button" data-track="${esc(t)}" class="${t === track ? 'on' : ''}">
    ${t === 'Của tôi' ? icon('star', { size: 14, fill: true }) + ' ' : ''}${esc(t)}${t === 'Của tôi' ? ` (${my.length})` : ''}</button>`).join('');

  const list = sessions.filter((s) => s.day === day &&
    (track === 'Tất cả' || (track === 'Của tôi' ? my.includes(s.id) : s.track === track)));
  $('#list').innerHTML = list.length ? list.map((s) => `
    <div class="box session" style="border-left-color:${COLORS[s.track]}">
      <b style="font-size:18px">${s.time}</b>
      <div><b>${esc(s.title)}</b><p style="font-size:13px;color:var(--mut)">${esc(s.room)} · ${s.minutes} phút</p></div>
      <div style="text-align:right"><span class="bd n">${esc(s.track)}</span><br>
        <button class="star-btn" data-star="${s.id}" aria-pressed="${my.includes(s.id)}"
          aria-label="${my.includes(s.id) ? 'Bỏ khỏi' : 'Thêm vào'} lịch của tôi: ${esc(s.title)}">${icon('star', { size: 24, fill: true })}</button></div>
    </div>`).join('') : '<p class="empty">Chưa có phiên nào.</p>';

  renderMine(my);
}

// Cột phải: phiên đã chọn, sắp theo ngày và giờ, cảnh báo nếu trùng giờ
function renderMine(my) {
  const picked = sessions.filter((s) => my.includes(s.id))
    .sort((a, b) => a.day - b.day || toMin(a.time) - toMin(b.time));
  $('#mine').innerHTML = picked.length
    ? picked.map((s) => `<div><b>Ngày ${s.day} · ${s.time}</b><p>${esc(s.title)}</p></div>`).join('')
    : '<p style="color:var(--mut)">Chưa chọn phiên nào.</p>';

  const clashes = [];
  for (let i = 1; i < picked.length; i++) {
    const a = picked[i - 1], b = picked[i];
    if (a.day === b.day && toMin(a.time) + a.minutes > toMin(b.time)) clashes.push(`“${a.title}” và “${b.title}”`);
  }
  $('#warn').innerHTML = clashes.map((c) => `<p class="warn">${icon('warning', { size: 16 })} Trùng giờ: ${esc(c)}</p>`).join('');
  $('#ics').disabled = !picked.length;
}

document.addEventListener('click', (e) => {
  const d = e.target.closest('[data-day]');
  const t = e.target.closest('[data-track]');
  const st = e.target.closest('[data-star]');
  if (d) day = Number(d.dataset.day);
  if (t) track = t.dataset.track;
  if (st) {
    const id = Number(st.dataset.star);
    const my = mine();
    store.set('mySessions', my.includes(id) ? my.filter((x) => x !== id) : [...my, id]);
  }
  if (d || t || st) render();
});

// Tải lịch dạng .ics để thêm vào Google Calendar, Outlook…
$('#ics').addEventListener('click', () => {
  const fmt = (dateStr, time, plus = 0) => {
    const dt = new Date(`${dateStr}T${time}:00`);
    dt.setMinutes(dt.getMinutes() + plus);
    return dt.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  };
  const events = sessions.filter((s) => mine().includes(s.id)).map((s) => [
    'BEGIN:VEVENT', `UID:techfest-${s.id}@lic`, `DTSTAMP:${fmt(event.days[0], '00:00')}`,
    `DTSTART:${fmt(event.days[s.day - 1], s.time)}`, `DTEND:${fmt(event.days[s.day - 1], s.time, s.minutes)}`,
    `SUMMARY:${s.title}`, `LOCATION:${s.room}`, 'END:VEVENT'].join('\r\n'));
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Techfest//VI', ...events, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'lich-techfest.ics';
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
