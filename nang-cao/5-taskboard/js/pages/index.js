// Bảng Kanban: 4 cột, kéo thả thẻ giữa các cột, ô giữ chỗ nét đứt, lưu localStorage
import { esc, param } from '../utils.js';
import { getTasks, saveTasks, getMembers, STATUSES, LABELS, av, isLate, dueText, me, canEdit, log, statusName } from '../tasks.js';
import { icon } from '../icons.js';

await getMembers();
let tasks = await getTasks();
let filter = 'all';
const q = (param('q') ?? '').trim().toLowerCase();
const board = document.querySelector('#board');

if (q) document.querySelector('#search-note').innerHTML =
  `Đang tìm: <b>${esc(q)}</b> · <a href="index.html" style="color:var(--pri-t);font-weight:700">Bỏ tìm</a>`;

// Một thẻ công việc
function card(t) {
  const done = t.checklist.filter((c) => c.done).length;
  const pct = t.checklist.length ? Math.round((done / t.checklist.length) * 100) : null;
  return `
    <article class="tk" draggable="${canEdit()}" data-id="${t.id}">
      <span class="bd ${LABELS[t.label]}">${esc(t.label)}</span>
      <p><a href="chi-tiet.html?id=${t.id}">${esc(t.title)}</a></p>
      ${pct !== null ? `<div class="pb" style="margin-bottom:8px" title="Checklist ${done}/${t.checklist.length}"><i style="width:${pct}%"></i></div>` : ''}
      <div class="mt">
        <span class="due ${isLate(t) ? 'late' : ''}">${icon('calendar', { size: 14 })} ${t.status === 'done' ? 'Xong' : dueText(t)}${isLate(t) ? ' · Quá hạn' : ''}</span>
        <div class="avs">${t.assignees.map((a) => av(a)).join('')}</div>
      </div>
    </article>`;
}

function render() {
  const shown = tasks.filter((t) => (filter === 'all' || t.assignees.includes(me().id)) &&
    (!q || t.title.toLowerCase().includes(q)));
  board.innerHTML = STATUSES.map(([key, name]) => {
    const list = shown.filter((t) => t.status === key);
    return `<section class="col" data-status="${key}" aria-label="Cột ${name}">
      <h4>${name} <span>${list.length}</span></h4>${list.map(card).join('')}</section>`;
  }).join('');
}

// ----- Kéo thả -----
let dragId = null;
const placeholder = document.createElement('div');
placeholder.className = 'ph';

board.addEventListener('dragstart', (e) => {
  const el = e.target.closest('.tk');
  if (!el) return;
  dragId = Number(el.dataset.id);
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', dragId);
  placeholder.style.height = el.offsetHeight + 'px';
  requestAnimationFrame(() => el.classList.add('dragging'));
});

board.addEventListener('dragend', () => {
  board.querySelectorAll('.dragging').forEach((el) => el.classList.remove('dragging'));
  board.querySelectorAll('.over').forEach((el) => el.classList.remove('over'));
  placeholder.remove();
  dragId = null;
});

// Đang kéo qua một cột: tìm thẻ nằm ngay dưới con trỏ để đặt ô giữ chỗ phía trên thẻ đó
board.addEventListener('dragover', (e) => {
  const col = e.target.closest('.col');
  if (!col || dragId === null) return;
  e.preventDefault(); // bắt buộc, nếu không sự kiện drop sẽ không xảy ra
  board.querySelectorAll('.over').forEach((c) => c !== col && c.classList.remove('over'));
  col.classList.add('over');
  const after = [...col.querySelectorAll('.tk:not(.dragging)')]
    .find((el) => e.clientY < el.getBoundingClientRect().top + el.offsetHeight / 2);
  after ? col.insertBefore(placeholder, after) : col.append(placeholder);
});

board.addEventListener('drop', (e) => {
  const col = e.target.closest('.col');
  if (!col || dragId === null) return;
  e.preventDefault();
  const task = tasks.find((t) => t.id === dragId);
  const beforeId = Number(placeholder.nextElementSibling?.dataset.id ?? 0);
  const newStatus = col.dataset.status;

  if (task.status !== newStatus) log(task, `chuyển sang ${statusName(newStatus)}`);
  task.status = newStatus;
  // Đổi thứ tự trong mảng: bỏ thẻ ra rồi chèn trước thẻ đứng sau ô giữ chỗ
  tasks = tasks.filter((t) => t !== task);
  const idx = beforeId ? tasks.findIndex((t) => t.id === beforeId) : tasks.length;
  tasks.splice(idx === -1 ? tasks.length : idx, 0, task);
  saveTasks(tasks);
  render();
});

document.querySelector('#filter').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  filter = b.dataset.f;
  document.querySelectorAll('#filter button').forEach((x) => x.classList.toggle('on', x === b));
  render();
});

// Công việc mới tạo từ hộp thoại ở thanh trên
window.addEventListener('tasks:change', async () => { tasks = await getTasks(); render(); });

render();
