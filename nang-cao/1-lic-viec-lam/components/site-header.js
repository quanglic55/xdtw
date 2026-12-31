// <site-header active="viec-lam.html"> – header dùng chung cho mọi trang
import { store } from '../js/store.js';
import { icon } from '../js/icons.js';

const LINKS = [
  ['index.html', 'Trang chủ'],
  ['viec-lam.html', 'Việc làm'],
  ['chi-tiet.html', 'Chi tiết'],
  ['ung-tuyen.html', 'Ứng tuyển'],
  ['da-luu.html', 'Đã lưu'],
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const page = this.getAttribute('active');
    const nav = LINKS.map(([href, text]) =>
      `<a href="${href}" class="${href === page ? 'on' : ''}"
          ${href === page ? 'aria-current="page"' : ''}>${text}</a>`).join('');

    this.innerHTML = `
      <header class="hd">
        <div class="wrap">
          <a class="logo" href="index.html"><i>VL</i>LIC Việc làm</a>
          <nav class="nav" aria-label="Menu chính">${nav}</nav>
          <div class="ic">
            <a class="cart" href="da-luu.html" aria-label="Việc đã lưu" style="color:var(--acc-t)">${icon('heart', { fill: true })}<b></b></a>
            <a class="btn" href="index.html#nha-tuyen-dung">Nhà tuyển dụng</a>
          </div>
        </div>
      </header>`;

    this.updateCount();
    // Khi trang khác lưu/bỏ lưu việc, cập nhật lại số trên ♥
    window.addEventListener('store:change', () => this.updateCount());
    window.addEventListener('storage', () => this.updateCount()); // thay đổi từ tab khác
  }

  updateCount() {
    const n = store.get('saved').length;
    const badge = this.querySelector('.cart b');
    badge.textContent = n;
    badge.hidden = n === 0;
  }
}
customElements.define('site-header', SiteHeader);
