// Trang chủ: form tìm kiếm → viec-lam.html?q=…&noi=…, 3 việc mới nhất, nhà tuyển dụng
import { getData } from '../api.js';
import { esc } from '../utils.js';
import { setCompanies, jobCard, bindSaveButtons, logo } from '../ui.js';

const [jobs, companies] = await Promise.all([getData('jobs'), getData('companies')]);
setCompanies(companies);

document.querySelector('#job-count').textContent = jobs.length;

// Danh sách địa điểm lấy từ dữ liệu, không viết cứng
const places = [...new Set(jobs.map((j) => j.location))];
document.querySelector('#noi').insertAdjacentHTML('beforeend',
  places.map((p) => `<option>${esc(p)}</option>`).join(''));

// Gửi form: chuyển sang trang tìm việc, điều kiện nằm trên URL
document.querySelector('#search').addEventListener('submit', (e) => {
  e.preventDefault();
  const params = new URLSearchParams();
  const q = e.target.q.value.trim();
  const noi = e.target.noi.value;
  if (q) params.set('q', q);
  if (noi) params.set('noi', noi);
  location.href = 'viec-lam.html?' + params;
});

// Chip từ khóa phổ biến: đếm tag xuất hiện nhiều nhất
const tagCount = {};
jobs.flatMap((j) => j.tags).forEach((t) => (tagCount[t] = (tagCount[t] ?? 0) + 1));
const hot = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
document.querySelector('#hot-tags').innerHTML = hot
  .map(([t]) => `<a href="viec-lam.html?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join('');

// 3 việc mới nhất
const latest = [...jobs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
const list = document.querySelector('#latest');
list.innerHTML = latest.map(jobCard).join('');
bindSaveButtons(list);

// Nhà tuyển dụng + số việc đang tuyển
document.querySelector('#companies').innerHTML = companies.map((c) => {
  const n = jobs.filter((j) => j.company === c.id).length;
  return `<div class="box" style="display:flex;gap:12px;align-items:center">${logo(c)}
    <div><b>${esc(c.name)}</b><p style="font-size:13px;color:var(--mut)">${n} việc đang tuyển</p></div></div>`;
}).join('');
