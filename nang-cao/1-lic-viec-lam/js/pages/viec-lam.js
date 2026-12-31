// Tìm việc: lọc nhiều điều kiện, đồng bộ lên URL, sắp xếp, phân trang
import { getData } from '../api.js';
import { esc } from '../utils.js';
import { setCompanies, companyOf, jobCard, bindSaveButtons } from '../ui.js';
import { icon } from '../icons.js';

const PER_PAGE = 4;
const TYPES = ['Thực tập', 'Toàn thời gian', 'Bán thời gian'];
const EXPS = ['Tất cả', 'Chưa có', 'Dưới 1 năm', '1–2 năm'];

const [jobs, companies] = await Promise.all([getData('jobs'), getData('companies')]);
setCompanies(companies);

const form = document.querySelector('#filters');
const $ = (s) => document.querySelector(s);

// ----- 1. Dựng các ô lọc -----
const places = [...new Set(jobs.map((j) => j.location))];
$('#noi').insertAdjacentHTML('beforeend', places.map((p) => `<option>${esc(p)}</option>`).join(''));
$('#types').innerHTML = TYPES.map((t) =>
  `<label class="check"><input type="checkbox" name="type" value="${t}"> ${t}</label>`).join('');
$('#exp').innerHTML = EXPS.map((x) => `<button type="button" data-exp="${x}">${x}</button>`).join('');

// ----- 2. Trạng thái lọc, đọc từ URL khi mở trang -----
const url = new URLSearchParams(location.search);
const state = {
  q: url.get('q') ?? '',
  noi: url.get('noi') ?? '',
  types: url.get('type') ? url.get('type').split(',') : [],
  luong: Number(url.get('luong') ?? 0),
  exp: url.get('kn') ?? 'Tất cả',
  sort: url.get('sort') ?? 'new',
  page: Number(url.get('page') ?? 1),
};

// Đưa trạng thái lên các ô trong form
function fillForm() {
  form.q.value = state.q;
  form.noi.value = state.noi;
  form.querySelectorAll('[name=type]').forEach((c) => (c.checked = state.types.includes(c.value)));
  form.luong.value = state.luong;
  $('#luong-text').textContent = state.luong;
  form.querySelectorAll('[data-exp]').forEach((b) => b.classList.toggle('on', b.dataset.exp === state.exp));
  $('#sort').value = state.sort;
}

// Ghi trạng thái lên URL (không tải lại trang)
function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.noi) p.set('noi', state.noi);
  if (state.types.length) p.set('type', state.types.join(','));
  if (state.luong) p.set('luong', state.luong);
  if (state.exp !== 'Tất cả') p.set('kn', state.exp);
  if (state.sort !== 'new') p.set('sort', state.sort);
  if (state.page > 1) p.set('page', state.page);
  history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
}

// ----- 3. Lọc + vẽ -----
function applyFilters() {
  const q = state.q.toLowerCase();
  let result = jobs.filter((j) =>
    (!q || (j.title + ' ' + j.tags.join(' ') + ' ' + companyOf(j).name).toLowerCase().includes(q)) &&
    (!state.noi || j.location === state.noi) &&
    (!state.types.length || state.types.includes(j.type)) &&
    j.salaryMin >= state.luong &&
    (state.exp === 'Tất cả' || j.exp === state.exp));

  result.sort(state.sort === 'salary'
    ? (a, b) => b.salaryMin - a.salaryMin
    : (a, b) => b.date.localeCompare(a.date));

  const pages = Math.max(1, Math.ceil(result.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const shown = result.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

  $('#count').textContent = `${result.length} việc`;
  $('#list').innerHTML = shown.length
    ? shown.map(jobCard).join('')
    : '<p class="empty">Không có việc phù hợp. Thử bỏ bớt bộ lọc.</p>';
  $('#pages').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) =>
    `<button type="button" data-page="${i + 1}" class="${i + 1 === state.page ? 'on' : ''}"
       aria-label="Trang ${i + 1}">${i + 1}</button>`).join('');

  renderChips();
  syncUrl();
}

// Chip bộ lọc đang áp dụng, mỗi chip có ✕ để bỏ
function renderChips() {
  const chips = [];
  if (state.q) chips.push(['q', `“${state.q}”`]);
  if (state.noi) chips.push(['noi', state.noi]);
  state.types.forEach((t) => chips.push(['type:' + t, t]));
  if (state.luong) chips.push(['luong', `Từ ${state.luong} triệu`]);
  if (state.exp !== 'Tất cả') chips.push(['exp', state.exp]);
  $('#active-chips').innerHTML = chips.map(([key, text]) =>
    `<span class="chip-x">${esc(text)} <button type="button" data-remove="${esc(key)}" aria-label="Bỏ lọc ${esc(text)}">${icon('close', { size: 14 })}</button></span>`).join('');
}

// ----- 4. Sự kiện -----
form.addEventListener('input', () => {
  state.q = form.q.value.trim();
  state.noi = form.noi.value;
  state.types = [...form.querySelectorAll('[name=type]:checked')].map((c) => c.value);
  state.luong = Number(form.luong.value);
  $('#luong-text').textContent = state.luong;
  state.page = 1;
  applyFilters();
});
form.addEventListener('submit', (e) => e.preventDefault());

$('#exp').addEventListener('click', (e) => {
  const b = e.target.closest('[data-exp]');
  if (!b) return;
  state.exp = b.dataset.exp;
  state.page = 1;
  fillForm();
  applyFilters();
});

$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; applyFilters(); });

$('#pages').addEventListener('click', (e) => {
  const b = e.target.closest('[data-page]');
  if (!b) return;
  state.page = Number(b.dataset.page);
  applyFilters();
  scrollTo({ top: 0, behavior: 'smooth' });
});

$('#active-chips').addEventListener('click', (e) => {
  const key = e.target.closest('[data-remove]')?.dataset.remove;
  if (!key) return;
  if (key === 'q') state.q = '';
  else if (key === 'noi') state.noi = '';
  else if (key === 'luong') state.luong = 0;
  else if (key === 'exp') state.exp = 'Tất cả';
  else if (key.startsWith('type:')) state.types = state.types.filter((t) => t !== key.slice(5));
  state.page = 1;
  fillForm();
  applyFilters();
});

bindSaveButtons($('#list'));
fillForm();
applyFilters();
