import { View } from 'react-native';
import { INTERESTS, VEHICLE_PREFS, type VehicleClass } from '@frego/core';
import { FilterChip, Icon, Object3D, Selectable, T } from '@/components/ui';
import { colors, space } from '@/theme/tokens';

/** Nhãn nhóm `.t-label` màu `muted`, phần ghi chú sau đậm 500 (" · chọn nhiều", " · nếu có"). */
export function GroupLabel({ text, note, nativeID }: { text: string; note?: string; nativeID?: string }) {
  return (
    <T variant="label" color={colors.muted} accessibilityRole="header" nativeID={nativeID} style={{ paddingHorizontal: 4 }}>
      {text}
      {note ? (
        <T variant="label" weight={500} color={colors.muted}>
          {` · ${note}`}
        </T>
      ) : null}
    </T>
  );
}

const toggleIn = <K extends string>(list: readonly K[], key: K): K[] =>
  list.includes(key) ? list.filter((k) => k !== key) : [...list, key];

/** Sở thích, chọn nhiều (V32-ThongTin, V32-SuaThongTin): chip `.fchip`, bật thì nền `ink` kèm dấu tích. */
export function InterestChips({
  value,
  onChange,
  disabled,
}: {
  value: readonly string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  return (
    <View role="group" aria-label="Sở thích, chọn nhiều" style={{ gap: space[3] }}>
      <GroupLabel text="Sở thích" note="chọn nhiều" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {INTERESTS.map((it) => (
          <FilterChip
            key={it.key}
            label={it.label}
            role="checkbox"
            checkWhenSelected
            selected={value.includes(it.key)}
            disabled={disabled}
            onPress={() => onChange(toggleIn(value, it.key))}
          />
        ))}
      </View>
    </View>
  );
}

/** "Bạn hay đi loại xe nào?" (V32-ThongTin, V32-SuaThongTin): 3 ô chọn nhiều, xe 3D 44, dấu tích tím góc trên phải khi chọn. */
export function VehiclePrefTiles({
  value,
  onChange,
  disabled,
}: {
  value: readonly VehicleClass[];
  onChange: (next: VehicleClass[]) => void;
  disabled?: boolean;
}) {
  return (
    <View role="group" aria-label="Bạn hay đi loại xe nào?" style={{ gap: space[3] }}>
      <GroupLabel text="Bạn hay đi loại xe nào?" />
      <View style={{ flexDirection: 'row', gap: space[2] }}>
        {VEHICLE_PREFS.map((v) => {
          const on = value.includes(v.key);
          return (
            <Selectable
              key={v.key}
              role="checkbox"
              selected={on}
              disabled={disabled}
              accessibilityLabel={v.label}
              onPress={() => onChange(toggleIn(value, v.key))}
              style={{ flex: 1, minWidth: 0, minHeight: 84, paddingVertical: space[2], paddingHorizontal: 4, flexDirection: 'column', gap: 2 }}
            >
              <Object3D name={v.key} size={44} />
              <T variant="label" numberOfLines={1}>
                {v.label}
              </T>
              {on ? (
                <View
                  aria-hidden
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: colors.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="check" size={14} color={colors.white} strokeWidth={2.6} />
                </View>
              ) : null}
            </Selectable>
          );
        })}
      </View>
    </View>
  );
}
