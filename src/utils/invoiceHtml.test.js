import { describe, it, expect } from 'vitest';
import { escapeHtml, buildInvoiceHtml } from './invoiceHtml';

// B90: hoá đơn in ở trang admin ghép dữ liệu khách nhập vào HTML (document.write) → phải escape,
// nếu không khách đặt ghi chú `<img onerror=...>` là chạy được script trên trang admin.
const PAYLOAD = '<img src=x onerror="alert(1)">';
const LABELS = { PENDING: 'Chờ xác nhận' };

function order(overrides = {}) {
  return {
    id: 7,
    hashId: 'abc123',
    created_at: '2026-12-01T10:00:00Z',
    status: 'PENDING',
    payment_method: 'COD',
    shipping_name: 'Khách A',
    shipping_phone: '0900000000',
    shipping_address: '1 Đường B',
    shipping_notes: 'Giao giờ hành chính',
    total_amount: 100000,
    discount_amount: 0,
    items: [{ title: 'Sách X', price: 100000, quantity: 1 }],
    ...overrides,
  };
}

describe('escapeHtml', () => {
  it('đổi 5 ký tự đặc biệt của HTML thành entity', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`))
      .toBe('&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
  });

  it('null / undefined → chuỗi rỗng; số → chuỗi', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });
});

describe('buildInvoiceHtml', () => {
  it.each([
    'shipping_name', 'shipping_phone', 'shipping_address', 'shipping_notes', 'coupon_code',
  ])('trường %s chứa HTML → bị escape, không thành thẻ thật', (field) => {
    const html = buildInvoiceHtml(order({ [field]: PAYLOAD, discount_amount: 5000 }), LABELS);
    expect(html).not.toContain(PAYLOAD);
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  });

  it('tên sách chứa HTML → bị escape', () => {
    const html = buildInvoiceHtml(order({ items: [{ title: PAYLOAD, price: 1, quantity: 1 }] }), LABELS);
    expect(html).not.toContain(PAYLOAD);
  });

  it('không có thẻ <script> inline (CSP chặn script inline, cửa sổ in sẽ hỏng)', () => {
    expect(buildInvoiceHtml(order(), LABELS)).not.toMatch(/<script/i);
  });

  it('vẫn hiển thị đủ thông tin đơn bình thường', () => {
    const html = buildInvoiceHtml(order(), LABELS);
    expect(html).toContain('#abc123');
    expect(html).toContain('Khách A');
    expect(html).toContain('Giao giờ hành chính');
    expect(html).toContain('Sách X');
    expect(html).toContain('Chờ xác nhận');
  });
});
