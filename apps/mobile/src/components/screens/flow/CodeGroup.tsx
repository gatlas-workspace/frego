import { memo } from 'react';
import { View } from 'react-native';
import { PROVIDERS, SERVICES, type AttachItemView, type ServiceKey } from '@frego/core';
import { Button, T, VehicleBox } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme/tokens';

const TAG_TEXT: Record<AttachItemView['tag'], string> = { sponsor: 'Quán tài trợ', frego: 'Frego', public: 'Công khai' };

/** Một mã trong nhóm: cột số tiền + nguồn, tên + điều kiện, nút "Chọn" bật/tắt. */
const CodeRow = memo(function CodeRow({ it, first, onToggle }: { it: AttachItemView; first: boolean; onToggle: (it: AttachItemView) => void }) {
  return (
    <View style={{ minHeight: 72, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: first ? 0 : 1, borderTopColor: colors.line }}>
      <View style={{ width: 76, gap: 2 }}>
        <T weight={800} size={16} lineHeight={20} color={colors.dealInk} numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
          {it.amountText}
        </T>
        <T weight={600} size={11} lineHeight={14} color={it.tag === 'frego' ? colors.primary : colors.dealInk} numberOfLines={1}>
          {TAG_TEXT[it.tag]}
        </T>
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <T weight={800} size={14} lineHeight={19} numberOfLines={1}>
          {it.name}
        </T>
        <T size={12} lineHeight={17} color={colors.muted} numberOfLines={2}>
          {[it.conditionLine, it.metaText].filter(Boolean).join(' · ')}
        </T>
      </View>
      <View style={{ minWidth: 104 }}>
        {/* Quyết định 29: nút ghi "Chọn" cho cả hai trạng thái, phân biệt bằng kiểu nút (như `Ticket`). */}
        <Button
          label="Chọn"
          variant={it.attached ? 'secondary' : 'outline'}
          size="xs"
          icon={it.attached ? 'check' : undefined}
          pressed={it.attached}
          onPress={() => {
            haptics.selection();
            onToggle(it);
          }}
          accessibilityLabel={`Chọn ${it.name}`}
        />
      </View>
    </View>
  );
});

/** Nhóm mã theo hãng + loại xe (Gắn voucher v3): đầu nhóm ô xe nhỏ, "1 mã mỗi chuyến". */
export const CodeGroup = memo(function CodeGroup({ service, items, onToggle }: { service: ServiceKey; items: AttachItemView[]; onToggle: (it: AttachItemView) => void }) {
  const svc = SERVICES[service];
  return (
    <View style={{ gap: 8 }}>
      <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 52, height: 43, marginLeft: -4 }}>
          <View style={{ transform: [{ scale: 0.69 }], transformOrigin: 'left top' }}>
            <VehicleBox brand={svc.providerId} kind={svc.vehicleClass} logoOffset={0} style={{ marginLeft: 6, marginTop: 6 }} />
          </View>
        </View>
        <T weight={800} size={14} lineHeight={19} style={{ flex: 1 }}>
          {PROVIDERS[svc.providerId].name}
        </T>
        <T weight={600} size={12} lineHeight={16} color={colors.muted}>
          1 mã mỗi chuyến
        </T>
      </View>
      <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden' }}>
        {items.map((it, i) => (
          <CodeRow key={`${it.refId}:${it.service}`} it={it} first={i === 0} onToggle={onToggle} />
        ))}
      </View>
    </View>
  );
});
