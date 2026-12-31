// Việc đã lưu và đơn ứng tuyển, đọc từ localStorage
import { getData } from '../api.js';
import { store } from '../store.js';
import { esc, param, dateVN } from '../utils.js';
import { setCompanies, companyOf, logo, toggleSave, getSaved } from '../ui.js';
import { icon } from '../icons.js';

const [jobs, companies] = await Promise.all([getData('jobs'), getData('companies')]);
setCompanies(companies);
const panel = document.querySelector('#panel');
const STATUS = { 'Đã gửi': 'n', 'Đã xem hồ sơ': 'b', 'Mời phỏng vấn': 'g', 'Từ chối': 'r' };
let tab = param('tab') === 'applied' ? 'applied' : 'saved';

function render() {
  const saved = jobs.filter((j) => getSaved().includes(j.id));
  const apps = store.get('applications');
  document.querySelector('#n-saved').textContent = saved.length;
  document.querySelector('#n-applied').textContent = apps.length;
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === tab);
    b.setAttribute('aria-selected', b.dataset.tab === tab);
  });

  if (tab === 'saved') {
    panel.innerHTML = saved.length ? `<div class="g3">${saved.map((j) => {
      const c = companyOf(j);
      return `<div class="box">
        <div style="display:flex;justify-content:space-between">${logo(c)}<span class="sav" aria-hidden="true">${icon('heart', { fill: true })}</span></div>
        <h3 style="margin:10px 0 2px"><a href="chi-tiet.html?id=${j.id}">${esc(j.title)}</a></h3>
        <p style="font-size:13px;color:var(--mut)">${esc(c.name)}</p>
        <div class="price" style="margin:8px 0">${esc(j.salary)}</div>
        <div style="display:flex;gap:8px">
          <a class="btn" style="padding:8px 14px" href="ung-tuyen.html?id=${j.id}">Ứng tuyển</a>
          <button class="btn o" style="padding:6px 12px" data-unsave="${j.id}">Bỏ lưu</button></div></div>`;
    }).join('')}</div>` : emptyBox('Bạn chưa lưu việc nào', `Bấm ${icon('heart', { size: 16 })} ở một việc để lưu lại xem sau.`);
  } else {
    panel.innerHTML = apps.length ? `
      <table style="border:1px solid var(--line);border-radius:12px;overflow:hidden">
        <tr><th>Vị trí</th><th>Công ty</th><th>Ngày gửi</th><th>Trạng thái</th></tr>
        ${apps.map((a) => {
          const j = jobs.find((x) => x.id === a.jobId);
          if (!j) return '';
          return `<tr><td><b><a href="chi-tiet.html?id=${j.id}">${esc(j.title)}</a></b></td>
            <td>${esc(companyOf(j).name)}</td><td>${dateVN(a.date)}</td>
            <td><span class="bd ${STATUS[a.status] ?? 'n'}">${esc(a.status)}</span></td></tr>`;
        }).join('')}</table>` : emptyBox('Bạn chưa ứng tuyển việc nào', 'Chọn một việc phù hợp và gửi hồ sơ.');
  }
}

const emptyBox = (title, text) => `<div class="empty"><h3>${title}</h3><p>${text}</p>
  <a class="btn" href="viec-lam.html" style="margin-top:14px">Tìm việc</a></div>`;

document.querySelector('[role=tablist]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  history.replaceState(null, '', '?tab=' + tab);
  render();
});

panel.addEventListener('click', (e) => {
  const id = e.target.closest('[data-unsave]')?.dataset.unsave;
  if (!id) return;
  toggleSave(Number(id)); // bỏ lưu → header tự cập nhật nhờ sự kiện store:change
  render();
});

render();
