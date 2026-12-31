// Chi tiết công việc: checklist, bình luận (Ctrl + Enter), đổi trạng thái, nhật ký hoạt động
import { esc, param, toast } from '../utils.js';
import { getTasks, saveTasks, getMembers, memberOf, STATUSES, LABELS, av, log, me, canEdit, statusName, isLate } from '../tasks.js';

await getMembers();
let tasks = await getTasks();
const box = document.querySelector('#task');
const id = Number(param('id') ?? tasks.find((t) => t.status === 'doing')?.id);
const task = tasks.find((t) => t.id === id);

// "2 giờ trước" bằng Intl.RelativeTimeFormat
const rtf = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });
function ago(iso) {
  const sec = (new Date(iso) - Date.now()) / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, s] of units) if (Math.abs(sec) >= s) return rtf.format(Math.round(sec / s), unit);
  return 'vừa xong';
}

const save = () => saveTasks(tasks);

function render() {
  const done = task.checklist.filter((c) => c.done).length;
  const total = task.checklist.length;
  document.title = `${task.title} – TaskBoard`;
  box.innerHTML = `
    <p class="crumb"><a href="index.html">Bảng công việc</a> / ${statusName(task.status)} / <b>TB-${task.id}</b></p>
    <div style="display:grid;grid-template-columns:1fr 300px;gap:16px;margin-top:8px">
      <div class="box">
        <span class="bd ${LABELS[task.label]}">${esc(task.label)}</span>
        <span class="bd ${task.priority === 'Cao' ? 'y' : 'n'}">Ưu tiên ${esc(task.priority.toLowerCase())}</span>
        <h1 style="font-size:24px;margin:10px 0">${esc(task.title)}</h1>
        <p style="color:var(--mut);font-size:15px">${esc(task.desc)}</p>

        <h4 style="margin:18px 0 8px">Checklist (${done}/${total})</h4>
        <div class="pb" style="margin-bottom:10px" role="progressbar" aria-valuenow="${done}" aria-valuemax="${total}" aria-label="Tiến độ checklist">
          <i style="width:${total ? (done / total) * 100 : 0}%"></i></div>
        <div id="checks">${task.checklist.map((c, i) => `
          <label class="check-row ${c.done ? 'done' : ''}"><input type="checkbox" data-check="${i}" ${c.done ? 'checked' : ''} ${canEdit() ? '' : 'disabled'}>
            <span>${esc(c.text)}</span></label>`).join('') || '<p style="color:var(--mut);font-size:14px">Chưa có mục nào.</p>'}</div>
        <form id="add-check" class="can-edit" style="display:flex;gap:8px;margin-top:8px">
          <div class="f" style="flex:1"><label class="sr" for="new-check">Thêm mục</label><input id="new-check" placeholder="Thêm mục checklist…" style="min-height:38px;padding:8px 12px"></div>
          <button class="btn o" style="padding:6px 14px">Thêm</button></form>

        <h4 style="margin:22px 0 10px">Bình luận (${task.comments.length})</h4>
        ${task.comments.map((c) => `<div class="comment">${av(c.by, 34)}<div class="box">
          <b style="font-size:13px">${esc(memberOf(c.by).name)} · ${ago(c.at)}</b><p style="font-size:14px">${esc(c.text)}</p></div></div>`).join('')}
        <form id="comment" style="display:flex;gap:10px">${av(me().id, 34)}
          <div class="f" style="flex:1"><label class="sr" for="cmt">Viết bình luận</label>
            <textarea id="cmt" placeholder="Viết bình luận… (Ctrl + Enter để gửi)" style="min-height:70px"></textarea></div></form>
      </div>

      <div class="box">
        <div class="f" style="margin-bottom:12px"><label for="st">Trạng thái</label>
          <select id="st" ${canEdit() ? '' : 'disabled'}>${STATUSES.map(([k, v]) => `<option value="${k}" ${k === task.status ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div class="sum">
          <div><span>Người làm</span><b>${task.assignees.map((a) => esc(memberOf(a).name)).join(', ')}</b></div>
          <div><span>Hạn</span><b style="${isLate(task) ? 'color:#B91C1C' : ''}">${new Date(task.due).toLocaleDateString('vi-VN')}${isLate(task) ? ' · Quá hạn' : ''}</b></div>
          <div><span>Ước lượng</span><b>${task.estimate} giờ</b></div>
          <div><span>Sprint</span><b>Sprint 12</b></div>
        </div>
        <h4 style="margin:14px 0 8px">Hoạt động</h4>
        <div class="tl" style="font-size:13px">${task.activity.slice(0, 6).map((a) =>
          `<div><b>${esc(memberOf(a.by).name)}</b><p>${esc(a.text)} · ${ago(a.at)}</p></div>`).join('') || '<p style="color:var(--mut)">Chưa có hoạt động.</p>'}</div>
        <button class="btn o can-edit" id="del" style="display:block;width:100%;margin-top:10px;color:#B91C1C">Xóa công việc</button>
      </div>
    </div>`;
}

if (!task) {
  box.innerHTML = `<div class="empty"><h2>Không tìm thấy công việc</h2><a class="btn" href="index.html" style="margin-top:12px">Về bảng công việc</a></div>`;
} else {
  render();

  box.addEventListener('change', (e) => {
    if (e.target.dataset.check !== undefined) {
      const item = task.checklist[e.target.dataset.check];
      item.done = e.target.checked;
      log(task, `${item.done ? 'hoàn thành' : 'bỏ đánh dấu'} “${item.text}”`);
    }
    if (e.target.id === 'st') {
      task.status = e.target.value;
      log(task, `chuyển sang ${statusName(task.status)}`);
    }
    save();
    render();
  });

  box.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'add-check') {
      const text = box.querySelector('#new-check').value.trim();
      if (!text) return;
      task.checklist.push({ text, done: false });
      log(task, `thêm mục “${text}”`);
      save();
      render();
      box.querySelector('#new-check').focus();
    }
  });

  // Ctrl + Enter (hoặc ⌘ + Enter) để gửi bình luận
  box.addEventListener('keydown', (e) => {
    if (e.target.id !== 'cmt' || e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const text = e.target.value.trim();
    if (!text) return;
    task.comments.push({ by: me().id, text, at: new Date().toISOString() });
    log(task, 'bình luận');
    save();
    render();
    toast('Đã gửi bình luận');
  });

  box.addEventListener('click', (e) => {
    if (e.target.id !== 'del') return;
    if (!confirm(`Xóa “${task.title}”? Thao tác này không hoàn tác được.`)) return;
    saveTasks(tasks.filter((t) => t !== task));
    location.href = 'index.html';
  });
}
