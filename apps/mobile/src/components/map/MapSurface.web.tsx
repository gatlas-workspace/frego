import 'leaflet/dist/leaflet.css';
import './map.css';
import L from 'leaflet';
import { useEffect, useImperativeHandle, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Circle, MapContainer, Polyline, useMap, useMapEvents } from 'react-leaflet';
import { formatMeters, type LatLng } from '@frego/core';
import { focusRingStyle, useFocusRing } from '@/components/ui';
import { BaseLayer, MapCleanup } from './BaseLayer.web';
import { PointMarker, pointAnchorY, RingTag, SponsorTicketPin, TICKET, ticketAnchorY } from './markers';
import { TravelerMarker } from './TravelerMarker';
import { fitPoints, ringTop, ZONE_ALPHA, type MapSurfaceProps } from './types';
import { routeRunKey, travelShape, useTravel } from './useTravel';
import { useLeafletIdleKey } from './useLeafletIdleKey';
import { colors } from '@/theme/tokens';

/** Lề canh khung: hai bên đủ cho nửa nhãn điểm đi/đến (nhãn nằm giữa trên chấm). */
const EDGE = 32;
const SIDE = 64;
/** Phía trên chừa thêm cho ghim cuống vé (mũi ghim ở đúng quán, thân ghim cao 53 phía trên). */
const PIN_TOP = 56;
const MAX_FIT_ZOOM = 16;

const ll = (p: LatLng): [number, number] => [p.lat, p.lng];

function fitAll(map: L.Map, points: LatLng[], bottomInset: number) {
  map.invalidateSize();
  map.fitBounds(L.latLngBounds(points.map(ll)), {
    paddingTopLeft: [SIDE, EDGE + PIN_TOP],
    paddingBottomRight: [SIDE, EDGE + bottomInset],
    maxZoom: MAX_FIT_ZOOM,
    animate: true,
  });
}

