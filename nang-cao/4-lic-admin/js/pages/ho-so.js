// Hồ sơ sinh viên: thẻ hồ sơ, 4 tab (tab đang mở ghi lên URL), bảng điểm, chuyên cần
import { getData } from '../api.js';
import { esc, param, dateVN } from '../utils.js';
import { avatar, badge, gpaText, grade } from '../ui.js';

const students = await getData('students');
const box = document.querySelector('#profile');
const s = students.find((x) => x.id === (param('id') ?? 'SV002'));

const TABS = { 'thong-tin': 'Thông tin', 'ket-qua': 'Kết quả học tập', 'chuyen-can': 'Chuyên cần', 'lich-su': 'Lịch sử' };

if (!s) {
  box.innerHTML = `<div class="empty"><h2>Không tìm thấy sinh viên</h2><a class="btn" href="sinh-vien.html" style="margin-top:12px">Về danh sách</a></div>`;
} else {
  document.title = `${s.name} – LIC Admin`;
  box.innerHTML = `
    <p class="crumb"><a href="sinh-vien.html">Sinh viên</a> / <b>${esc(s.name)}</b></p>
    <div style="display:grid;grid-template-columns:300px 1fr;gap:16px;margin-top:8px">
      <div class="box" style="text-align:center">
        <div style="display:flex;justify-content:center;margin:6px 0 10px">${avatar(s.name, s.id, 96)}</div>
        <h3 style="margin:0">${esc(s.name)}</h3>
        <p style="color:var(--mut);font-size:14px;margin-bottom:8px">${s.id} · ${esc(s.cls)}</p>${badge(s.status)}
        <div class="sum" style="text-align:left;margin-top:14px">
          <div><span>GPA</span><b>${gpaText(s.gpa)}</b></div><div><span>Tín chỉ</span><b>${s.credits} / 90</b></div>
          <div><span>Email</span><b>${esc(s.email)}</b></div><div><span>Điện thoại</span><b>${esc(s.phone)}</b></div>
        </div>
      </div>
      <div class="box">
        <div class="tabs" role="tablist">${Object.entries(TABS).map(([k, v]) =>
          `<button role="tab" data-tab="${k}" aria-controls="panel">${v}</button>`).join('')}</div>
        <div id="panel" role="tabpanel"></div>
      </div>
    </div>`;

  const panels = {
    'thong-tin': () => `<div class="sum">
      <div><span>Họ tên</span><b>${esc(s.name)}</b></div><div><span>Mã sinh viên</span><b>${s.id}</b></div>
      <div><span>Lớp</span><b>${esc(s.cls)}</b></div><div><span>Trạng thái</span><b>${esc(s.status)}</b></div></div>`,
    'ket-qua': () => `<table><tr><th>Mô đun</th><th>Tín chỉ</th><th>Điểm</th><th>Xếp loại</th></tr>
      ${s.grades.map((g) => {
        const letter = grade(g.score);
        const cls = 'AB'.includes(letter[0]) ? 'g' : letter[0] === 'C' ? 'y' : 'r';
        return `<tr><td><b>${esc(g.module)}</b></td><td>${g.credits}</td><td>${g.score.toFixed(1).replace('.', ',')}</td>
          <td><span class="bd ${cls}">${letter}</span></td></tr>`;
      }).join('')}</table>`,
    'chuyen-can': () => s.attendance.map((a) => {
      const low = a.pct < 80; // dưới 80% là cảnh báo
      return `<div style="display:grid;grid-template-columns:minmax(0,220px) 1fr auto;gap:12px;align-items:center;margin-bottom:12px;font-size:14px">
        <span>${esc(a.module)}</span>
        <div class="pb" role="progressbar" aria-valuenow="${a.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(a.module)}">
          <i style="width:${a.pct}%;background:${low ? '#F59E0B' : '#10B981'}"></i></div>
        <b>${a.pct}%${low ? ' · Cảnh báo' : ''}</b></div>`;
    }).join(''),
    'lich-su': () => `<div class="tl">${s.history.map((h) => `<div><b>${dateVN(h.date)}</b><p>${esc(h.text)}</p></div>`).join('')}</div>`,
  };

  // Tab đang mở lấy từ #hash trên URL, mặc định là "Kết quả học tập"
  function show() {
    const key = TABS[location.hash.slice(1)] ? location.hash.slice(1) : 'ket-qua';
    box.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('on', b.dataset.tab === key);
      b.setAttribute('aria-selected', b.dataset.tab === key);
    });
    box.querySelector('#panel').innerHTML = panels[key]();
  }
  box.querySelector('[role=tablist]').addEventListener('click', (e) => {
    const k = e.target.closest('[data-tab]')?.dataset.tab;
    if (k) history.replaceState(null, '', '#' + k), show();
  });
  window.addEventListener('hashchange', show);
  show();
}
