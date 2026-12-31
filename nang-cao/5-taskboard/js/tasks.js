// Dữ liệu công việc dùng chung mọi trang, lưu trong localStorage 'tasks'.
// Lần đầu mở web thì lấy từ data/tasks.json.
import { getData } from './api.js';
import { store } from './store.js';
import { esc } from './utils.js';

export const STATUSES = [['todo', 'Cần làm'], ['doing', 'Đang làm'], ['review', 'Kiểm thử'], ['done', 'Hoàn thành']];
export const statusName = (key) => Object.fromEntries(STATUSES)[key];
export const LABELS = { 'Front-end': 'b', 'Back-end': 'p', 'Thiết kế': 'y', 'Lỗi': 'r', 'Tài liệu': 'n' };
export const LABEL_COLORS = { 'Front-end': ['#DBEAFE', '#1D4ED8'], 'Back-end': ['#EDE9FE', '#5B21B6'], 'Thiết kế': ['#FEF3C7', '#92400E'], 'Lỗi': ['#FEE2E2', '#B91C1C'], 'Tài liệu': ['#F1F5F9', '#475569'] };

export async function getTasks() {
  if (localStorage.getItem('tasks') === null) store.set('tasks', await getData('tasks'));
  return store.get('tasks');
}

export function saveTasks(tasks) {
  store.set('tasks', tasks);
  window.dispatchEvent(new Event('tasks:change'));
}

// Ghi nhật ký hoạt động cho một công việc
export function log(task, text) {
  task.activity.unshift({ by: me().id, text, at: new Date().toISOString() });
}

export async function addTask(data) {
  const tasks = await getTasks();
  const task = { id: Math.max(0, ...tasks.map((t) => t.id)) + 1, priority: 'Trung bình', estimate: 2, desc: '',
    checklist: [], comments: [], activity: [], ...data };
  log(task, 'tạo công việc');
  tasks.unshift(task);
  saveTasks(tasks);
  return task;
}

// ----- Thành viên và người dùng hiện tại -----
let members = [];
export async function getMembers() {
  if (!members.length) members = await getData('members');
  return members;
}
export const memberOf = (id) => members.find((m) => m.id === id) ?? { id, name: id, color: '#64748B' };
export const me = () => store.get('me', { id: 'MQ', role: 'Quản trị' });
export const canEdit = () => me().role !== 'Khách';

// Thêm class role-guest cho <body> để CSS ẩn các nút .can-edit
export const applyRole = () => document.body.classList.toggle('role-guest', !canEdit());

export const av = (id, size = 26) => {
  const m = memberOf(id);
  return `<span class="av" title="${esc(m.name)}" style="background:${m.color};width:${size}px;height:${size}px;font-size:${Math.round(size / 2.6)}px">${esc(m.id)}</span>`;
};

// Đã quá hạn: hạn trước hôm nay và chưa xong
export const isLate = (t) => t.status !== 'done' && new Date(t.due + 'T23:59:59') < new Date();
export const dueText = (t) => new Date(t.due).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
