// <app-footer> – dòng chân trang nhỏ
customElements.define('app-footer', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<footer class="app-ft"><span>© 2026 LIC Admin · Bài tập website nâng cao</span><span>Dữ liệu mẫu, tên là giả định</span></footer>`;
  }
});
