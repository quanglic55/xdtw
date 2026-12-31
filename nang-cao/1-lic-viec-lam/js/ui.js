// Hàm vẽ giao diện và xử lý "lưu việc" dùng ở nhiều trang
import { store } from './store.js';
import { esc } from './utils.js';
import { icon } from './icons.js';

let companies = {};
export function setCompanies(list) {
  companies = Object.fromEntries(list.map((c) => [c.id, c]));
}
export const companyOf = (job) => companies[job.company] ?? { name: job.company, mark: '?', color: '#64748B' };

// ----- Việc đã lưu (mảng id trong localStorage 'saved') -----
export const getSaved = () => store.get('saved');
export const isSaved = (id) => getSaved().includes(id);
export function toggleSave(id) {
  const saved = getSaved();
  const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
  store.set('saved', next);
  return next.includes(id);
}

// Logo chữ của công ty
export const logo = (c, size = 56) =>
  `<span class="lg56" style="background:${c.color};width:${size}px;height:${size}px">${c.mark}</span>`;

// Một dòng việc làm trong danh sách
export function jobCard(job) {
  const c = companyOf(job);
  const isNew = (Date.now() - new Date(job.date)) / 864e5 < 5; // đăng trong 5 ngày
  const saved = isSaved(job.id);
  return `
    <article class="job">
      ${logo(c)}
      <div>
        <h3><a href="chi-tiet.html?id=${job.id}">${esc(job.title)}</a>
          ${isNew ? '<span class="bd r">Mới</span>' : ''}</h3>
        <p>${esc(c.name)} · ${esc(job.location)}</p>
        <div class="tg2">${[job.type, ...job.tags.filter((t) => t !== job.type)].map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
      <div style="text-align:right">
        <div class="price">${esc(job.salary)}</div>
        <button class="sav" data-save="${job.id}" aria-pressed="${saved}"
          aria-label="${saved ? 'Bỏ lưu' : 'Lưu'} việc ${esc(job.title)}">${icon('heart', { fill: saved })}</button>
      </div>
    </article>`;
}

// Bắt sự kiện bấm ♡/♥ trong một vùng (dùng event delegation)
export function bindSaveButtons(container, onChange) {
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-save]');
    if (!btn) return;
    const id = Number(btn.dataset.save);
    const nowSaved = toggleSave(id);
    btn.innerHTML = icon('heart', { fill: nowSaved });
    btn.setAttribute('aria-pressed', nowSaved);
    onChange?.(id, nowSaved);
  });
}
