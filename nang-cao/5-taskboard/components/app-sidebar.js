// <app-sidebar active="…"> – thanh bên, thẻ tiến độ sprint tính từ danh sách công việc
import { getTasks } from '../js/tasks.js';

const GROUPS = [
  ['Dự án', [['BG', 'Bảng công việc', 'index.html'], ['CT', 'Chi tiết công việc', 'chi-tiet.html'], ['LỊ', 'Lịch', 'lich.html']]],
  ['Nhóm', [['BC', 'Báo cáo', 'bao-cao.html'], ['TV', 'Thành viên', 'thanh-vien.html']]],
];

class AppSidebar extends HTMLElement {
  connectedCallback() {
    const page = this.getAttribute('active');
    this.innerHTML = `
      <nav class="sb" aria-label="Menu dự án">
        ${GROUPS.map(([g, items]) => `<h5>${g}</h5>` + items.map(([ic, text, href]) =>
          `<a href="${href}" class="${href === page ? 'on' : ''}" ${href === page ? 'aria-current="page"' : ''}><i aria-hidden="true">${ic}</i><span>${text}</span></a>`).join('')).join('')}
        <div class="sb-card"><b>Sprint 12</b><p class="sp-text" style="opacity:.75;margin:4px 0 8px"></p>
          <div class="pb" style="border:0;background:rgba(255,255,255,.15)"><i class="sp-bar" style="background:#FBBF24"></i></div>
          <p style="margin-top:12px;opacity:.6;font-size:12px">Phím tắt: <kbd>N</kbd> tạo việc · <kbd>/</kbd> tìm</p></div>
      </nav>`;
    window.addEventListener('tasks:change', () => this.update());
    this.update();
  }

  async update() {
    const tasks = await getTasks();
    const done = tasks.filter((t) => t.status === 'done').length;
    const pct = Math.round((done / tasks.length) * 100) || 0;
    this.querySelector('.sp-text').textContent = `${done}/${tasks.length} việc hoàn thành`;
    this.querySelector('.sp-bar').style.width = pct + '%';
  }
}
customElements.define('app-sidebar', AppSidebar);
