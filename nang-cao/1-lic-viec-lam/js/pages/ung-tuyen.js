// Ứng tuyển: form 3 bước, kéo thả CV (PDF ≤ 2 MB), lưu nháp tự động
import { getData } from '../api.js';
import { store } from '../store.js';
import { esc, param, isEmail, toast } from '../utils.js';
import { setCompanies, companyOf, logo } from '../ui.js';
import { icon } from '../icons.js';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const STEPS = ['Thông tin', 'CV và thư', 'Xác nhận'];

const [jobs, companies] = await Promise.all([getData('jobs'), getData('companies')]);
setCompanies(companies);
const job = jobs.find((j) => j.id === Number(param('id') ?? jobs[0].id)) ?? jobs[0];

const form = document.querySelector('#apply');
const $ = (s) => form.querySelector(s);
let step = 1;

// Nháp: các ô chữ + thông tin file (không lưu được nội dung file vào localStorage)
const DRAFT_KEY = 'draft-apply-' + job.id;
const draft = store.get(DRAFT_KEY, {});
['name', 'cls', 'email', 'phone', 'letter', 'link'].forEach((k) => (form[k].value = draft[k] ?? ''));
let file = draft.file ?? null; // { name, size }

document.querySelector('#title').textContent = 'Ứng tuyển: ' + job.title;
const c = companyOf(job);
document.querySelector('#job-box').innerHTML = `
  <h3>Vị trí ứng tuyển</h3>
  <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">${logo(c)}
    <div><b>${esc(job.title)}</b><p style="font-size:13px;color:var(--mut)">${esc(c.name)}</p></div></div>
  <div class="sum" id="side-sum"></div>`;

// ----- Lưu nháp mỗi khi gõ -----
form.addEventListener('input', () => {
  const data = Object.fromEntries(['name', 'cls', 'email', 'phone', 'letter', 'link'].map((k) => [k, form[k].value]));
  store.set(DRAFT_KEY, { ...data, file });
  updateSide();
});

function updateSide() {
  document.querySelector('#side-sum').innerHTML = `
    <div><span>Họ tên</span><b>${esc(form.name.value) || '—'}</b></div>
    <div><span>Lớp</span><b>${esc(form.cls.value) || '—'}</b></div>
    <div><span>Email</span><b>${esc(form.email.value) || '—'}</b></div>`;
}

// ----- Kiểm tra từng ô -----
function setErr(input, msg) {
  const box = input.closest('.f');
  box.classList.toggle('err', !!msg);
  box.querySelector('.m').textContent = msg;
  return !msg;
}

function validate(n) {
  let ok = true;
  if (n === 1) {
    ok = setErr(form.name, form.name.value.trim().length < 2 ? 'Nhập họ và tên' : '') & ok;
    ok = setErr(form.cls, form.cls.value.trim() ? '' : 'Nhập lớp') & ok;
    ok = setErr(form.email, isEmail(form.email.value) ? '' : 'Email chưa đúng định dạng') & ok;
    ok = setErr(form.phone, /^0\d{9}$/.test(form.phone.value.trim()) ? '' : 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0') & ok;
  }
  if (n === 2) {
    const len = form.letter.value.trim().length;
    ok = setErr(form.letter, len >= 50 ? '' : `Cần ít nhất 50 ký tự (hiện có ${len})`) & ok;
    document.querySelector('#cv-msg').textContent = file ? '' : 'Hãy tải lên CV dạng PDF';
    ok = ok && !!file;
    const link = form.link.value.trim();
    ok = setErr(form.link, !link || /^https?:\/\//.test(link) ? '' : 'Link phải bắt đầu bằng http:// hoặc https://') & ok;
  }
  if (n === 3) {
    const agreed = document.querySelector('#agree').checked;
    document.querySelector('#agree-msg').textContent = agreed ? '' : 'Hãy xác nhận trước khi gửi';
    ok = agreed;
  }
  return !!ok;
}

// ----- Kéo thả file CV -----
const drop = document.querySelector('#drop');
const input = document.querySelector('#cv');

function pickFile(f) {
  const msg = document.querySelector('#cv-msg');
  if (!f) return;
  if (f.type !== 'application/pdf') return (msg.textContent = 'Chỉ nhận file PDF');
  if (f.size > MAX_SIZE) return (msg.textContent = `File ${Math.round(f.size / 1024)} KB, vượt quá 2 MB`);
  msg.textContent = '';
  file = { name: f.name, size: f.size };
  form.dispatchEvent(new Event('input')); // lưu nháp
  showFile();
}

function showFile() {
  document.querySelector('#file-box').innerHTML = file ? `
    <div class="file"><i>PDF</i><div style="flex:1"><b>${esc(file.name)}</b>
      <div class="pb" style="margin-top:6px"><i style="width:100%"></i></div></div>
      <span style="font-size:13px;color:var(--mut)">${Math.round(file.size / 1024)} KB</span>
      <button type="button" id="rm-file" aria-label="Bỏ file">${icon('close', { size: 18 })}</button></div>` : '';
  document.querySelector('#rm-file')?.addEventListener('click', () => {
    file = null; input.value = ''; showFile(); form.dispatchEvent(new Event('input'));
  });
}

input.addEventListener('change', () => pickFile(input.files[0]));
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  drop.classList.remove('over');
  pickFile(e.dataTransfer.files[0]);
});

// ----- Chuyển bước -----
function showStep() {
  form.querySelectorAll('[data-step]').forEach((fs) => (fs.hidden = Number(fs.dataset.step) !== step));
  document.querySelector('#steps').innerHTML = STEPS.map((name, i) => {
    const n = i + 1;
    const cls = n < step ? 'dn' : n === step ? 'on' : '';
    return (i ? `<hr class="${n <= step ? 'dn' : ''}">` : '') +
      `<div class="${cls}"><i>${n < step ? icon('check', { size: 16 }) : n}</i>${name}</div>`;
  }).join('');
  $('#back').style.visibility = step === 1 ? 'hidden' : 'visible';
  $('#next').textContent = step === 3 ? 'Gửi hồ sơ' : 'Tiếp tục ›';
  if (step === 3) {
    document.querySelector('#review').innerHTML = `
      <div><span>Họ tên</span><b>${esc(form.name.value)}</b></div>
      <div><span>Lớp</span><b>${esc(form.cls.value)}</b></div>
      <div><span>Email</span><b>${esc(form.email.value)}</b></div>
      <div><span>Số điện thoại</span><b>${esc(form.phone.value)}</b></div>
      <div><span>CV</span><b>${esc(file?.name)}</b></div>
      <div><span>Thư giới thiệu</span><b>${form.letter.value.trim().length} ký tự</b></div>`;
  }
}

$('#back').addEventListener('click', () => { step--; showStep(); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate(step)) return;
  if (step < 3) { step++; showStep(); return; }

  // Gửi (giả lập): lưu đơn vào localStorage rồi xóa nháp
  const apps = store.get('applications');
  apps.push({ id: Date.now(), jobId: job.id, date: new Date().toISOString(), status: 'Đã gửi' });
  store.set('applications', apps);
  store.remove(DRAFT_KEY);
  toast('Đã gửi hồ sơ (giả lập)');
  setTimeout(() => (location.href = 'da-luu.html?tab=applied'), 800);
});

showFile();
updateSide();
showStep();
