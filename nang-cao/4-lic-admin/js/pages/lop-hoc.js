// Lớp học: thêm / sửa / xóa lớp bằng hộp thoại <dialog>, lưu localStorage
import { getData } from '../api.js';
import { store } from '../store.js';
import { esc, toast } from '../utils.js';
import { icon } from '../icons.js';

document.querySelector('#dlg-x').innerHTML = icon('close');

const MAX_SIZE = 45;
// Lần đầu: lấy từ data/classes.json; sau đó dùng bản trong localStorage
let classes = store.get('classes', null) ?? (await getData('classes'));
const $ = (s) => document.querySelector(s);
const dlg = $('#dlg');
const form = $('#class-form');
let editingId = null;

function render() {
  $('#sub').textContent = `${classes.length} lớp · học kỳ II`;
  $('#grid').innerHTML = classes.length ? classes.map((c) => `
    <article class="box">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="tag">${esc(c.major)}</span>
        <div class="card-actions"><button data-edit="${c.id}">Sửa</button><button data-del="${c.id}">Xóa</button></div>
      </div>
      <h3 style="margin:10px 0 2px">${esc(c.name)}</h3>
      <p style="font-size:13px;color:var(--mut)">GVCN: ${esc(c.teacher)} · ${c.size} SV</p>
      <div class="pb" style="margin:12px 0 4px"><i style="width:${c.progress}%"></i></div>
      <p style="font-size:12px;color:var(--mut)">Tiến độ học kỳ ${c.progress}%</p>
      ${c.note ? `<p style="font-size:13px;margin-top:6px">${esc(c.note)}</p>` : ''}
    </article>`).join('') : '<p class="empty" style="grid-column:1/-1">Chưa có lớp nào.</p>';
}

const save = () => store.set('classes', classes);

// ----- Mở hộp thoại -----
function openDialog(c = null) {
  editingId = c?.id ?? null;
  $('#dlg-title').textContent = c ? 'Sửa lớp học' : 'Thêm lớp học';
  form.reset();
  form.querySelectorAll('.f').forEach((f) => f.classList.remove('err'));
  form.querySelectorAll('.m').forEach((m) => (m.textContent = ''));
  if (c) ['name', 'major', 'teacher', 'size', 'note'].forEach((k) => (form[k].value = c[k]));
  dlg.showModal();
  form.name.focus();
}

$('#add').addEventListener('click', () => openDialog());
$('#cancel').addEventListener('click', () => dlg.close());
$('#dlg-x').addEventListener('click', () => dlg.close());

// ----- Kiểm tra và lưu -----
const setErr = (input, msg) => {
  input.closest('.f').classList.toggle('err', !!msg);
  input.closest('.f').querySelector('.m').textContent = msg;
  return !msg;
};

form.addEventListener('submit', (e) => {
  e.preventDefault(); // tự đóng hộp thoại khi hợp lệ
  const name = form.name.value.trim();
  const size = Number(form.size.value);
  const dup = classes.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editingId);
  let ok = setErr(form.name, !name ? 'Nhập tên lớp' : dup ? 'Tên lớp đã tồn tại' : '');
  ok = setErr(form.teacher, form.teacher.value.trim() ? '' : 'Nhập giáo viên chủ nhiệm') && ok;
  ok = setErr(form.size, !size || size < 1 ? 'Nhập sĩ số' : size > MAX_SIZE ? `Tối đa ${MAX_SIZE} sinh viên` : '') && ok;
  if (!ok) return;

  const data = { name, major: form.major.value, teacher: form.teacher.value.trim(), size, note: form.note.value.trim(), max: MAX_SIZE };
  if (editingId) {
    classes = classes.map((c) => (c.id === editingId ? { ...c, ...data } : c));
    toast('Đã cập nhật lớp');
  } else {
    classes.push({ id: Date.now(), progress: 0, ...data });
    toast('Đã thêm lớp');
  }
  save();
  dlg.close();
  render();
});

// ----- Sửa / Xóa trên thẻ lớp -----
$('#grid').addEventListener('click', (e) => {
  const edit = e.target.closest('[data-edit]');
  const del = e.target.closest('[data-del]');
  if (edit) openDialog(classes.find((c) => c.id === Number(edit.dataset.edit)));
  if (del) {
    const c = classes.find((x) => x.id === Number(del.dataset.del));
    if (confirm(`Xóa lớp ${c.name}? Thao tác này không hoàn tác được.`)) {
      classes = classes.filter((x) => x !== c);
      save();
      render();
    }
  }
});

render();
