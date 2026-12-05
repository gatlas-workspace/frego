import 'leaflet/dist/leaflet.css';
import '../map/map.css';
import './explore.css';
import type L from 'leaflet';
import { useEffect, useImperativeHandle, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Circle, MapContainer, Polygon, useMapEvents } from 'react-leaflet';
import type { Bounds, ExplorePin, LatLng } from '@frego/core';
import { BaseLayer, MapCleanup } from '../map/BaseLayer.web';
import { colors } from '@/theme/tokens';
import { RingLabel } from './RingLabel';
import { fogCells, ringTop, type ExploreMapProps } from './mapTypes';
import { MeDot, PIN_ANCHOR, PinContent, pinKind, SelectedPlacePin, SelectedShopPin } from './pins';

const ll = (p: LatLng): [number, number] => [p.lat, p.lng];
/** Bản web: số ô lục giác tối đa (vẽ gộp thành 2 lớp SVG). */
const WEB_MAX_CELLS = 900;

function toBounds(m: L.Map): Bounds {
  const b = m.getBounds();
  return { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() };
}

/** Theo dõi kéo/phóng: cập nhật khung nhìn và vẽ lại lớp ghim. */
function Events({ onMove, onPress }: { onMove: () => void; onPress?: () => void }) {
  useMapEvents({ move: onMove, zoom: onMove, moveend: onMove, resize: onMove, click: () => onPress?.() });
  return null;
}

/**
 * Bản web của bản đồ Khám phá: Leaflet + nền Positron (BaseLayer dùng chung với bản đồ chuyến).
 * Ghim là nút thật của React Native Web đặt trên bản đồ (đọc được, Tab được), toạ độ đổi ra điểm ảnh mỗi lần kéo.
 */
