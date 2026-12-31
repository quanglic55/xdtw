// Cài đặt: chế độ tối, thu gọn thanh bên, màu chủ đạo, thông báo – lưu localStorage
import { store } from '../store.js';
import { toast } from '../utils.js';

const COLORS = ['#4338CA', '#0E7490', '#DB2777', '#16A34A'];
const DEFAULT_NOTI = { warning: true, grades: true, system: false };
const root = document.documentElement;
const $ = (s) => document.querySelector(s);

const theme = () => store.get('theme', {});

// Áp dụng cài đặt giao diện ngay lập tức
function apply(t) {
  root.classList.toggle('dark', !!t.dark);
  root.classList.toggle('compact', !!t.compact);
  const pri = t.pri ?? COLORS[0];
  root.style.setProperty('--pri', pri);
  root.style.setProperty('--pri-t', t.dark ? '#A5B4FC' : pri);
}

function update(changes, msg = 'Đã lưu cài đặt') {
  const t = { ...theme(), ...changes };
  store.set('theme', t);
  apply(t);
  render();
  toast(msg);
}

function render() {
  const t = theme();
  $('#dark').checked = !!t.dark;
  $('#compact').checked = !!t.compact;
  $('#colors').innerHTML = COLORS.map((c) => `<button type="button" class="swatch" data-color="${c}" style="background:${c}"
    aria-label="Màu ${c}" aria-pressed="${(t.pri ?? COLORS[0]) === c}"></button>`).join('');
  const noti = store.get('notify', DEFAULT_NOTI);
  document.querySelectorAll('[data-noti]').forEach((sw) => (sw.checked = !!noti[sw.dataset.noti]));
}

$('#dark').addEventListener('change', (e) => update({ dark: e.target.checked }));
$('#compact').addEventListener('change', (e) => update({ compact: e.target.checked }));
$('#colors').addEventListener('click', (e) => {
  const c = e.target.closest('[data-color]')?.dataset.color;
  if (c) update({ pri: c });
});
document.querySelectorAll('[data-noti]').forEach((sw) => sw.addEventListener('change', () => {
  store.set('notify', { ...store.get('notify', DEFAULT_NOTI), [sw.dataset.noti]: sw.checked });
  toast('Đã lưu cài đặt thông báo');
}));
$('#reset').addEventListener('click', () => {
  store.remove('theme');
  store.remove('notify');
  apply({});
  render();
  toast('Đã khôi phục mặc định');
});

render();
