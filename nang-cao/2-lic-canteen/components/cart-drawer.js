// <cart-drawer> – ngăn kéo giỏ hàng trượt từ bên phải
// Mở khi window phát 'cart:open'. Đóng khi bấm nền mờ, nút ✕ hoặc phím Esc.
import { getCart, updateQty, subtotal, discount, getVoucher } from '../js/cart.js';
import { money, esc } from '../js/utils.js';
import { icon } from '../js/icons.js';

class CartDrawer extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="ovl"></div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden="true">
        <h3 id="cart-title" style="display:flex;justify-content:space-between">Giỏ của bạn
          <button class="x" aria-label="Đóng giỏ hàng" style="color:var(--mut)">${icon('close')}</button></h3>
        <div class="items" style="display:flex;flex-direction:column;gap:14px"></div>
        <div class="sum" style="margin-top:auto;border-top:1px solid var(--line);padding-top:14px"></div>
        <a class="btn go" href="thanh-toan.html">Thanh toán</a>
      </aside>`;
    this.ovl = this.querySelector('.ovl');
    this.panel = this.querySelector('.drawer');

    window.addEventListener('cart:open', () => this.open());
    window.addEventListener('cart:change', () => this.render());
    this.ovl.addEventListener('click', () => this.close());
    this.querySelector('.x').addEventListener('click', () => this.close());
    document.addEventListener('keydown', (e) => e.key === 'Escape' && this.close());

    // Nút − / + trong ngăn kéo
    this.addEventListener('click', (e) => {
      const b = e.target.closest('[data-qty]');
      if (b) updateQty(b.dataset.key, Number(b.dataset.qty));
    });
    this.render();
  }

  open() {
    this.render();
    this.ovl.classList.add('open');
    this.panel.classList.add('open');
    this.panel.setAttribute('aria-hidden', 'false');
    this.querySelector('.x').focus();
  }

  close() {
    this.ovl.classList.remove('open');
    this.panel.classList.remove('open');
    this.panel.setAttribute('aria-hidden', 'true');
  }

  render() {
    const cart = getCart();
    this.querySelector('.items').innerHTML = cart.length ? cart.map((it) => `
      <div class="line-item">
        <div class="th" style="background:linear-gradient(135deg,${it.colors[0]},${it.colors[1]})"></div>
        <div style="flex:1"><b>${esc(it.name)}</b>
          <p style="font-size:13px;color:var(--mut)">${[it.size, ...(it.toppings ?? [])].filter(Boolean).map(esc).join(', ') || '&nbsp;'}</p>
          <p style="font-size:13px;font-weight:700">${money(it.price)}</p></div>
        <span class="qty">
          <button data-qty="-1" data-key="${esc(it.key)}" aria-label="Bớt ${esc(it.name)}">−</button>
          <b>${it.qty}</b>
          <button data-qty="1" data-key="${esc(it.key)}" aria-label="Thêm ${esc(it.name)}">+</button></span>
      </div>`).join('') : '<p class="empty">Giỏ đang trống. Chọn món ở thực đơn nhé.</p>';

    const code = getVoucher();
    const sub = subtotal(cart);
    const dis = discount(cart);
    this.querySelector('.sum').innerHTML = `
      <div><span>Tạm tính</span><b>${money(sub)}</b></div>
      ${dis ? `<div><span>Mã ${esc(code)}</span><b>−${money(dis)}</b></div>` : ''}
      <div class="t"><span>Tổng</span><span>${money(sub - dis)}</span></div>`;
    const go = this.querySelector('.go');
    go.textContent = `Thanh toán (${cart.reduce((s, x) => s + x.qty, 0)} món)`;
    go.classList.toggle('hidden', !cart.length);
  }
}
customElements.define('cart-drawer', CartDrawer);
