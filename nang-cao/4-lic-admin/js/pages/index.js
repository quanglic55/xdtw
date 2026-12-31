// Bảng điều khiển: thẻ KPI, biểu đồ cột SVG, biểu đồ tròn conic-gradient, hoạt động gần đây
import { getData } from '../api.js';
import { store } from '../store.js';
import { esc } from '../utils.js';

const [students, classesJson, dash] = await Promise.all([getData('students'), getData('classes'), getData('dashboard')]);
const classes = store.get('classes', classesJson); // lớp đã thêm ở trang Lớp học
const $ = (s) => document.querySelector(s);

// ----- KPI: tính từ dữ liệu. Màu đỏ/xanh theo good (tốt hay xấu), không theo mũi tên -----
const allAtt = students.flatMap((s) => s.attendance.map((a) => a.pct));
const avgAtt = Math.round(allAtt.reduce((s, x) => s + x, 0) / allAtt.length);
const warnings = students.filter((s) => s.status === 'Cảnh báo').length;
const kpis = [
  ['Tổng sinh viên', students.length, dash.compare.students],
  ['Lớp đang học', classes.length, dash.compare.classes],
  ['Chuyên cần trung bình', avgAtt + '%', dash.compare.attendance],
  ['Cảnh báo học vụ', warnings, dash.compare.warnings],
];
$('#kpi').innerHTML = kpis.map(([label, value, cmp]) => `
  <div><small>${label}</small><b>${value}</b>
    <em class="${cmp.good ? '' : 'dn'}">${cmp.text}${cmp.good ? '' : ' (cần chú ý)'}</em></div>`).join('');

// ----- Biểu đồ cột: trả về chuỗi SVG -----
function barChart(data, { width = 610, height = 250, highlight = data.length - 1 } = {}) {
  const max = Math.max(...data);
  const plotH = height - 50;              // chừa chỗ cho nhãn tháng
  const step = (width - 40) / data.length; // khoảng cách mỗi cột
  const grid = [0.25, 0.5, 0.75, 1].map((p) => {
    const y = 20 + plotH * (1 - p);
    return `<line x1="20" x2="${width - 10}" y1="${y}" y2="${y}" stroke="var(--line)"/>`;
  }).join('');
  const bars = data.map((v, i) => {
    const h = (v / max) * plotH;
    const x = 30 + i * step;
    return `<rect x="${x}" y="${20 + plotH - h}" width="${step * 0.55}" height="${h}" rx="6"
        fill="${i === highlight ? 'var(--pri)' : 'var(--ring)'}"><title>Tháng ${i + 1}: ${v} sinh viên</title></rect>
      <text x="${x + step * 0.275}" y="${height - 12}" font-size="12" text-anchor="middle" fill="var(--mut)">T${i + 1}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img"
    aria-label="Biểu đồ cột số sinh viên nhập học 12 tháng, cao nhất ${max}">${grid}${bars}</svg>`;
}
$('#bar').innerHTML = barChart(dash.enroll);

// ----- Biểu đồ tròn bằng conic-gradient: cộng dồn phần trăm -----
let acc = 0;
const stops = dash.majors.map((m) => `${m.color} ${acc}% ${(acc += m.pct)}%`).join(',');
$('#donut').innerHTML = `
  <div role="img" aria-label="${dash.majors.map((m) => `${m.name} ${m.pct}%`).join(', ')}"
    style="width:170px;height:170px;border-radius:50%;margin:14px auto;background:conic-gradient(${stops});display:grid;place-items:center">
    <div style="width:100px;height:100px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-weight:800">${dash.majors.length} ngành</div>
  </div>
  <p class="legend" style="font-size:13px;line-height:1.9">${dash.majors.map((m) =>
    `<span style="white-space:nowrap;margin-right:10px"><b style="background:${m.color}"></b>${esc(m.name)} ${m.pct}%</span>`).join('')}</p>`;

// ----- Hoạt động gần đây -----
$('#activity').innerHTML = `<table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hoạt động</th><th>Trạng thái</th></tr>
  ${dash.activities.map((a) => `<tr><td>${a.time}</td><td>${esc(a.who)}</td><td>${esc(a.what)}</td>
    <td><span class="bd ${a.status === 'Hoàn tất' ? 'g' : 'r'}">${esc(a.status)}</span></td></tr>`).join('')}</table>`;
