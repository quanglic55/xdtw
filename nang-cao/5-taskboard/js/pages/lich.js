// Lịch tháng: dựng lưới 7 cột bằng Date, hiện hạn công việc trong từng ngày
import { esc } from '../utils.js';
import { getTasks, LABEL_COLORS } from '../tasks.js';
import { icon } from '../icons.js';

const tasks = await getTasks();
const today = new Date();
let view = new Date(today.getFullYear(), today.getMonth(), 1);
const $ = (s) => document.querySelector(s);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function renderMonth(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;            // số ô trống trước ngày 1 (tuần bắt đầu Thứ 2)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7; // đủ hàng 7 ô

  let html = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<div class="h7">${d}</div>`).join('');
  for (let i = 0; i < cells; i++) {
    const date = new Date(year, month, i - offset + 1); // Date tự tính sang tháng trước/sau
    const inMonth = date.getMonth() === month;
    const isToday = iso(date) === iso(today);
    const due = tasks.filter((t) => t.due === iso(date));
    html += `<div class="${inMonth ? '' : 'mu'} ${isToday ? 'td' : ''}" ${isToday ? 'aria-current="date"' : ''}>
      <span>${date.getDate()}</span>
      ${due.map((t) => {
        const [bg, fg] = LABEL_COLORS[t.label];
        return `<a class="ev" href="chi-tiet.html?id=${t.id}" style="background:${bg};color:${fg}" title="${esc(t.title)}">
          ${t.status === 'done' ? icon('check', { size: 12 }) + ' ' : ''}${esc(t.title)}</a>`;
      }).join('')}</div>`;
  }
  $('#cal').innerHTML = html;
  $('#month-title').textContent = `Lịch · Tháng ${month + 1}/${year}`;
}

const show = () => renderMonth(view.getFullYear(), view.getMonth());
$('#prev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); show(); });
$('#next').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); show(); });
$('#today').addEventListener('click', () => { view = new Date(today.getFullYear(), today.getMonth(), 1); show(); });
show();
