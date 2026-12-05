import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { formatMeters, type LatLng, type SponsorPinView } from '@frego/core';
import { PointMarker, pointAnchorY, RingTag, SponsorTicketPin, ticketAnchorY } from './markers';
import { fitPoints, ringTop, withAlpha, ZONE_ALPHA, type MapSurfaceProps } from './types';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/tokens';

/** Lề canh khung: hai bên đủ cho nửa nhãn điểm đi/đến (nhãn nằm giữa trên chấm). */
const EDGE = 32;
const SIDE = 64;
/** Phía trên chừa thêm cho ghim cuống vé (mũi ghim ở đúng quán, thân ghim cao 53 phía trên). */
const PIN_TOP = 56;
/** Thời gian bật `tracksViewChanges` sau khi gắn / đổi chọn: đủ cho `.drop` (500ms) và 2 nhịp sóng (960ms). */
const SETTLE_MS = 1100;
const coord = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });

/** Bật theo dõi thay đổi hình của Marker một lúc (Google Maps trên Android chụp view thành ảnh), rồi tắt cho nhẹ. */
function useTracking(...deps: unknown[]) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(true);
    const t = setTimeout(() => setOn(false), SETTLE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return on;
}

/**
 * Bản đồ thật trong app: Apple Maps (iOS), Google Maps (Android, key ở app.config.js). Ghim, nhãn, vòng theo bảng
 * V32-BanDoChuyen (không gom cụm). File duy nhất import `react-native-maps` (gói này không chạy trên web; bản web ở
 * `MapSurface.web.tsx`).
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
}: MapSurfaceProps) {
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<{ latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number } | null>(null);
  const points = fitPoints({ origin, dest, route, sponsors, nearbyRadiusM });
  const line = useMemo(() => route.coords.map(coord), [route]);
  const selected = sponsors.find((s) => s.businessId === selectedId) ?? null;
  // Ghim đang chọn vẽ sau cùng (nằm trên).
  const ordered = useMemo(
    () => [...sponsors].sort((a, b) => Number(a.businessId === selectedId) - Number(b.businessId === selectedId)),
    [sponsors, selectedId],
  );
  const pointsTracking = useTracking(origin.label, dest.label, dest.lat, dest.lng);

  const fit = () =>
    mapRef.current?.fitToCoordinates(points.map(coord), {
      edgePadding: { top: EDGE + PIN_TOP, right: SIDE, bottom: EDGE + bottomInset, left: SIDE },
      animated: true,
    });
  const zoomBy = (factor: number) => {
    const region = regionRef.current;
    if (!region) return;
    mapRef.current?.animateToRegion(
      { ...region, latitudeDelta: region.latitudeDelta * factor, longitudeDelta: region.longitudeDelta * factor },
      250,
    );
  };

  useImperativeHandle(ref, () => ({ zoomIn: () => zoomBy(0.5), zoomOut: () => zoomBy(2), recenter: fit }));

  // Canh lại khi đổi chuyến, đổi danh sách quán hoặc bản đồ giãn/thu.
  useEffect(() => {
    const t = setTimeout(fit, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, dest.lat, dest.lng, sponsors.length, bottomInset, route]);

  const select = (id: string) => {
    if (id !== selectedId) haptics.selection();
    onSelect(id);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...coord(dest), latitudeDelta: 0.05, longitudeDelta: 0.05 }}
        userInterfaceStyle="light"
        onMapReady={fit}
        onRegionChangeComplete={(r) => {
          regionRef.current = r;
        }}
        onPress={() => onSelect(null)}
        pitchEnabled={false}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        rotateEnabled={false}
        showsCompass={false}
        showsPointsOfInterests={false}
        showsBuildings={false}
        toolbarEnabled={false}
      >
        {/* Vòng 1 km quanh điểm đến: nét đứt màu chính, không tô (chỉ để ước lượng khoảng cách, không lọc quán) */}
        <Circle center={coord(dest)} radius={nearbyRadiusM} strokeColor={colors.primary} strokeWidth={2} lineDashPattern={[6, 6]} fillColor="transparent" />
        {selected ? (
          <Circle
            center={coord(selected)}
            radius={selected.radiusM}
            strokeColor={withAlpha(colors.badge, ZONE_ALPHA.stroke)}
            strokeWidth={ZONE_ALPHA.width}
            fillColor={withAlpha(colors.badge, ZONE_ALPHA.fill)}
          />
        ) : null}
        {route.source === 'road' ? (
          <>
            {/* Đường theo phố: viền trắng 10 + nét màu chính 5 */}
            <Polyline coordinates={line} strokeColor={colors.white} strokeWidth={10} lineCap="round" lineJoin="round" />
            <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={5} lineCap="round" lineJoin="round" />
          </>
        ) : (
          <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={4} lineDashPattern={[10, 8]} />
        )}
        <Marker coordinate={coord(ringTop(dest, nearbyRadiusM))} anchor={{ x: 0.5, y: 0.5 }} tappable={false} tracksViewChanges={pointsTracking}>
          <RingTag text={formatMeters(nearbyRadiusM)} />
        </Marker>
        <Marker coordinate={coord(origin)} anchor={{ x: 0.5, y: pointAnchorY('origin') }} tappable={false} tracksViewChanges={pointsTracking}>
          <PointMarker text={origin.label} kind="origin" />
        </Marker>
        <Marker coordinate={coord(dest)} anchor={{ x: 0.5, y: pointAnchorY('dest') }} tappable={false} tracksViewChanges={pointsTracking}>
          <PointMarker text={dest.label} kind="dest" />
        </Marker>
        {ordered.map((p) => (
          <SponsorPin key={p.businessId} pin={p} selected={p.businessId === selectedId} interactive={interactive} onSelect={select} />
        ))}
      </MapView>
    </View>
  );
}

function SponsorPin({
  pin,
  selected,
  interactive,
  onSelect,
}: {
  pin: SponsorPinView;
  selected: boolean;
  interactive: boolean;
  onSelect: (id: string) => void;
}) {
  // Đổi chọn: chụp lại hình (viền, ô số tiền đổi màu, sóng 2 nhịp) rồi tắt theo dõi.
  const tracking = useTracking(selected);
  return (
    <Marker
      coordinate={coord(pin)}
      anchor={{ x: 0.5, y: ticketAnchorY(selected) }}
      tracksViewChanges={tracking}
      tappable={interactive}
      zIndex={selected ? 3 : 2}
      onPress={(e) => {
        e.stopPropagation();
        if (interactive) onSelect(pin.businessId);
      }}
      accessibilityLabel={interactive ? pin.a11yLabel : undefined}
    >
      <SponsorTicketPin pin={pin} selected={selected} />
    </Marker>
  );
}
