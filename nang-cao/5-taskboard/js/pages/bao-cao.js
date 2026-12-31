// Báo cáo: KPI tính từ tasks, biểu đồ burndown SVG, tiến độ theo thành viên
import { getData } from '../api.js';
import { getTasks, getMembers, av, isLate } from '../tasks.js';

const [tasks, members, sprint] = await Promise.all([getTasks(), getMembers(), getData('sprint')]);
const $ = (s) => document.querySelector(s);
$('#title').textContent = `Báo cáo ${sprint.name}`;

// ----- KPI -----
const done = tasks.filter((t) => t.status === 'done');
const late = tasks.filter(isLate);
const bugs = tasks.filter((t) => t.label === 'Lỗi' && t.status !== 'done');
const daysLeft = Math.max(0, Math.ceil((new Date(sprint.end + 'T23:59:59') - Date.now()) / 864e5));
$('#kpi').innerHTML = `
  <div><small>Hoàn thành</small><b>${done.length} / ${tasks.length}</b><em>${Math.round((done.length / tasks.length) * 100)}% số việc</em></div>
  <div><small>Trễ hạn</small><b>${late.length}</b><em class="${late.length ? 'dn' : ''}">${late.length ? 'Cần xử lý' : 'Không có'}</em></div>
  <div><small>Lỗi đang mở</small><b>${bugs.length}</b><em class="${bugs.length ? 'dn' : ''}">${bugs.length ? 'Cần sửa' : 'Không có'}</em></div>
  <div><small>Ngày còn lại</small><b>${daysLeft}</b><em>Kết thúc ${new Date(sprint.end).toLocaleDateString('vi-VN')}</em></div>`;

// ----- Biểu đồ đường: thực tế (liền, có chấm) và lý tưởng (nét đứt) -----
function lineChart(actual, ideal, { width = 620, height = 240, max = sprint.total } = {}) {
  const left = 40, top = 16, plotW = width - left - 20, plotH = height - top - 34;
  const x = (i) => left + (i * plotW) / (ideal.length - 1);
  const y = (v) => top + (1 - v / max) * plotH;
  const pts = (arr) => arr.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const gridY = [0, 0.25, 0.5, 0.75, 1].map((p) =>
    `<line x1="${left}" x2="${width - 20}" y1="${y(max * p)}" y2="${y(max * p)}" stroke="var(--line)"/>
     <text x="${left - 8}" y="${y(max * p) + 4}" font-size="11" text-anchor="end" fill="var(--mut)">${Math.round(max * p)}</text>`).join('');
  const labels = ideal.map((_, i) => `<text x="${x(i)}" y="${height - 10}" font-size="11" text-anchor="middle" fill="var(--mut)">N${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img"
      aria-label="Burndown: còn ${actual.at(-1)} trên ${max} điểm sau ${actual.length} ngày, đường lý tưởng là ${Math.round(ideal[actual.length - 1])}">
    ${gridY}${labels}
    <polyline fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 6" points="${pts(ideal)}"/>
    <polyline fill="none" stroke="#2563EB" stroke-width="3.5" points="${pts(actual)}"/>
    ${actual.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="#2563EB"><title>Ngày ${i + 1}: còn ${v}</title></circle>`).join('')}
  </svg>`;
}
const days = Math.round((new Date(sprint.end) - new Date(sprint.start)) / 864e5) + 1; // số ngày của sprint
const ideal = Array.from({ length: days }, (_, i) => sprint.total * (1 - i / (days - 1)));
$('#chart').innerHTML = lineChart(sprint.remaining, ideal);

// ----- Tiến độ theo thành viên -----
$('#people').innerHTML = members.map((m) => {
  const mine = tasks.filter((t) => t.assignees.includes(m.id));
  const ok = mine.filter((t) => t.status === 'done').length;
  const pct = mine.length ? Math.round((ok / mine.length) * 100) : 0;
  return `<div style="display:grid;grid-template-columns:34px 1fr 60px;gap:10px;align-items:center;margin:14px 0;font-size:14px">
    ${av(m.id, 34)}<div><b>${m.name}</b><div class="pb" style="margin-top:4px"><i style="width:${pct}%;background:${m.color}"></i></div></div>
    <b style="text-align:right">${ok}/${mine.length} việc</b></div>`;
}).join('');
