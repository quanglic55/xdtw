// Hàm vẽ dùng chung của LIC Admin
import { esc } from './utils.js';

const COLORS = ['#4338CA', '#DB2777', '#0EA5E9', '#F59E0B', '#10B981', '#7C3AED', '#EF4444', '#14B8A6'];

// Avatar chữ viết tắt: "Trần Thị Bình" → "TB"; màu cố định theo mã sinh viên
export function avatar(name, id = '', size = 34) {
  const words = name.trim().split(/\s+/);
  const short = (words[0][0] + words[words.length - 1][0]).toUpperCase();
  const color = COLORS[[...id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % COLORS.length];
  return `<span class="av" style="background:${color};width:${size}px;height:${size}px;font-size:${Math.round(size / 3)}px">${esc(short)}</span>`;
}

export const STATUS_BADGE = { 'Đang học': 'g', 'Cảnh báo': 'y', 'Bảo lưu': 'n', 'Thôi học': 'r' };
export const badge = (status) => `<span class="bd ${STATUS_BADGE[status] ?? 'n'}">${esc(status)}</span>`;

// GPA hệ 4 hiển thị kiểu Việt Nam: 3.42 → "3,42"
export const gpaText = (g) => (g == null ? '—' : g.toFixed(2).replace('.', ','));

// Điểm hệ 10 → xếp loại chữ
export function grade(score) {
  if (score >= 8.5) return 'A';
  if (score >= 8) return 'B+';
  if (score >= 7) return 'B';
  if (score >= 6.5) return 'C+';
  if (score >= 5.5) return 'C';
  if (score >= 5) return 'D+';
  if (score >= 4) return 'D';
  return 'F';
}
