// Thanh toán: đếm ngược giữ ghế, kiểm tra form, tạo vé
import { getData } from '../api.js';
import { store } from '../store.js';
import { money, esc, isEmail, toast } from '../utils.js';

const main = document.querySelector('#pay');
const hold = JSON.parse(sessionStorage.getItem('hold') ?? 'null');
const event = await getData('event');

if (!hold || hold.until < Date.now()) {
  sessionStorage.removeItem('hold');
  main.innerHTML = `<div class="wrap" style="padding:60px 0"><div class="empty">
    <h2>${hold ? 'Hết thời gian giữ ghế' : 'Bạn chưa chọn ghế'}</h2>
    <p>Hãy chọn ghế trước khi thanh toán.</p><a class="btn" href="chon-ghe.html" style="margin-top:14px">Chọn ghế</a></div></div>`;
} else {
  render();
}

function render() {
  const total = hold.seats.reduce((s, x) => s + x.price, 0);
  const needStudentId = hold.seats.some((s) => s.tier === 'Sinh viên');
  main.innerHTML = `
    <section class="pg-hd"><div class="wrap">
      <p class="crumb"><a href="chon-ghe.html">Chọn ghế</a> / <b>Thanh toán</b></p>
      <h1>Thông tin người mua</h1><p>Bước 2/3 · Thanh toán giả lập, không trừ tiền thật.</p>
    </div></section>
    <section class="sec" style="padding-top:28px"><div class="wrap side r">
      <form class="box" id="form" novalidate>
        <div class="steps"><span class="dn">1 · Chọn ghế</span><span class="on">2 · Thông tin</span><span>3 · Nhận vé</span></div>
        <div class="fg">
          <div class="f"><label for="name">Họ và tên</label><input id="name" autocomplete="name"><p class="m"></p></div>
          <div class="f"><label for="sid">Mã sinh viên ${needStudentId ? '(bắt buộc với vé Sinh viên)' : '(không bắt buộc)'}</label>
            <input id="sid" placeholder="VD: 27A1001"><p class="m"></p></div>
          <div class="f full"><label for="email">Email nhận vé</label><input id="email" type="email" autocomplete="email"><p class="m"></p></div>
        </div>
        <h4 style="margin:16px 0 8px">Phương thức</h4>
        <div class="chips" id="method"><button type="button" class="on">Chuyển khoản (giả lập)</button><button type="button">Thanh toán tại quầy</button></div>
        <label class="check" style="margin-top:14px"><input type="checkbox" id="agree"> Tôi đồng ý với quy định tham dự sự kiện</label>
        <p class="m" id="agree-msg" style="color:#C9373C;font-size:12px;font-weight:700"></p>
        <button class="btn" style="margin-top:14px">Xác nhận</button>
      </form>
      <div>
        <div class="box" style="background:#1E1B4B;color:#fff;border:0;text-align:center">
          <p style="opacity:.8;font-size:13px">Ghế được giữ trong</p>
          <div class="big-time" id="clock" aria-live="off">10:00</div>
        </div>
        <div class="box" style="margin-top:14px"><h3>Đơn vé</h3>
          <div class="sum">${hold.seats.map((s) => `<div><span>${s.code} · ${esc(s.tier)}</span><b>${money(s.price)}</b></div>`).join('')}
            <div><span>Phí dịch vụ</span><b>0đ</b></div>
            <div class="t"><span>Tổng</span><span>${money(total)}</span></div></div></div>
      </div>
    </div></section>`;

  // ----- Đếm ngược giữ ghế -----
  const clock = main.querySelector('#clock');
  const timer = setInterval(() => {
    const left = hold.until - Date.now();
    if (left <= 0) {
      clearInterval(timer);
      sessionStorage.removeItem('hold'); // nhả ghế
      toast('Hết thời gian giữ ghế, mời bạn chọn lại');
      setTimeout(() => (location.href = 'chon-ghe.html'), 1500);
      return;
    }
    clock.textContent = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  }, 250);

  main.querySelector('#method').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) main.querySelectorAll('#method button').forEach((x) => x.classList.toggle('on', x === b));
  });

  // ----- Kiểm tra và tạo vé -----
  const form = main.querySelector('#form');
  const setErr = (input, msg) => {
    input.closest('.f').classList.toggle('err', !!msg);
    input.closest('.f').querySelector('.m').textContent = msg;
    return !msg;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = setErr(form.name, form.name.value.trim().length < 2 ? 'Nhập họ và tên' : '');
    ok = setErr(form.sid, needStudentId && !/^\d{2}[A-Z]\d{4}$/i.test(form.sid.value.trim())
      ? 'Mã sinh viên dạng 27A1001' : '') && ok;
    ok = setErr(form.email, isEmail(form.email.value) ? '' : 'Email chưa đúng định dạng') && ok;
    const agreed = form.agree.checked;
    main.querySelector('#agree-msg').textContent = agreed ? '' : 'Bạn cần đồng ý quy định';
    if (!ok || !agreed) return;

    clearInterval(timer);
    const tickets = store.get('tickets');
    hold.seats.forEach((s) => tickets.push({
      code: 'TF-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      seat: s.code, tier: s.tier, price: s.price,
      gate: 'ABC'.includes(s.code[0]) ? 1 : 2,
      name: form.name.value.trim(), email: form.email.value.trim(),
      event: event.name, date: event.start,
    }));
    store.set('tickets', tickets);
    store.set('sold', [...store.get('sold'), ...hold.seats.map((s) => s.code)]); // ghế thành "đã bán"
    sessionStorage.removeItem('hold');
    location.href = 've-cua-toi.html';
  });
}
