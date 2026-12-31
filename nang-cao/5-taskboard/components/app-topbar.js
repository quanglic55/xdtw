// <app-topbar> – thanh trên: tìm kiếm, avatar nhóm, nút “+ Công việc” mở hộp thoại tạo nhanh
// Phím tắt: N mở hộp thoại, / đưa con trỏ vào ô tìm
import { getMembers, addTask, av, applyRole, STATUSES, LABELS } from '../js/tasks.js';
import { toast, param } from '../js/utils.js';
import { icon } from '../js/icons.js';

class AppTopbar extends HTMLElement {
  async connectedCallback() {
    const members = await getMembers();
    this.innerHTML = `
      <header class="app-top">
        <a class="logo" href="index.html"><i>TB</i>TaskBoard</a>
        <form role="search" action="index.html" style="flex:1;max-width:440px;display:flex">
          <label class="sr" for="find">Tìm công việc</label>
          <input id="find" name="q" placeholder="Tìm công việc…  ( / )" style="max-width:none" value="${param('q') ?? ''}">
        </form>
        <div class="tb-r">
          <div class="avs" style="margin-right:6px">${members.slice(0, 3).map((m) => av(m.id)).join('')}</div>
          <button class="btn can-edit" id="quick" style="padding:8px 14px">+ Công việc</button>
          <span class="icb" title="Thông báo (mẫu)">${icon('bell')}<b>2</b></span>
        </div>
      </header>
      <dialog id="quick-dlg" aria-labelledby="q-title">
        <form method="dialog" id="quick-form" novalidate>
          <h3><span id="q-title">Tạo công việc</span><button type="button" data-close aria-label="Đóng">${icon('close')}</button></h3>
          <div class="fg">
            <div class="f full"><label for="q-name">Tên công việc</label><input id="q-name" name="title"><p class="m"></p></div>
            <div class="f"><label for="q-label">Loại</label><select id="q-label" name="label">${Object.keys(LABELS).map((l) => `<option>${l}</option>`).join('')}</select></div>
            <div class="f"><label for="q-status">Cột</label><select id="q-status" name="status">${STATUSES.map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
            <div class="f"><label for="q-due">Hạn</label><input id="q-due" name="due" type="date"><p class="m"></p></div>
            <div class="f"><label for="q-who">Người làm</label><select id="q-who" name="who">${members.map((m) => `<option value="${m.id}">${m.name}</option>`).join('')}</select></div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
            <button type="button" class="btn o" data-close>Hủy</button><button class="btn">Tạo</button>
          </div>
        </form>
      </dialog>`;

    const dlg = this.querySelector('#quick-dlg');
    const form = this.querySelector('#quick-form');
    const open = () => {
      form.reset();
      form.due.value = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
      dlg.showModal();
      form.title.focus();
    };
    this.querySelector('#quick').addEventListener('click', open);
    this.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = form.title.value.trim();
      const box = form.title.closest('.f');
      box.classList.toggle('err', !title);
      box.querySelector('.m').textContent = title ? '' : 'Nhập tên công việc';
      if (!title || !form.due.value) return;
      await addTask({ title, label: form.label.value, status: form.status.value, due: form.due.value, assignees: [form.who.value] });
      dlg.close();
      toast('Đã tạo công việc');
    });

    // Phím tắt (bỏ qua khi đang gõ trong ô nhập)
    document.addEventListener('keydown', (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (typing || e.ctrlKey || e.metaKey || e.altKey || dlg.open) return;
      if (e.key === '/') { e.preventDefault(); this.querySelector('#find').focus(); }
      if (e.key.toLowerCase() === 'n' && !document.body.classList.contains('role-guest')) { e.preventDefault(); open(); }
    });

    applyRole();
  }
}
customElements.define('app-topbar', AppTopbar);
