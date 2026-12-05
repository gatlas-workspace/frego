import { ScreenHeader } from '@/components/ui';

export interface WalletHeaderProps {
  title: string;
  backLabel: string;
  onBack?: () => void;
}

/**
 * Đầu màn chi tiết của nhóm Ví (V32-ChiTietVoucher, V32-ChiTietMa, V32-DiemThuong, V32-LichSu): nay là lối tắt của
 * `ScreenHeader variant="clear"` (đệm dưới 8 như V32-ChiTietMa).
 */
export function WalletHeader({ title, backLabel, onBack }: WalletHeaderProps) {
  return <ScreenHeader variant="clear" title={title} backLabel={backLabel} onBack={onBack} style={{ paddingBottom: 8 }} />;
}
