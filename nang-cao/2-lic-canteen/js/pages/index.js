// Thực đơn: chip nhóm món dính đầu trang, lưới món, nút + thêm vào giỏ
import { getData } from '../api.js';
import { esc, toast } from '../utils.js';
import { dishCard } from '../ui.js';
import { addItem } from '../cart.js';

const menu = await getData('menu');
const cats = ['Tất cả', ...new Set(menu.map((d) => d.category))];
let current = 'Tất cả';

const $cats = document.querySelector('#cats');
const $menu = document.querySelector('#menu');

function render() {
  $cats.innerHTML = cats.map((c) =>
    `<button type="button" data-cat="${esc(c)}" class="${c === current ? 'on' : ''}" aria-pressed="${c === current}">${esc(c)}</button>`).join('');
  const list = current === 'Tất cả' ? menu : menu.filter((d) => d.category === current);
  $menu.innerHTML = list.map(dishCard).join('');
}

$cats.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  current = b.dataset.cat;
  render();
});

// Nút + : thêm món với lựa chọn mặc định (cỡ Vừa, không topping)
$menu.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const d = menu.find((x) => x.id === Number(b.dataset.add));
  addItem({ id: d.id, name: d.name, price: d.price, size: d.sizes ? 'Vừa' : '', toppings: [], colors: d.colors });
  toast(`Đã thêm ${d.name}`);
});

render();
