import api from './api';

// Thông báo của tôi — dùng chung cho Navbar (chuông) và trang Thông báo: cùng queryKey nên chỉ một request mỗi chu kỳ.
// Hỏi lại mỗi 60 giây (trước là 15 giây: ~240 request/giờ cho mỗi tab đang mở, nguồn log lớn nhất trên production).
// Tab ở chế độ nền thì dừng hỏi; quay lại tab thì TanStack Query tự tải lại (refetchOnWindowFocus mặc định bật).
export const NOTIFICATIONS_POLL_MS = 60_000;

export function myNotificationsQuery(user) {
  return {
    queryKey: ['myNotifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data.data),
    enabled: !!user,
    refetchInterval: NOTIFICATIONS_POLL_MS,
    refetchIntervalInBackground: false,
  };
}
