// <app-sidebar active="sinh-vien.html"> – thanh bên chia nhóm, tô mục đang xem
const GROUPS = [
  ['Tổng quan', [['TQ', 'Bảng điều khiển', 'index.html']]],
  ['Đào tạo', [['SV', 'Sinh viên', 'sinh-vien.html'], ['HS', 'Hồ sơ sinh viên', 'ho-so.html'], ['LH', 'Lớp học', 'lop-hoc.html']]],
  ['Hệ thống', [['CĐ', 'Cài đặt', 'cai-dat.html']]],
];

class AppSidebar extends HTMLElement {
  connectedCallback() {
    const page = this.getAttribute('active');
    this.innerHTML = `
      <nav class="sb" aria-label="Menu quản trị">
        ${GROUPS.map(([group, items]) => `<h5>${group}</h5>` + items.map(([icon, text, href]) =>
          `<a href="${href}" class="${href === page ? 'on' : ''}" ${href === page ? 'aria-current="page"' : ''} title="${text}">
             <i aria-hidden="true">${icon}</i><span>${text}</span></a>`).join('')).join('')}
        <div class="sb-card"><b>Học kỳ II</b><p style="opacity:.75;margin:4px 0 8px">Còn 6 tuần (mẫu)</p>
          <div class="pb" style="border:0;background:rgba(255,255,255,.15)"><i style="width:62%;background:#34D399"></i></div></div>
      </nav>`;
  }
}
customElements.define('app-sidebar', AppSidebar);
