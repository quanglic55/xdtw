// Ghế: dữ liệu gốc trong data/seats.json (mảng 2 chiều) + ghế bạn đã mua (localStorage 'sold')
import { getData } from './api.js';
import { store } from './store.js';

export async function loadSeats() {
  const [seats, event] = await Promise.all([getData('seats'), getData('event')]);
  const mine = store.get('sold'); // ví dụ ["D7", "D8"]
  // Đánh dấu thêm ghế đã mua trên trình duyệt này
  const map = seats.map.map((row, r) => row.map((v, c) => (v || mine.includes(seats.rows[r] + (c + 1)) ? 1 : 0)));
  return { rows: seats.rows, map, event };
}

// Hạng vé của một hàng ghế
export const tierOf = (event, rowLetter) => event.tiers.find((t) => t.rows.includes(rowLetter));

export const seatsLeft = ({ map }) => map.flat().filter((v) => v === 0).length;
