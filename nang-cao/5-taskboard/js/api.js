// Đọc dữ liệu mẫu trong thư mục data/
// Dùng: const jobs = await getData('jobs');  → đọc data/jobs.json
export async function getData(name) {
  const res = await fetch(`data/${name}.json`);
  if (!res.ok) throw new Error('Không tải được data/' + name + '.json');
  return res.json();
}