/** Lớp trong MapContainer: canh khung, báo kéo/phóng để vẽ lại lớp ghim, nối nút điều khiển bên ngoài. */
function Controller({
  handleRef,
  points,
  bottomInset,
  fitKey,
  onMove,
  onSelect,
}: {
  handleRef: MapSurfaceProps['ref'];
  points: LatLng[];
  bottomInset: number;
  fitKey: string;
  onMove: () => void;
  onSelect: (id: string | null) => void;
}) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join('|');
  useMapEvents({ move: onMove, zoom: onMove, moveend: onMove, resize: onMove, click: () => onSelect(null) });
  useImperativeHandle(
    handleRef,
    () => ({ zoomIn: () => map.zoomIn(1), zoomOut: () => map.zoomOut(1), recenter: () => fitAll(map, points, bottomInset) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map, key, bottomInset],
  );
  useEffect(() => {
    const t = setTimeout(() => fitAll(map, points, bottomInset), 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, bottomInset, fitKey]);
  return null;
}

/**
 * Bản web của bản đồ thật: Leaflet + nền Positron (BaseLayer). Vòng, vùng, đường vẽ bằng Leaflet; ghim, nhãn là khối
 * React Native Web đặt trên bản đồ (cùng hình với bản app, `markers.tsx`), toạ độ đổi ra điểm ảnh mỗi lần kéo.
 * Ghim quán là nút thật (Tab được, có nhãn đọc). Theo bảng V32-BanDoChuyen: không gom cụm.
 */
export function MapSurface({
  ref,
  origin,
  dest,
  route,
  sponsors,
  nearbyRadiusM,
  selectedId,
  onSelect,
  bottomInset,
  fitKey,
  interactive = true,
  attributionBottom,
  traveler,
}: MapSurfaceProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [, setTick] = useState(0);
  const points = fitPoints({ origin, dest, route, sponsors, nearbyRadiusM });
  // Có người đi: đường vẽ dần cùng lúc avatar chạy (bảng 5k1, plan 19). Cả bản đồ vẽ lại theo nhịp ≤ 30 lần/giây trong
  // 2,4 s, như khi kéo (Polyline phải nằm trong MapContainer, avatar ở lớp phủ). Không có: vẽ sẵn cả tuyến.
  // Bắt đầu chạy khi bản đồ đã canh khung xong (Leaflet đóng băng lớp đường trong lúc phóng có hiệu ứng).
  const progress = useTravel(useLeafletIdleKey(map, traveler ? routeRunKey(route) : null));
  const shape = traveler ? travelShape(route.coords, progress) : null;
  const fullLine = useMemo(() => route.coords.map(ll), [route]);
  const line = shape ? shape.line.map(ll) : fullLine;
  const selected = sponsors.find((s) => s.businessId === selectedId) ?? null;
  // Ghim đang chọn vẽ sau cùng (nằm trên).
  const ordered = useMemo(
    () => [...sponsors].sort((a, b) => Number(a.businessId === selectedId) - Number(b.businessId === selectedId)),
    [sponsors, selectedId],
  );
  const at = (p: LatLng) => (map ? map.latLngToContainerPoint(ll(p)) : null);
  const ringAt = at(ringTop(dest, nearbyRadiusM));
  const originAt = at(origin);
  const destAt = at(dest);
  const travelerAt = shape?.at ? at(shape.at) : null;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.mapBg }]}>
      <MapContainer
        ref={setMap}
        center={ll(dest)}
        zoom={14}
        // Canh khung ôm sát hơn (mặc định làm tròn xuống bậc nguyên, tuyến ngắn trông rất nhỏ).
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
        <BaseLayer attributionBottom={attributionBottom} />
        <MapCleanup />
        <Controller handleRef={ref} points={points} bottomInset={bottomInset} fitKey={fitKey} onMove={() => setTick((t) => t + 1)} onSelect={onSelect} />
        {/* Vòng 1 km quanh điểm đến: nét đứt màu chính, không tô (chỉ để ước lượng khoảng cách, không lọc quán) */}
        <Circle center={ll(dest)} radius={nearbyRadiusM} pathOptions={{ color: colors.primary, weight: 2, dashArray: '6 6', fill: false }} interactive={false} />
        {selected ? (
          <Circle
            center={ll(selected)}
            radius={selected.radiusM}
            pathOptions={{
              color: colors.badge,
              opacity: ZONE_ALPHA.stroke,
              weight: ZONE_ALPHA.width,
              fillColor: colors.badge,
              fillOpacity: ZONE_ALPHA.fill,
            }}
            interactive={false}
          />
        ) : null}
        {route.source === 'road' ? (
          <>
            {/* Đường theo phố: viền trắng 10 + nét màu chính 5 */}
            <Polyline positions={line} pathOptions={{ color: colors.white, weight: 10, lineCap: 'round', lineJoin: 'round' }} interactive={false} />
            <Polyline positions={line} pathOptions={{ color: colors.primary, weight: 5, lineCap: 'round', lineJoin: 'round' }} interactive={false} />
          </>
        ) : (
          <Polyline positions={line} pathOptions={{ color: colors.primary, weight: 4, dashArray: '10 8' }} interactive={false} />
        )}
      </MapContainer>
      {/* Lớp phủ ghim: không chặn kéo bản đồ ở chỗ trống (box-none); nằm trên các lớp Leaflet (z 400). */}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 500, overflow: 'hidden' }]}>
        {ringAt ? (
          <Placed p={ringAt} anchorY={0.5}>
            <RingTag text={formatMeters(nearbyRadiusM)} />
          </Placed>
        ) : null}
        {originAt ? (
          <Placed p={originAt} anchorY={pointAnchorY('origin')}>
            <PointMarker text={origin.label} kind="origin" />
          </Placed>
        ) : null}
        {destAt ? (
          <Placed p={destAt} anchorY={pointAnchorY('dest')}>
            <PointMarker text={dest.label} kind="dest" />
          </Placed>
        ) : null}
        {ordered.map((pin) => {
          const pt = at(pin);
          if (!pt) return null;
          const on = pin.businessId === selectedId;
          return (
            <Placed key={pin.businessId} p={pt} anchorY={ticketAnchorY(on)} pressable={interactive}>
              <SponsorTicketPin
                pin={pin}
                selected={on}
                wrapBody={
                  interactive
                    ? (body) => (
                        <PinButton label={pin.a11yLabel} selected={on} onPress={() => onSelect(pin.businessId)}>
                          {body}
                        </PinButton>
                      )
                    : undefined
                }
              />
            </Placed>
          );
        })}
        {/* Avatar chạy dọc tuyến: nằm trên ghim, neo tâm, trang trí (nhãn đọc ở lớp tuyến / tấm) */}
        {traveler && travelerAt ? (
          <Placed p={travelerAt} anchorY={0.5}>
            <TravelerMarker traveler={traveler} />
          </Placed>
        ) : null}
      </View>
    </View>
  );
}

/** Đặt một khối tại điểm ảnh `p`, neo giữa theo chiều ngang và theo tỉ lệ `anchorY` theo chiều dọc. Mặc định là trang trí. */
function Placed({ p, anchorY, pressable, children }: { p: { x: number; y: number }; anchorY: number; pressable?: boolean; children: ReactNode }) {
  return (
    <View
      aria-hidden={pressable ? undefined : true}
      pointerEvents={pressable ? 'box-none' : 'none'}
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y,
        transform: [{ translateX: '-50%' }, { translateY: `${-anchorY * 100}%` as `${number}%` }],
      }}
    >
      {children}
    </View>
  );
}

/** Ghim quán bấm được (`button.bd-pin[aria-pressed]`): chỉ ôm thân + đuôi ghim (chấm quán, sóng nằm ngoài); chạm để mở thẻ quán. */
function PinButton({ label, selected, onPress, children }: { label: string; selected: boolean; onPress: () => void; children: ReactNode }) {
  const ring = useFocusRing();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-pressed={selected}
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      style={[{ alignItems: 'center', borderRadius: TICKET.radius }, focusRingStyle(ring.visible)]}
    >
      {children}
    </Pressable>
  );
}
