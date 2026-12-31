// <site-header active="index.html"> – header dùng chung, có biểu tượng giỏ hàng
import { count, openCart } from '../js/cart.js';
import { icon } from '../js/icons.js';
import './cart-drawer.js';

const LINKS = [
  ['index.html', 'Thực đơn'],
  ['mon.html', 'Chi tiết món'],
  ['thanh-toan.html', 'Thanh toán'],
  ['theo-doi.html', 'Theo dõi đơn'],
  ['lich-su.html', 'Lịch sử'],
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const page = this.getAttribute('active');
    this.innerHTML = `
      <header class="hd">
        <div class="wrap">
          <a class="logo" href="index.html"><i>C</i>LIC Canteen</a>
          <nav class="nav" aria-label="Menu chính">${LINKS.map(([href, text]) =>
            `<a href="${href}" class="${href === page ? 'on' : ''}" ${href === page ? 'aria-current="page"' : ''}>${text}</a>`).join('')}</nav>
          <div class="ic">
            <button class="cart" aria-label="Mở giỏ hàng">${icon('cart')}<b></b></button>
            <span class="av" style="background:#DC2626;width:40px;height:40px" title="Tài khoản mẫu">MA</span>
          </div>
        </div>
      </header>`;

    // Ngăn kéo giỏ hàng chỉ cần 1 cái cho cả trang
    if (!document.querySelector('cart-drawer')) document.body.append(document.createElement('cart-drawer'));

    this.querySelector('.cart').addEventListener('click', openCart);
    window.addEventListener('cart:change', () => this.update());
    window.addEventListener('storage', () => this.update());
    this.update();
  }

  update() {
    const n = count();
    const b = this.querySelector('.cart b');
    b.textContent = n;
    b.hidden = n === 0;
    this.querySelector('.cart').setAttribute('aria-label', `Mở giỏ hàng, có ${n} món`);
  }
}
customElements.define('site-header', SiteHeader);
