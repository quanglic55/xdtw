// Chi tiết việc làm: đọc ?id=, 4 tab, lưu việc, việc tương tự
import { getData } from '../api.js';
import { esc, param, dateVN } from '../utils.js';
import { setCompanies, companyOf, jobCard, logo, isSaved, toggleSave, bindSaveButtons } from '../ui.js';
import { icon } from '../icons.js';

const [jobs, companies] = await Promise.all([getData('jobs'), getData('companies')]);
setCompanies(companies);
const main = document.querySelector('#detail');

// Không có ?id= thì mở việc đầu tiên; có id nhưng sai thì báo không tìm thấy
const id = Number(param('id') ?? jobs[0].id);
const job = jobs.find((j) => j.id === id);

if (!job) {
  main.innerHTML = `<div class="wrap" style="padding:60px 0"><div class="empty">
    <h2>Không tìm thấy việc làm</h2><p>Việc này có thể đã hết hạn.</p>
    <a class="btn" href="viec-lam.html" style="margin-top:14px">Xem việc khác</a></div></div>`;
} else {
  render();
}

function render() {
  const c = companyOf(job);
  document.title = `${job.title} – LIC Việc làm`;
  const list = (arr) => `<ul style="list-style:disc;padding-left:20px;line-height:1.9;font-size:15px">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const TABS = {
    'Mô tả': `<h4>Bạn sẽ làm gì</h4>${list(job.desc)}`,
    'Yêu cầu': `<h4>Yêu cầu</h4>${list(job.req)}`,
    'Quyền lợi': `<h4>Quyền lợi</h4>${list(job.benefits)}`,
    'Công ty': `<h4>${esc(c.name)}</h4><p>Doanh nghiệp đối tác của LIC (thông tin mẫu). Đang tuyển ${jobs.filter((j) => j.company === job.company).length} vị trí.</p>`,
  };

  // Việc tương tự: có chung ít nhất 1 tag, bỏ việc đang xem
  const similar = jobs.filter((j) => j.id !== job.id && j.tags.some((t) => job.tags.includes(t))).slice(0, 3);

  main.innerHTML = `
    <section class="pg-hd"><div class="wrap" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
      ${logo(c, 72)}
      <div style="flex:1">
        <p class="crumb"><a href="viec-lam.html">Việc làm</a> / <b>${esc(job.title)}</b></p>
        <h1>${esc(job.title)}</h1>
        <p>${esc(c.name)} · ${esc(job.location)} · Đăng ngày ${dateVN(job.date)}</p>
      </div>
      <div style="text-align:right"><div class="price" style="font-size:24px">${esc(job.salary)}</div>
        <a class="btn acc" style="margin-top:8px" href="ung-tuyen.html?id=${job.id}">Ứng tuyển ngay</a></div>
    </div></section>

    <section class="sec" style="padding-top:28px"><div class="wrap side r">
      <div class="box">
        <div class="tabs" role="tablist">${Object.keys(TABS).map((t, i) =>
          `<button role="tab" class="${i ? '' : 'on'}" aria-selected="${!i}" data-tab="${t}">${t}</button>`).join('')}</div>
        <div id="tab-panel" role="tabpanel">${TABS['Mô tả']}</div>
      </div>
      <div>
        <div class="box" style="position:sticky;top:96px">
          <h3>Thông tin chung</h3>
          <div class="sum">
            <div><span>Hình thức</span><b>${esc(job.type)}</b></div>
            <div><span>Số lượng</span><b>${job.quantity}</b></div>
            <div><span>Kinh nghiệm</span><b>${esc(job.exp)}</b></div>
            <div><span>Hạn nộp</span><b>[ngày]</b></div>
          </div>
          <a class="btn acc" style="display:block;margin-top:10px" href="ung-tuyen.html?id=${job.id}">Ứng tuyển</a>
          <button class="btn o" id="save" style="display:block;width:100%;margin-top:8px"></button>
        </div>
        <div class="box" style="margin-top:16px"><h4>Việc tương tự</h4>
          <div id="similar">${similar.length ? '' : '<p style="color:var(--mut)">Chưa có việc tương tự.</p>'}</div></div>
      </div>
    </div></section>`;

  // Tab: bấm tab nào hiện nội dung tab đó
  main.querySelector('[role=tablist]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    main.querySelectorAll('[data-tab]').forEach((x) => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-selected', x === b);
    });
    main.querySelector('#tab-panel').innerHTML = TABS[b.dataset.tab];
  });

  // Nút lưu việc đổi ♡ / ♥
  const saveBtn = main.querySelector('#save');
  const paint = () => (saveBtn.innerHTML = icon('heart', { size: 18, fill: isSaved(job.id) }) + (isSaved(job.id) ? ' Đã lưu' : ' Lưu việc'));
  saveBtn.addEventListener('click', () => { toggleSave(job.id); paint(); });
  paint();

  const sim = main.querySelector('#similar');
  if (similar.length) {
    sim.innerHTML = similar.map(jobCard).join('');
    sim.querySelectorAll('.job').forEach((el) => (el.style.gridTemplateColumns = '1fr'));
    sim.querySelectorAll('.lg56').forEach((el) => el.remove());
    bindSaveButtons(sim);
  }
}
