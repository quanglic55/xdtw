// Bảng sinh viên: tìm (debounce), lọc, sắp xếp, chọn dòng, phân trang, xuất CSV
import { getData } from '../api.js';
import { esc, param, debounce } from '../utils.js';
import { avatar, badge, gpaText } from '../ui.js';

const PER_PAGE = 8;
const students = await getData('students');
const $ = (s) => document.querySelector(s);

const state = { q: param('q') ?? '', cls: '', status: param('status') ?? '', sort: 'name', dir: 1, page: 1 };
const selected = new Set();

// Ô chọn lớp, trạng thái lấy từ dữ liệu
const opts = (arr) => [...new Set(arr)].sort().map((x) => `<option>${esc(x)}</option>`).join('');
$('#cls').insertAdjacentHTML('beforeend', opts(students.map((s) => s.cls)));
$('#status').insertAdjacentHTML('beforeend', opts(students.map((s) => s.status)));
$('#q').value = state.q;
$('#status').value = state.status;

// Sắp xếp tên tiếng Việt theo TÊN (chữ cuối), giống danh sách lớp
const givenName = (n) => n.split(' ').at(-1) + ' ' + n;

function filtered() {
  const q = state.q.toLowerCase();
  return students
    .filter((s) => (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)) &&
      (!state.cls || s.cls === state.cls) && (!state.status || s.status === state.status))
    .sort((a, b) => state.sort === 'gpa'
      ? ((a.gpa ?? -1) - (b.gpa ?? -1)) * state.dir
      : givenName(a.name).localeCompare(givenName(b.name), 'vi') * state.dir);
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const from = (state.page - 1) * PER_PAGE;
  const rows = list.slice(from, from + PER_PAGE);

  $('#rows').innerHTML = rows.length ? rows.map((s) => `
    <tr class="${selected.has(s.id) ? 'sel' : ''}">
      <td><input type="checkbox" class="row-check" data-id="${s.id}" ${selected.has(s.id) ? 'checked' : ''} aria-label="Chọn ${esc(s.name)}"></td>
      <td><a href="ho-so.html?id=${s.id}" style="display:flex;gap:10px;align-items:center">${avatar(s.name, s.id)}<b>${esc(s.name)}</b></a></td>
      <td>${s.id}</td><td>${esc(s.cls)}</td><td><b>${gpaText(s.gpa)}</b></td><td>${badge(s.status)}</td>
    </tr>`).join('') : '<tr><td colspan="6" class="empty" style="border:0">Không có sinh viên phù hợp.</td></tr>';

  // Mũi tên sắp xếp trên tiêu đề cột
  document.querySelectorAll('[data-sort]').forEach((th) => {
    const on = th.dataset.sort === state.sort;
    th.querySelector('span').textContent = on ? (state.dir === 1 ? '▲' : '▼') : '⇅';
    th.setAttribute('aria-sort', on ? (state.dir === 1 ? 'ascending' : 'descending') : 'none');
  });

  $('#all').checked = rows.length > 0 && rows.every((s) => selected.has(s.id));
  $('#info').textContent = `Hiển thị ${list.length ? from + 1 : 0}–${from + rows.length} / ${list.length}` +
    (selected.size ? ` · Đã chọn ${selected.size}` : '');
  $('#pages').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) =>
    `<button type="button" data-page="${i + 1}" class="${i + 1 === state.page ? 'on' : ''}">${i + 1}</button>`).join('');

  const n = [state.q, state.cls, state.status].filter(Boolean).length;
  $('#n-filters').hidden = !n;
  $('#n-filters').textContent = `${n} bộ lọc`;
}

// ----- Sự kiện -----
$('#q').addEventListener('input', debounce((e) => { state.q = e.target.value.trim(); state.page = 1; render(); }, 300));
$('#cls').addEventListener('change', (e) => { state.cls = e.target.value; state.page = 1; render(); });
$('#status').addEventListener('change', (e) => { state.status = e.target.value; state.page = 1; render(); });

function sortBy(th) {
  const key = th.dataset.sort;
  state.dir = state.sort === key ? -state.dir : 1; // bấm lại thì đảo chiều
  state.sort = key;
  render();
}
document.querySelectorAll('[data-sort]').forEach((th) => {
  th.addEventListener('click', () => sortBy(th));
  th.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), sortBy(th)));
});

$('#rows').addEventListener('change', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  e.target.checked ? selected.add(id) : selected.delete(id);
  render();
});
$('#all').addEventListener('change', (e) => {
  const from = (state.page - 1) * PER_PAGE;
  filtered().slice(from, from + PER_PAGE).forEach((s) => (e.target.checked ? selected.add(s.id) : selected.delete(s.id)));
  render();
});
$('#pages').addEventListener('click', (e) => {
  const p = e.target.closest('[data-page]')?.dataset.page;
  if (p) { state.page = Number(p); render(); }
});

// ----- Xuất CSV: danh sách đang lọc (hoặc các dòng đã chọn) -----
$('#csv').addEventListener('click', () => {
  const list = selected.size ? filtered().filter((s) => selected.has(s.id)) : filtered();
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['Mã SV', 'Họ tên', 'Lớp', 'GPA', 'Trạng thái'].map(cell).join(','),
    ...list.map((s) => [s.id, s.name, s.cls, gpaText(s.gpa), s.status].map(cell).join(','))];
  // \uFEFF giúp Excel đọc đúng tiếng Việt
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'danh-sach-sinh-vien.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
