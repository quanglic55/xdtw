// Chi tiết món: chọn cỡ, topping, số lượng → giá tự tính lại
import { getData } from '../api.js';
import { money, esc, param, toast } from '../utils.js';
import { grad } from '../ui.js';
import { addItem, openCart } from '../cart.js';
import { icon } from '../icons.js';

const SIZES = [
  { name: 'Nhỏ', delta: -5000 },
  { name: 'Vừa', delta: 0 },
  { name: 'Lớn', delta: 8000 },
];

const menu = await getData('menu');
const d = menu.find((x) => x.id === Number(param('id') ?? 2)) ?? menu[0];
const box = document.querySelector('#dish');
let qty = 1;
document.title = `${d.name} – LIC Canteen`;

box.innerHTML = `
  <div style="${grad(d.colors)};height:440px;border-radius:22px" role="img" aria-label="Ảnh minh họa ${esc(d.name)}"></div>
  <form id="opts">
    <p class="crumb"><a href="index.html">Thực đơn</a> / ${esc(d.category)} / <b>${esc(d.name)}</b></p>
    <h1 style="font-size:34px">${esc(d.name)}</h1>
    <p style="color:var(--mut)">${esc(d.desc)} <span class="star">${icon('star', { size: 16, fill: true })} 4,7</span></p>

    ${d.sizes ? `<h4 style="margin:18px 0 8px">Kích cỡ</h4>
      <div class="chips" role="radiogroup" aria-label="Kích cỡ">${SIZES.map((s) => `
        <label style="cursor:pointer"><input type="radio" name="size" value="${s.name}" class="sr" ${s.name === 'Vừa' ? 'checked' : ''}>
          <span>${s.name} · ${money(d.price + s.delta)}</span></label>`).join('')}</div>` : ''}

    ${d.toppings.length ? `<h4 style="margin:18px 0 8px">Thêm topping</h4>
      <div class="box" style="padding:6px 16px">${d.toppings.map((t, i) => `
        <label class="opt"><span><input type="checkbox" name="top" value="${i}" data-price="${t.price}">${esc(t.name)}</span>
          <b>+${money(t.price)}</b></label>`).join('')}</div>` : ''}

    <div class="f" style="margin-top:14px"><label for="note">Ghi chú cho bếp</label>
      <input id="note" name="note" placeholder="Ít cay, không hành…"></div>

    <div style="display:flex;gap:14px;align-items:center;margin-top:18px">
      <span class="qty"><button type="button" id="minus" aria-label="Bớt">−</button><b id="q">1</b><button type="button" id="plus" aria-label="Thêm">+</button></span>
      <button class="btn" id="add" style="flex:1;padding:14px"></button>
    </div>
  </form>`;

const form = box.querySelector('#opts');

// Đổi giao diện chip của cỡ đang chọn
function paintSizes() {
  form.querySelectorAll('[name=size]').forEach((r) => r.nextElementSibling.classList.toggle('on', r.checked));
}

// Giá = (giá theo cỡ + tổng topping đã chọn) × số lượng
function calcPrice() {
  const size = SIZES.find((s) => s.name === form.size?.value) ?? SIZES[1];
  const tops = [...form.querySelectorAll('[name=top]:checked')].reduce((s, c) => s + Number(c.dataset.price), 0);
  return (d.price + (d.sizes ? size.delta : 0) + tops) * qty;
}

function update() {
  paintSizes();
  box.querySelector('#q').textContent = qty;
  box.querySelector('#add').textContent = `Thêm vào giỏ · ${money(calcPrice())}`;
}

form.addEventListener('change', update);
box.querySelector('#minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); update(); });
box.querySelector('#plus').addEventListener('click', () => { qty++; update(); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const tops = [...form.querySelectorAll('[name=top]:checked')].map((c) => d.toppings[c.value].name);
  addItem({
    id: d.id, name: d.name, colors: d.colors, qty,
    price: calcPrice() / qty, // đơn giá 1 phần
    size: d.sizes ? form.size.value : '', toppings: tops, note: form.note.value.trim(),
  });
  toast(`Đã thêm ${qty} ${d.name}`);
  openCart();
});

update();
