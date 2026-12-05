// Trình duyệt: ô <input type="number"> đang focus mà lăn chuột (con trỏ nằm trên ô) → cộng/trừ giá trị theo step.
// Người dùng cuộn trang sau khi nhập giá 100000 là giá thành 99975 mà không để ý.
// Cách xử lý: lăn chuột trên ô số đang focus thì bỏ focus ô đó — giá trị giữ nguyên, trang vẫn cuộn bình thường
// (không preventDefault). Phím ↑/↓ vẫn tăng/giảm như cũ vì đó là thao tác có chủ ý.
// Gắn một lần cho toàn app (main.jsx) → áp dụng cho mọi ô số, kể cả ô thêm sau này.
function handleWheel(event) {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.type === 'number' && document.activeElement === target) {
    target.blur();
  }
}

export function preventNumberInputWheel() {
  // passive: không chặn cuộn, trình duyệt không phải chờ handler
  document.addEventListener('wheel', handleWheel, { passive: true, capture: true });
  return () => document.removeEventListener('wheel', handleWheel, { capture: true });
}
