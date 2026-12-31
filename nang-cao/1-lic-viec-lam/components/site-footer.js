// <site-footer> – footer dùng chung, có ô đăng ký nhận việc qua email
import { isEmail, toast } from '../js/utils.js';

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="ft">
        <div class="wrap">
          <div class="cols">
            <div><h4>LIC Việc làm</h4><p>Kết nối sinh viên LIC với doanh nghiệp tuyển dụng.</p>
              <div class="soc"><span>Facebook</span><span>Zalo</span><span>YouTube</span></div></div>
            <div><h4>Trang</h4><ul>
              <li><a href="index.html">Trang chủ</a></li><li><a href="viec-lam.html">Việc làm</a></li>
              <li><a href="da-luu.html">Việc đã lưu</a></li></ul></div>
            <div><h4>Liên hệ</h4><ul><li>[Địa chỉ]</li><li>[Số điện thoại]</li><li>[Email]</li></ul></div>
            <div><h4>Việc mới mỗi tuần</h4><p>Nhận việc phù hợp qua email.</p>
              <form class="nl" novalidate>
                <input type="email" placeholder="email@vidu.com" aria-label="Email nhận tin">
                <button>Gửi</button>
              </form></div>
          </div>
          <div class="cp"><span>© 2026 LIC Việc làm · Bài tập website nâng cao</span><span>Dữ liệu mẫu</span></div>
        </div>
      </footer>`;

    this.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = e.target.querySelector('input');
      if (!isEmail(input.value)) return toast('Email chưa đúng định dạng');
      toast('Đã đăng ký nhận tin (giả lập)');
      input.value = '';
    });
  }
}
customElements.define('site-footer', SiteFooter);
