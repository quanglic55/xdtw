// <app-topbar> – thanh trên cùng: tìm kiếm (Ctrl + K), đổi chế độ tối, thông báo
import { store } from '../js/store.js';
import { icon } from '../js/icons.js';

class AppTopbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header class="app-top">
        <a class="logo" href="index.html"><i>LA</i>LIC Admin</a>
        <form role="search" style="flex:1;max-width:440px;display:flex">
          <label class="sr" for="global-search">Tìm sinh viên</label>
          <input id="global-search" placeholder="Tìm sinh viên theo tên, mã…  (Ctrl + K)" style="max-width:none">
        </form>
        <div class="tb-r">
          <button class="icb" id="theme-btn" aria-label="Đổi chế độ sáng/tối"></button>
          <a class="icb" href="sinh-vien.html?status=C%E1%BA%A3nh%20b%C3%A1o" aria-label="Thông báo cảnh báo học vụ">${icon('bell')}<b>!</b></a>
          <span class="av" style="background:var(--pri);width:38px;height:38px" title="Tài khoản mẫu">QT</span>
        </div>
      </header>`;

    const input = this.querySelector('input');
    // Ctrl + K (hoặc ⌘ + K) đưa con trỏ vào ô tìm kiếm
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      }
    });
    // Enter: sang trang Sinh viên với từ khóa trên URL
    this.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      location.href = 'sinh-vien.html?q=' + encodeURIComponent(input.value.trim());
    });

    const btn = this.querySelector('#theme-btn');
    const paint = () => (btn.innerHTML = document.documentElement.classList.contains('dark') ? icon('sun') : icon('moon'));
    btn.addEventListener('click', () => {
      const t = store.get('theme', {});
      t.dark = !t.dark;
      store.set('theme', t);
      document.documentElement.classList.toggle('dark', t.dark);
      document.documentElement.style.setProperty('--pri-t', t.dark ? '#A5B4FC' : (t.pri ?? '#4338CA'));
      paint();
    });
    window.addEventListener('store:change', paint);
    paint();
  }
}
customElements.define('app-topbar', AppTopbar);