export function ExploreMap({
  ref,
  initialCenter,
  me,
  ringRadiusM,
  pins,
  selected,
  onSelect,
  onMapPress,
  onBoundsChange,
  fog,
  fogHidden,
  hidePins,
  interactive = true,
  initialZoom = 15,
}: ExploreMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [tick, setTick] = useState(0);
  const [bounds, setBounds] = useState<Bounds | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      focus: (p, bottomInset = 0) => {
        if (!map) return;
        const size = map.getSize();
        const pt = map.latLngToContainerPoint(ll(p));
        map.panBy([pt.x - size.x / 2, pt.y - (size.y - bottomInset) / 2], { animate: true, duration: 0.3 });
      },
      zoomIn: () => map?.zoomIn(2),
    }),
    [map],
  );

  const onMove = () => {
    if (!map) return;
    setTick((t) => t + 1);
  };
  // Khung nhìn chỉ báo khi dừng kéo (đỡ gọi tải ghim liên tục).
  useEffect(() => {
    if (!map) return;
    const report = () => {
      const b = toBounds(map);
      setBounds(b);
      onBoundsChange?.(b);
    };
    report();
    map.on('moveend', report);
    return () => {
      map.off('moveend', report);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  const cells = useMemo(() => (fog && bounds ? fogCells(bounds, fog, WEB_MAX_CELLS) : null), [fog, bounds]);

  const at = (p: LatLng) => (map ? map.latLngToContainerPoint(ll(p)) : null);
  void tick;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.mapBg }]}>
      <MapContainer
        ref={setMap}
        center={ll(initialCenter)}
        zoom={initialZoom}
        zoomSnap={0.25}
        zoomControl={false}
        attributionControl={false}
        dragging={interactive}
        touchZoom={interactive}
        scrollWheelZoom={interactive}
        doubleClickZoom={interactive}
        boxZoom={interactive}
        keyboard={interactive}
        style={{ width: '100%', height: '100%', background: colors.mapBg, '--frego-focus': colors.primary } as CSSProperties}
      >
        <BaseLayer />
        <MapCleanup />
        <Events onMove={onMove} onPress={onMapPress} />
        {cells ? (
          <>
            <Polygon
              positions={cells.full.map((c) => c.map(ll))}
              pathOptions={{
                fillColor: colors.primary,
                fillOpacity: fogHidden ? 0 : 0.1,
                color: colors.white,
                opacity: fogHidden ? 0 : 0.7,
                weight: 1,
                className: 'frego-fog',
              }}
              interactive={false}
            />
            <Polygon
              positions={cells.edge.map((c) => c.map(ll))}
              pathOptions={{
                fillColor: colors.primary,
                fillOpacity: fogHidden ? 0 : 0.05,
                color: colors.white,
                opacity: fogHidden ? 0 : 0.7,
                weight: 1,
                className: 'frego-fog',
              }}
              interactive={false}
            />
          </>
        ) : null}
        {me && ringRadiusM > 0 ? (
          <Circle
            center={ll(me)}
            radius={ringRadiusM}
            pathOptions={{ color: colors.primary, opacity: 0.6, weight: 1.5, dashArray: '6 6', fillColor: colors.primary, fillOpacity: 0.05 }}
            interactive={false}
          />
        ) : null}
      </MapContainer>
      {/* Lớp phủ ghim: không chặn kéo bản đồ ở chỗ trống (box-none). */}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 500, overflow: 'hidden' }]}>
        {me && ringRadiusM > 0 && at(ringTop(me, ringRadiusM)) ? <Placed p={at(ringTop(me, ringRadiusM))!} anchor={{ x: 0.5, y: 0.5 }} decorative><RingLabel /></Placed> : null}
        {hidePins
          ? null
          : pins
              .filter((p) => p.ref !== selected?.ref)
              .sort((a, b) => zOf(a) - zOf(b))
              .map((p) => {
                const pt = at(p);
                if (!pt) return null;
                return (
                  <Placed key={p.ref} p={pt} anchor={PIN_ANCHOR[pinKind(p)]}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={p.a11yLabel}
                      onPress={() => onSelect(p.ref)}
                      style={{ minWidth: 44, minHeight: 44, justifyContent: 'flex-end' }}
                    >
                      <PinContent pin={p} />
                    </Pressable>
                  </Placed>
                );
              })}
        {me && at(me) ? (
          <Placed p={at(me)!} anchor={PIN_ANCHOR.me} decorative={false} label="Vị trí của bạn">
            <MeDot />
          </Placed>
        ) : null}
        {selected && at(selected) ? (
          <Placed p={at(selected)!} anchor={PIN_ANCHOR[selected.kind]} decorative>
            {selected.kind === 'shop' ? (
              <SelectedShopPin obj3d={selected.obj3d} liked={selected.liked} dim={selected.dim} />
            ) : (
              <SelectedPlacePin obj3d={selected.obj3d} name={selected.name} sub={selected.sub} liked={selected.liked} />
            )}
          </Placed>
        ) : null}
      </View>
    </View>
  );
}

const zOf = (p: ExplorePin) => (pinKind(p) === 'deal' ? 3 : pinKind(p) === 'fav' ? 2 : 1);

/** Đặt một khối tại điểm ảnh `p`, neo theo tỉ lệ `anchor` của chính khối. */
function Placed({
  p,
  anchor,
  decorative,
  label,
  children,
}: {
  p: { x: number; y: number };
  anchor: { x: number; y: number };
  decorative?: boolean;
  label?: string;
  children: ReactNode;
}) {
  const a11y = decorative
    ? ({ 'aria-hidden': true } as const)
    : label
      ? ({ accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const)
      : null;
  return (
    <View
      {...a11y}
      pointerEvents={decorative || label ? 'none' : 'box-none'}
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y,
        transform: [{ translateX: `${-anchor.x * 100}%` as `${number}%` }, { translateY: `${-anchor.y * 100}%` as `${number}%` }],
      }}
    >
      {children}
    </View>
  );
}
