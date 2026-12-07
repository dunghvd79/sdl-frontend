import { useEffect, useRef, useState } from 'react';

// Header "ẩn khi đang cuộn, hiện lại khi dừng" (biến thể của auto-hide / headroom header).
// - Đang cuộn (cách đầu trang hơn `revealTop` px) → ẩn.
// - Không có sự kiện cuộn trong `idleMs` ms → hiện lại.
// - Gần đầu trang, hoặc `disabled` (vd đang mở menu thả xuống của header) → luôn hiện.
export function useHideWhileScrolling({ idleMs = 250, revealTop = 120, disabled = false } = {}) {
  const [scrolling, setScrolling] = useState(false);
  const disabledRef = useRef(disabled);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    let timer;
    const onScroll = () => {
      clearTimeout(timer);
      if (disabledRef.current || window.scrollY <= revealTop) {
        setScrolling(false);
        return;
      }
      setScrolling(true); // cùng giá trị thì React bỏ qua, không render lại
      timer = setTimeout(() => setScrolling(false), idleMs);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [idleMs, revealTop]);

  return scrolling && !disabled;
}
