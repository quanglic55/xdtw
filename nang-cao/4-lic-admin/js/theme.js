// Chạy sớm nhất trong <head> (script thường, không phải module)
// để áp dụng chế độ tối / màu chủ đạo trước khi trang hiện ra, tránh bị "nháy" màu.
(function () {
  let t = {};
  try { t = JSON.parse(localStorage.getItem('theme')) || {}; } catch (e) { /* bỏ qua */ }
  const root = document.documentElement;
  if (t.dark) root.classList.add('dark');
  if (t.compact) root.classList.add('compact');
  if (t.pri) {
    root.style.setProperty('--pri', t.pri);
    if (!t.dark) root.style.setProperty('--pri-t', t.pri);
  }
})();
