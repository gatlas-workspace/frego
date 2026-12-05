// Giá xe dạng "~7.000đ" (v3.2, quyết định 17 trong docs/design/v32/DECISIONS.md) và đánh vần mã voucher.
import { describe, expect, it } from 'vitest';
import { approxVnd, formatVndApprox, formatVndApproxLabel, formatVndSpoken, spellCode } from '../src';

describe('approxVnd: trung bình (thấp + cao) / 2, làm tròn tới nghìn', () => {
  it('ví dụ trên canvas: 5.000–9.000 → 7.000', () => {
    expect(approxVnd(5000, 9000)).toBe(7000);
  });

  it('nửa nghìn làm tròn lên', () => {
    expect(approxVnd(6000, 7000)).toBe(7000); // 6.500 → 7.000
    expect(approxVnd(26000, 27000)).toBe(27000); // 26.500 → 27.000
  });

  it('dưới nửa nghìn làm tròn xuống', () => {
    expect(approxVnd(6000, 6998)).toBe(6000); // 6.499
    expect(approxVnd(6000, 6999)).toBe(6000); // 6.499,5 vẫn dưới 6.500
  });

  it('một số hoặc hai đầu bằng nhau thì làm tròn chính số đó', () => {
    expect(approxVnd(27000)).toBe(27000);
    expect(approxVnd(123400, 123400)).toBe(123000);
    expect(approxVnd(123500)).toBe(124000);
  });

  it('không phụ thuộc thứ tự hai đầu', () => {
    expect(approxVnd(9000, 5000)).toBe(7000);
  });

  it('0 giữ 0', () => {
    expect(approxVnd(0, 0)).toBe(0);
  });
});

describe('formatVndApprox và nhãn đọc', () => {
  it('trả "~7.000đ" (dấu ~ ASCII, chấm nghìn, chữ đ liền số)', () => {
    expect(formatVndApprox(5000, 9000)).toBe('~7.000đ');
    expect(formatVndApprox(118000, 128000)).toBe('~123.000đ');
    expect(formatVndApprox(27000)).toBe('~27.000đ');
  });

  it('nhãn đọc "khoảng 7.000 đồng"', () => {
    expect(formatVndApproxLabel(5000, 9000)).toBe('khoảng 7.000 đồng');
    expect(formatVndApproxLabel(6000, 7000)).toBe('khoảng 7.000 đồng');
  });

  it('formatVndSpoken đọc "đ" thành "đồng"', () => {
    expect(formatVndSpoken(20000)).toBe('20.000 đồng');
    expect(formatVndSpoken(1250000)).toBe('1.250.000 đồng');
  });
});

describe('spellCode', () => {
  it('đánh vần từng ký tự, cách nhau một khoảng trắng', () => {
    expect(spellCode('MAYXHDT')).toBe('M A Y X H D T');
    expect(spellCode('FREGO20')).toBe('F R E G O 2 0');
  });

  it('bỏ khoảng trắng sẵn có trong mã', () => {
    expect(spellCode('MAY 7K2Q')).toBe('M A Y 7 K 2 Q');
  });
});
