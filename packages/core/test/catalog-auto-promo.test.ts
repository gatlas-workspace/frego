// Nhãn ngắn cho hãng tự giảm (V32-SoGia, V32-Landing: "Tự giảm 25%, không cần mã"; V32-GanVoucherXe chip "Tự giảm 25%").
import { describe, expect, it } from 'vitest';
import { PROVIDERS, autoPromoChip, autoPromoLabel } from '../src/catalog';
import type { Provider } from '../src/types';

const BEFORE = '2026-12-06T03:00:00Z';

describe('autoPromoChip, autoPromoLabel', () => {
  it('Green SM còn ưu đãi: đúng chữ trên bảng', () => {
    expect(autoPromoChip('gsm', BEFORE)).toBe('Tự giảm 25%');
    expect(autoPromoLabel('gsm', BEFORE)).toBe('Tự giảm 25%, không cần mã');
    expect(autoPromoLabel(PROVIDERS.gsm, BEFORE)).toBe('Tự giảm 25%, không cần mã');
  });

  it('hãng không tự giảm: null', () => {
    expect(autoPromoChip('grab', BEFORE)).toBeNull();
    expect(autoPromoLabel('be', BEFORE)).toBeNull();
  });

  it('hết hạn: null', () => {
    const after = new Date(new Date(PROVIDERS.gsm.autoPromo!.until).getTime() + 1000);
    expect(autoPromoChip('gsm', after)).toBeNull();
    expect(autoPromoLabel('gsm', after.toISOString())).toBeNull();
  });

  it('số phần trăm lấy từ percent', () => {
    const p: Provider = { ...PROVIDERS.gsm, autoPromo: { ...PROVIDERS.gsm.autoPromo!, percent: 0.1 } };
    expect(autoPromoChip(p, BEFORE)).toBe('Tự giảm 10%');
    expect(autoPromoLabel(p, BEFORE)).toBe('Tự giảm 10%, không cần mã');
  });

  it('không đổi câu note cũ', () => {
    expect(PROVIDERS.gsm.autoPromo?.note).toBe('Green SM đang tự giảm 25%, không cần mã');
  });
});
