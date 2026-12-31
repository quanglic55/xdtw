// <site-footer> – footer dùng chung
import { isEmail, toast } from '../js/utils.js';

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="ft"><div class="wrap">
        <div class="cols">
          <div><h4>LIC Canteen</h4><p>Đặt món căng tin, nhận tại lớp hoặc quầy.</p>
            <div class="soc"><span>Facebook</span><span>Zalo</span><span>YouTube</span></div></div>
          <div><h4>Trang</h4><ul><li><a href="index.html">Thực đơn</a></li><li><a href="theo-doi.html">Theo dõi đơn</a></li><li><a href="lich-su.html">Lịch sử</a></li></ul></div>
          <div><h4>Liên hệ</h4><ul><li>[Địa chỉ]</li><li>[Số điện thoại]</li><li>[Email]</li></ul></div>
          <div><h4>Giờ phục vụ</h4><p>6:30 – 19:00, Thứ 2 – Thứ 7.</p>
            <form class="nl" novalidate><input type="email" placeholder="email@vidu.com" aria-label="Email nhận ưu đãi"><button>Gửi</button></form></div>
        </div>
        <div class="cp"><span>© 2026 LIC Canteen · Bài tập website nâng cao</span><span>Dữ liệu mẫu</span></div>
      </div></footer>`;
    this.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = e.target.querySelector('input');
      toast(isEmail(input.value) ? 'Đã đăng ký nhận ưu đãi (giả lập)' : 'Email chưa đúng định dạng');
    });
  }
}
customElements.define('site-footer', SiteFooter);
