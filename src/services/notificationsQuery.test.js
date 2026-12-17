import { describe, test, expect, vi } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn() } }));

import api from './api';
import { myNotificationsQuery, NOTIFICATIONS_POLL_MS } from './notificationsQuery';

describe('myNotificationsQuery', () => {
  test('hỏi lại mỗi 60 giây, dừng khi tab ở chế độ nền', () => {
    const options = myNotificationsQuery({ id: 1 });
    expect(NOTIFICATIONS_POLL_MS).toBe(60_000);
    expect(options.refetchInterval).toBe(60_000);
    expect(options.refetchIntervalInBackground).toBe(false);
  });

  test('Navbar và trang Thông báo dùng chung một khoá cache', () => {
    expect(myNotificationsQuery({ id: 1 }).queryKey).toEqual(['myNotifications']);
  });

  test('chưa đăng nhập thì không gọi', () => {
    expect(myNotificationsQuery(null).enabled).toBe(false);
    expect(myNotificationsQuery({ id: 1 }).enabled).toBe(true);
  });

  test('gọi GET /notifications và trả mảng data', async () => {
    api.get.mockResolvedValueOnce({ data: { data: [{ id: 7 }] } });
    await expect(myNotificationsQuery({ id: 1 }).queryFn()).resolves.toEqual([{ id: 7 }]);
    expect(api.get).toHaveBeenCalledWith('/notifications');
  });
});
