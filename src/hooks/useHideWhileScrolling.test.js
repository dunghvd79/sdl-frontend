import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHideWhileScrolling } from './useHideWhileScrolling';

function scrollTo(y) {
  window.scrollY = y;
  window.dispatchEvent(new Event('scroll'));
}

beforeEach(() => {
  vi.useFakeTimers();
  window.scrollY = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useHideWhileScrolling', () => {
  test('ban đầu hiện', () => {
    const { result } = renderHook(() => useHideWhileScrolling());
    expect(result.current).toBe(false);
  });

  test('đang cuộn thì ẩn, dừng cuộn đủ lâu thì hiện lại', () => {
    const { result } = renderHook(() => useHideWhileScrolling({ idleMs: 250 }));

    act(() => scrollTo(500));
    expect(result.current).toBe(true);

    act(() => { vi.advanceTimersByTime(200); scrollTo(600); }); // vẫn đang cuộn → đếm lại từ đầu
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe(true);

    act(() => vi.advanceTimersByTime(60));
    expect(result.current).toBe(false);
  });

  test('ở gần đầu trang thì luôn hiện', () => {
    const { result } = renderHook(() => useHideWhileScrolling({ revealTop: 120 }));
    act(() => scrollTo(80));
    expect(result.current).toBe(false);
  });

  test('cuộn ngược về đầu trang thì hiện ngay, không chờ dừng', () => {
    const { result } = renderHook(() => useHideWhileScrolling({ revealTop: 120 }));
    act(() => scrollTo(500));
    expect(result.current).toBe(true);
    act(() => scrollTo(50));
    expect(result.current).toBe(false);
  });

  test('disabled (vd đang mở menu thả xuống) thì không ẩn', () => {
    const { result, rerender } = renderHook(({ disabled }) => useHideWhileScrolling({ disabled }), {
      initialProps: { disabled: true },
    });
    act(() => scrollTo(500));
    expect(result.current).toBe(false);

    rerender({ disabled: false });
    act(() => scrollTo(700));
    expect(result.current).toBe(true);
    rerender({ disabled: true }); // mở menu khi đang ẩn → hiện lại ngay
    expect(result.current).toBe(false);
  });

  test('gỡ listener khi unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useHideWhileScrolling());
    unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
});
