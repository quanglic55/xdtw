// Thành viên: mời nhiều email, bảng thành viên, đổi vai trò, ẩn nút theo vai trò
import { store } from '../store.js';
import { esc, isEmail, toast } from '../utils.js';
import { getTasks, getMembers, av, me, applyRole } from '../tasks.js';

const tasks = await getTasks();
const base = await getMembers();
const $ = (s) => document.querySelector(s);
const ROLE_BADGE = { 'Quản trị': 'p', 'Thành viên': 'b', 'Khách': 'n' };

// Vai trò đã đổi được lưu đè lên dữ liệu gốc
const roles = () => store.get('roles', {});
const members = () => base.map((m) => ({ ...m, role: roles()[m.id] ?? m.role }));

function render() {
  const isAdmin = me().role === 'Quản trị';
  $('#as').innerHTML = members().map((m) => `<option value="${m.id}" ${m.id === me().id ? 'selected' : ''}>${esc(m.name)} (${m.role})</option>`).join('');

  $('#table').innerHTML = `<tr><th>Thành viên</th><th>Vai trò</th><th>Việc đang làm</th><th>Hoạt động</th></tr>` +
    members().map((m) => {
      const active = tasks.filter((t) => t.assignees.includes(m.id) && t.status !== 'done').length;
      const roleCell = isAdmin && m.id !== me().id
        ? `<label class="sr" for="r-${m.id}">Vai trò của ${esc(m.name)}</label>
           <select id="r-${m.id}" data-role="${m.id}" style="padding:5px 8px;border-radius:8px;border:1px solid var(--line2)">
             ${Object.keys(ROLE_BADGE).map((r) => `<option ${r === m.role ? 'selected' : ''}>${r}</option>`).join('')}</select>`
        : `<span class="bd ${ROLE_BADGE[m.role]}">${m.role}</span>`;
      return `<tr><td><span style="display:flex;gap:10px;align-items:center">${av(m.id, 34)}
          <span><b>${esc(m.name)}</b><br><small style="color:var(--mut)">${esc(m.email)}</small></span></span></td>
        <td>${roleCell}</td><td>${active}</td><td>${esc(m.lastActive)}</td></tr>`;
    }).join('');

  const invites = store.get('invites');
  $('#invites').innerHTML = invites.map((inv, i) => `
    <div class="box" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <div><b>Lời mời đang chờ</b><p style="font-size:14px;color:var(--mut)">${esc(inv.email)} · ${esc(inv.role)} · gửi ${new Date(inv.at).toLocaleDateString('vi-VN')}</p></div>
      <div class="can-edit" style="display:flex;gap:8px"><button class="btn o" style="padding:7px 12px" data-resend="${i}">Gửi lại</button>
        <button class="btn o" style="padding:7px 12px" data-cancel="${i}">Hủy</button></div></div>`).join('');
  applyRole();
}

// ----- Mời nhiều email -----
$('#invite').addEventListener('submit', (e) => {
  e.preventDefault();
  const list = $('#emails').value.split(',').map((s) => s.trim()).filter(Boolean);
  const bad = list.filter((m) => !isEmail(m));
  const box = $('#emails').closest('.f');
  const msg = !list.length ? 'Nhập ít nhất 1 email' : bad.length ? `Email chưa đúng: ${bad.join(', ')}` : '';
  box.classList.toggle('err', !!msg);
  box.querySelector('.m').textContent = msg;
  if (msg) return;
  store.set('invites', [...store.get('invites'), ...list.map((email) => ({ email, role: $('#role').value, at: new Date().toISOString() }))]);
  $('#emails').value = '';
  toast(`Đã gửi ${list.length} lời mời (giả lập)`);
  render();
});

$('#invites').addEventListener('click', (e) => {
  const inv = store.get('invites');
  if (e.target.dataset.resend) toast(`Đã gửi lại cho ${inv[e.target.dataset.resend].email}`);
  if (e.target.dataset.cancel) {
    inv.splice(Number(e.target.dataset.cancel), 1);
    store.set('invites', inv);
    render();
  }
});

// ----- Quản trị đổi vai trò người khác -----
$('#table').addEventListener('change', (e) => {
  const id = e.target.dataset.role;
  if (!id) return;
  store.set('roles', { ...roles(), [id]: e.target.value });
  toast('Đã đổi vai trò');
  render();
});

// ----- Thử xem trang với vai trò khác (để kiểm tra phân quyền) -----
$('#as').addEventListener('change', (e) => {
  const m = members().find((x) => x.id === e.target.value);
  store.set('me', { id: m.id, role: m.role });
  toast(`Đang xem với tư cách ${m.name} (${m.role})`);
  render();
});

render();
