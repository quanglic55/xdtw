// <site-header active="…"> – header nền tối dùng chung
const LINKS = [
  ['index.html', 'Sự kiện'],
  ['lich-trinh.html', 'Lịch trình'],
  ['chon-ghe.html', 'Chọn ghế'],
  ['thanh-toan.html', 'Thanh toán'],
  ['ve-cua-toi.html', 'Vé của tôi'],
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const page = this.getAttribute('active');
    this.innerHTML = `
      <header class="hd"><div class="wrap">
        <a class="logo" href="index.html"><i>TF</i>Techfest Ticket</a>
        <nav class="nav" aria-label="Menu chính">${LINKS.map(([href, text]) =>
          `<a href="${href}" class="${href === page ? 'on' : ''}" ${href === page ? 'aria-current="page"' : ''}>${text}</a>`).join('')}</nav>
        <div class="ic"><a class="btn acc" href="chon-ghe.html">Mua vé</a></div>
      </div></header>`;
  }
}
customElements.define('site-header', SiteHeader);
