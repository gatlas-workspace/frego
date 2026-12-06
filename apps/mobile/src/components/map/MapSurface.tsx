import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { formatMeters, type LatLng, type SponsorPinView, type TripRouteLine } from '@frego/core';
import { PointMarker, pointAnchorY, RingTag, SponsorTicketPin, ticketAnchorY } from './markers';
import { TravelerMarker, type Traveler } from './TravelerMarker';
import { fitPoints, ringTop, withAlpha, ZONE_ALPHA, type MapSurfaceProps } from './types';
import { routeRunKey, travelShape, useTravel } from './useTravel';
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
/** Đệm quanh avatar trong Marker: Android chụp view thành ảnh trong khung của nó, chừa chỗ cho vòng tím 2 + bóng. */
const TRAVELER_PAD = 8;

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
  traveler,
}: MapSurfaceProps) {
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<{ latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number } | null>(null);
  const points = fitPoints({ origin, dest, route, sponsors, nearbyRadiusM });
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
        {/* Có người đi: đường vẽ dần cùng avatar (avatar nằm trên ghim, zIndex 4); không thì vẽ sẵn cả tuyến */}
        {traveler ? <TravelRoute route={route} traveler={traveler} /> : <RouteLine coords={route.coords} source={route.source} />}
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

/** Đường đi: theo phố thì viền trắng 10 + nét màu chính 5; nối thẳng (ước tính) thì nét đứt. */
function RouteLine({ coords, source }: { coords: readonly LatLng[]; source: TripRouteLine['source'] }) {
  const line = useMemo(() => coords.map(coord), [coords]);
  return source === 'road' ? (
    <>
      <Polyline coordinates={line} strokeColor={colors.white} strokeWidth={10} lineCap="round" lineJoin="round" />
      <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={5} lineCap="round" lineJoin="round" />
    </>
  ) : (
    <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={4} lineDashPattern={[10, 8]} />
  );
}

/**
 * Đường vẽ dần cùng lúc avatar chạy từ điểm đi tới điểm đến (bảng 5k1, plan 19). Tách riêng để mỗi khung (≤ 30 lần/giây,
 * 2,4 s) chỉ vẽ lại lớp này, không vẽ lại cả bản đồ. Rủi ro: iOS (Apple Maps) gỡ rồi thêm lại `Polyline` mỗi lần đổi toạ
 * độ, có thể nháy; thử máy thật, nháy thì hạ nhịp ở `useTravel`.
 */
function TravelRoute({ route, traveler }: { route: TripRouteLine; traveler: Traveler }) {
  const progress = useTravel(routeRunKey(route));
  const shape = travelShape(route.coords, progress);
  // Chụp lại hình khi gắn / đổi người (ảnh đại diện tải xong) rồi tắt; đổi toạ độ không cần chụp lại.
  const tracking = useTracking(traveler.kind, traveler.kind === 'me' ? traveler.uri : null, traveler.kind === 'me' ? traveler.initials : null);
  return (
    <>
      {shape.line.length >= 2 ? <RouteLine coords={shape.line} source={route.source} /> : null}
      {shape.at ? (
        <Marker coordinate={coord(shape.at)} anchor={{ x: 0.5, y: 0.5 }} tappable={false} tracksViewChanges={tracking} zIndex={4}>
          <View style={{ padding: TRAVELER_PAD }}>
            <TravelerMarker traveler={traveler} />
          </View>
        </Marker>
      ) : null}
    </>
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
