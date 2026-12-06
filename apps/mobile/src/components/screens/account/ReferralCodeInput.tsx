import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { POINTS_RULES } from '@frego/core';
import { Field, ObjectNote, T } from '@/components/ui';
import { useApi } from '@/lib/api';
import { colors } from '@/theme/tokens';

/** Chuẩn hóa mã: chữ in hoa, bỏ ký tự lạ, tối đa 10. */
export const cleanReferralCode = (t: string) => t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

/**
 * Câu "không tìm thấy mã" của lệnh kiểm/áp dụng mã kết thúc bằng "Kiểm tra lại chữ và số." — mỗi màn ghép thêm gợi ý
 * riêng của bảng (V32-ThongTin: "hoặc nhập sau ở Giới thiệu bạn bè…", V32-GioiThieu: "ví dụ LAN7QX"). Câu khác giữ nguyên.
 */
export const referralNotFoundMessage = (message: string, tail: string) =>
  message.replace(/Kiểm tra lại chữ và số\.$/, `Kiểm tra lại chữ và số, ${tail}.`);

export type ReferralCheck = { state: 'empty' | 'typing' | 'checking' } | { state: 'ok'; ownerName: string } | { state: 'bad'; message: string };

/**
 * Kiểm mã giới thiệu khi gõ (chờ 400ms, từ 6 ký tự). Chỉ kiểm, không áp dụng — áp dụng khi người dùng lưu.
 * Mã chưa hợp lệ: chỉ báo, không chặn lưu ở màn đăng ký (bỏ qua mã sai là được).
 */
export function useReferralCheck(code: string): ReferralCheck {
  const { svc } = useApi();
  const [debounced, setDebounced] = useState(code);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(code), 400);
    return () => clearTimeout(t);
  }, [code]);
  const ready = debounced.length >= 6 && debounced === code;
  const q = useQuery({
    queryKey: ['referral-check', debounced],
    queryFn: () => svc.checkReferralCode(debounced),
    enabled: ready,
    staleTime: 60_000,
    retry: false,
  });
  if (!code) return { state: 'empty' };
  if (!ready) return { state: 'typing' };
  if (q.isPending) return { state: 'checking' };
  if (q.isError) return { state: 'bad', message: 'Chưa kiểm tra được mã. Thử lại sau giây lát.' };
  return q.data.ok ? { state: 'ok', ownerName: q.data.ownerName } : { state: 'bad', message: q.data.message };
}

export interface ReferralCodeInputProps {
  value: string;
  onChange: (v: string) => void;
  check: ReferralCheck;
  /** Dòng gợi ý khi chưa gõ. */
  hint?: string;
  /** Gợi ý ghép sau câu lỗi "không tìm thấy mã" (xem `referralNotFoundMessage`). */
  notFoundTail?: string;
}

/**
 * Ô "Mã giới thiệu · nếu có" của V32-ThongTin: chữ mã in hoa giãn chữ; mã đúng thì dấu tích xanh và khối xanh có vật 3D
 * "Mã của … Bạn nhận 100 điểm…"; mã sai thì lỗi `.st-err` dưới ô.
 */
export function ReferralCodeInput({ value, onChange, check, hint, notFoundTail }: ReferralCodeInputProps) {
  const ok = check.state === 'ok';
  return (
    <View style={{ gap: 8 }}>
      <Field
        label="Mã giới thiệu"
        labelNote=" · nếu có"
        code
        value={value}
        onChangeText={(t) => onChange(cleanReferralCode(t))}
        placeholder="VD: LAN7QX"
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        maxLength={10}
        trailingIcon={ok ? 'check' : undefined}
        trailingIconColor={colors.good}
        error={check.state === 'bad' ? (notFoundTail ? referralNotFoundMessage(check.message, notFoundTail) : check.message) : undefined}
      />
      <View accessibilityLiveRegion="polite">
        {check.state === 'ok' ? (
          <ObjectNote
            tone="good"
            object="coins"
            live
            text={`Mã của ${check.ownerName.replace(/\.$/, '')}. Bạn nhận ${POINTS_RULES.referral.referee} điểm sau khi báo giá thật chuyến đầu tiên.`}
          />
        ) : check.state === 'checking' ? (
          <T variant="sub" color={colors.muted}>
            Đang kiểm tra mã…
          </T>
        ) : check.state !== 'bad' && hint ? (
          <T variant="sub" color={colors.muted}>
            {hint}
          </T>
        ) : null}
      </View>
    </View>
  );
}
