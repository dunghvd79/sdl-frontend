import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { preventNumberInputWheel } from './numberInputWheel';

// Ô <input type="number"> đang focus mà lăn chuột → trình duyệt cộng/trừ giá trị theo step
// (vd nhập giá 100000, cuộn trang 25 nấc → 99975). Lăn chuột phải bỏ focus ô số thay vì đổi giá trị.
let uninstall;
beforeAll(() => {
  uninstall = preventNumberInputWheel();
});
afterAll(() => uninstall());
afterEach(() => {
  document.body.innerHTML = '';
});

function wheelOn(el) {
  el.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }));
}

describe('preventNumberInputWheel', () => {
  it('ô số đang focus bị lăn chuột → bỏ focus (trình duyệt không đổi giá trị), trang vẫn cuộn', () => {
    document.body.innerHTML = '<input type="number" value="100000" />';
    const input = document.querySelector('input');
    input.focus();

    const event = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
    input.dispatchEvent(event);

    expect(document.activeElement).not.toBe(input);
    expect(input.value).toBe('100000');
    expect(event.defaultPrevented).toBe(false); // không chặn cuộn trang
  });

  it('lăn chuột trên ô số KHÔNG focus → không làm gì', () => {
    document.body.innerHTML = '<input type="number" /><input type="text" id="t" />';
    const text = document.getElementById('t');
    text.focus();

    wheelOn(document.querySelector('input[type="number"]'));

    expect(document.activeElement).toBe(text);
  });

  it('ô chữ đang focus bị lăn chuột → giữ focus', () => {
    document.body.innerHTML = '<input type="text" />';
    const input = document.querySelector('input');
    input.focus();

    wheelOn(input);

    expect(document.activeElement).toBe(input);
  });

  it('gỡ được (trả hàm dọn dẹp)', () => {
    uninstall();
    document.body.innerHTML = '<input type="number" />';
    const input = document.querySelector('input');
    input.focus();

    wheelOn(input);

    expect(document.activeElement).toBe(input);
    uninstall = preventNumberInputWheel();
  });
});
