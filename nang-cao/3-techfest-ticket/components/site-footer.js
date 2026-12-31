// <site-footer> – footer dùng chung, ô nhắc lịch sự kiện
import { isEmail, toast } from '../js/utils.js';

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="ft"><div class="wrap">
        <div class="cols">
          <div><h4>Techfest Ticket</h4><p>Bán vé sự kiện công nghệ sinh viên (sự kiện mẫu).</p>
            <div class="soc"><span>Facebook</span><span>Zalo</span><span>YouTube</span></div></div>
          <div><h4>Trang</h4><ul><li><a href="index.html">Sự kiện</a></li><li><a href="lich-trinh.html">Lịch trình</a></li><li><a href="ve-cua-toi.html">Vé của tôi</a></li></ul></div>
          <div><h4>Liên hệ</h4><ul><li>[Địa chỉ]</li><li>[Số điện thoại]</li><li>[Email]</li></ul></div>
          <div><h4>Nhắc lịch sự kiện</h4><p>Nhận thông báo trước giờ diễn ra.</p>
            <form class="nl" novalidate><input type="email" placeholder="email@vidu.com" aria-label="Email nhắc lịch"><button>Gửi</button></form></div>
        </div>
        <div class="cp"><span>© 2026 Techfest Ticket · Bài tập website nâng cao</span><span>Dữ liệu mẫu</span></div>
      </div></footer>`;
    this.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      toast(isEmail(e.target.querySelector('input').value) ? 'Đã đăng ký nhắc lịch (giả lập)' : 'Email chưa đúng định dạng');
    });
  }
}
customElements.define('site-footer', SiteFooter);
