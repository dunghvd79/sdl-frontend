import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

// Mock axios instance used by AuthContext. All methods return resolved promises
// by default so the mount-time /users/profile sync does not throw.
vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: { data: null } })),
    post: vi.fn(() => Promise.resolve({ data: {} })),
  },
  refreshAccessToken: vi.fn(() => Promise.resolve('new-access-token')),
}));

import api, { refreshAccessToken } from '../services/api';
import { AuthProvider, useAuth } from './AuthContext';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

const SAMPLE_USER = { id: 1, email: 'a@b.com', full_name: 'Test User', role: 'user' };

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { data: null } });
  api.post.mockResolvedValue({ data: {} });
  refreshAccessToken.mockResolvedValue('new-access-token');
});

describe('AuthContext', () => {
  it('khởi tạo user = null khi localStorage trống', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeNull();
  });

  it('khởi tạo state từ localStorage khi có token + user', () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify(SAMPLE_USER));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toEqual(SAMPLE_USER);
  });

  it('không khôi phục user nếu thiếu token', () => {
    // Chỉ có user, không có token -> coi như chưa đăng nhập
    localStorage.setItem('user', JSON.stringify(SAMPLE_USER));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
  });

  it('login lưu token + user vào localStorage và cập nhật state', async () => {
    api.post.mockResolvedValueOnce({
      data: { token: 'new-token', user: SAMPLE_USER },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('a@b.com', 'secret');
    });

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'a@b.com',
      password: 'secret',
    });
    expect(localStorage.getItem('token')).toBe('new-token');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(SAMPLE_USER);
    expect(result.current.user).toEqual(SAMPLE_USER);
  });

  it('logout gọi /auth/logout rồi xoá token + user khỏi localStorage', async () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify(SAMPLE_USER));

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(api.post).toHaveBeenCalledWith('/auth/logout');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(result.current.user).toBeNull();
  });

  it('B54: logout xoá cả dữ liệu cá nhân (thông tin giao hàng, mã giảm giá), không chỉ token', async () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify(SAMPLE_USER));
    localStorage.setItem('last_shipping_info:1', JSON.stringify({ name: 'Test', phone: '0379247715' }));
    localStorage.setItem('last_shipping_info', JSON.stringify({ name: 'Khoá cũ' }));
    localStorage.setItem('active_coupon_code', 'CHAOMUNG');

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(localStorage.length).toBe(0);
  });

  it('B54: đăng nhập tài khoản khác xoá thông tin giao hàng người trước để lại, giữ mã giảm giá đang kích hoạt', async () => {
    // Người trước (id 5) tắt trình duyệt mà không đăng xuất
    localStorage.setItem('last_shipping_info:5', JSON.stringify({ name: 'Người trước' }));
    localStorage.setItem('last_shipping_info', JSON.stringify({ name: 'Khoá cũ' }));
    localStorage.setItem('active_coupon_code', 'CHAOMUNG');
    api.post.mockResolvedValueOnce({ data: { token: 'new-token', user: SAMPLE_USER } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login('a@b.com', 'secret');
    });

    expect(localStorage.getItem('last_shipping_info:5')).toBeNull();
    expect(localStorage.getItem('last_shipping_info')).toBeNull();
    expect(localStorage.getItem('active_coupon_code')).toBe('CHAOMUNG');
  });

  it('B57: register dùng thẳng phiên do /auth/register cấp, không gọi thêm /auth/login', async () => {
    localStorage.setItem('last_shipping_info:5', JSON.stringify({ name: 'Người trước' }));
    api.post.mockResolvedValueOnce({ data: { token: 'reg-token', user: SAMPLE_USER } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.register({ email: 'a@b.com', password: 'secret123', fullName: 'Test User' });
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      email: 'a@b.com',
      password: 'secret123',
      fullName: 'Test User',
    });
    expect(localStorage.getItem('token')).toBe('reg-token');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(SAMPLE_USER);
    expect(localStorage.getItem('last_shipping_info:5')).toBeNull();
    expect(result.current.user).toEqual(SAMPLE_USER);
  });

  it('spec 005: loginWithGoogle gửi credential tới /auth/google rồi lưu phiên như đăng nhập thường', async () => {
    localStorage.setItem('last_shipping_info:5', JSON.stringify({ name: 'Người trước' }));
    api.post.mockResolvedValueOnce({ data: { token: 'google-token', user: SAMPLE_USER } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.loginWithGoogle('google-credential');
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/auth/google', { credential: 'google-credential' });
    expect(localStorage.getItem('token')).toBe('google-token');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(SAMPLE_USER);
    expect(localStorage.getItem('last_shipping_info:5')).toBeNull();
    expect(result.current.user).toEqual(SAMPLE_USER);
  });

  it('đồng bộ hồ sơ từ máy chủ cập nhật cả fullName (Navbar đọc trường này) khi đổi tên ở thiết bị khác', async () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'a@b.com', fullName: 'Tên Cũ', role: 'CUSTOMER' }));
    api.get.mockResolvedValue({
      data: { data: { id: 1, email: 'a@b.com', full_name: 'Tên Mới', role: 'CUSTOMER', is_active: true } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.user.fullName).toBe('Tên Mới'));
    expect(result.current.user.full_name).toBe('Tên Mới');
    expect(JSON.parse(localStorage.getItem('user')).fullName).toBe('Tên Mới');
  });

  it('updateUser gộp dữ liệu mới và lưu lại localStorage', async () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify(SAMPLE_USER));

    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.updateUser({ full_name: 'Đổi Tên' });
    });

    await waitFor(() => {
      expect(result.current.user.full_name).toBe('Đổi Tên');
    });
    expect(JSON.parse(localStorage.getItem('user')).full_name).toBe('Đổi Tên');
  });

  // B101: access token mang role lúc ký → đổi role phải lấy token mới TRƯỚC khi giao diện hiện quyền mới (tránh 403)
  it('role trên máy chủ khác role đang lưu → gia hạn access token rồi mới cập nhật giao diện', async () => {
    localStorage.setItem('token', 'tok-cu');
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'a@b.com', fullName: 'A', full_name: 'A', role: 'CUSTOMER' }));
    api.get.mockResolvedValue({
      data: { data: { id: 1, email: 'a@b.com', full_name: 'A', role: 'ADMIN', is_active: true } },
    });
    let roleWhenRefreshed = null;
    let resultRef;
    refreshAccessToken.mockImplementation(async () => {
      roleWhenRefreshed = resultRef.current.user.role;
      return 'tok-moi';
    });

    const { result } = renderHook(() => useAuth(), { wrapper });
    resultRef = result;

    await waitFor(() => expect(result.current.user.role).toBe('ADMIN'));
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(roleWhenRefreshed).toBe('CUSTOMER'); // giao diện chưa đổi quyền khi đang lấy token
  });

  it('role không đổi (chỉ đổi tên) → không gia hạn token', async () => {
    localStorage.setItem('token', 'tok-123');
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'a@b.com', fullName: 'Cũ', full_name: 'Cũ', role: 'CUSTOMER' }));
    api.get.mockResolvedValue({
      data: { data: { id: 1, email: 'a@b.com', full_name: 'Mới', role: 'CUSTOMER', is_active: true } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.user.full_name).toBe('Mới'));
    expect(refreshAccessToken).not.toHaveBeenCalled();
  });

  it('đổi role nhưng gia hạn bị từ chối 401 → đăng xuất, không hiện quyền mới', async () => {
    localStorage.setItem('token', 'tok-cu');
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'a@b.com', role: 'CUSTOMER' }));
    api.get.mockResolvedValue({
      data: { data: { id: 1, email: 'a@b.com', full_name: 'A', role: 'ADMIN', is_active: true } },
    });
    refreshAccessToken.mockRejectedValue({ response: { status: 401 } });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.user).toBeNull());
    expect(localStorage.getItem('token')).toBeNull();
  });
});
