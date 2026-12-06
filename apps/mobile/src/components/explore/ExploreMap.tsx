import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { PixelRatio, Platform, StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polygon, Polyline, type Region } from 'react-native-maps';
import { pointAlong, type Bounds, type ExplorePin, type LatLng, type TripRouteLine } from '@frego/core';
import { colors } from '@/theme/tokens';
import { TRAVELER_SIZE, TravelerMarker, type Traveler } from '../map/TravelerMarker';
import { routeRunKey, travelShape, useTravel } from '../map/useTravel';
import { DEST_LABEL_SPAN, EstimateTag, ROUTE_ANCHOR, RouteDestMarker, RouteFromDot } from './directionsMarkers';
import { RingLabel } from './RingLabel';
import { fogCells, RING_LABEL, ringCorner, routeFitRight, type ExploreDirections, type ExploreMapProps } from './mapTypes';
import { MeDot, PIN_ANCHOR, PinContent, pinKind, SelectedPlacePin, SelectedShopPin } from './pins';

/** Bản app: số ô lục giác tối đa vẽ cùng lúc (mỗi ô là một Polygon gốc). Quá số này thì gộp thành ô lớn hơn (`hexGridFor`). */
const NATIVE_MAX_CELLS = 500;
const coord = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });
const toBounds = (r: Region): Bounds => ({
  north: r.latitude + r.latitudeDelta / 2,
  south: r.latitude - r.latitudeDelta / 2,
  east: r.longitude + r.longitudeDelta / 2,
  west: r.longitude - r.longitudeDelta / 2,
});
/** Mức 15 của web ≈ 0,02 độ cho bề ngang 390. */
const deltaForZoom = (z: number) => 0.02 * Math.pow(2, 15 - z);
/** Canh khung tuyến: lề trái; lề phải theo chỗ của tên nơi đến (`.cd-name`: cách tâm 26, tối đa 180) + 10, xem `routeFitRight`. */
const FIT_LEFT = 48;
const FIT_LABEL = DEST_LABEL_SPAN + 10;
/** Khung tuyến không gần hơn mức này (như bản web `FIT_MAX_ZOOM`): tuyến rất ngắn / hai điểm trùng thì không phóng tối đa. */
const FIT_MAX_ZOOM = 17;
/** Khung quanh avatar trên tuyến: chừa vòng tím 2 và bóng (Android cắt phần tràn khung Marker). */
const TRAVELER_FRAME = TRAVELER_SIZE + 20;

/**
 * Bản đồ Khám phá trong app (Apple Maps / Google Maps). Lớp ô lục giác chỉ vẽ ô trong khung nhìn.
 * File duy nhất của nhóm Khám phá import `react-native-maps` (bản web: `ExploreMap.web.tsx`).
 */
export function ExploreMap({
  ref,
  initialCenter,
  me,
  heading = null,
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
  directions,
}: ExploreMapProps) {
  const mapRef = useRef<MapView>(null);
  const readyRef = useRef(false);
  const [region, setRegion] = useState<Region | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useImperativeHandle(ref, () => ({
    focus: async (p, bottomInset = 0, opts) => {
      const m = mapRef.current;
      if (!m) return;
      if (opts?.resetZoom && size.w && size.h) {
        // Khung như lúc mở (`initialRegion`), tâm thấp hơn điểm nửa phần bị che để điểm nằm giữa phần không bị che.
        const lngD = deltaForZoom(initialZoom);
        const latD = lngD * Math.max(1, size.h / size.w);
        m.animateToRegion(
          { latitude: p.lat - (latD * bottomInset) / 2 / size.h, longitude: p.lng, latitudeDelta: latD, longitudeDelta: lngD },
          300,
        );
        return;
      }
      // Đặt điểm vào giữa phần trên không bị tấm che: dời tâm xuống nửa phần bị che.
      try {
        const pt = await m.pointForCoordinate(coord(p));
        const c = await m.coordinateForPoint({ x: pt.x, y: pt.y + bottomInset / 2 });
        m.animateCamera({ center: c }, { duration: 300 });
      } catch {
        m.animateCamera({ center: coord(p) }, { duration: 300 });
      }
    },
    zoomIn: () => {
      if (!region) return;
      mapRef.current?.animateToRegion({ ...region, latitudeDelta: region.latitudeDelta / 4, longitudeDelta: region.longitudeDelta / 4 }, 300);
    },
    fitRoute: (coords, { topInset, bottomInset, labelAt }) => {
      const m = mapRef.current;
      // Bản đồ chưa sẵn sàng: bỏ qua (màn gọi lại khi có tuyến).
      if (!m || !readyRef.current || coords.length === 0) return;
      const right = routeFitRight(coords, labelAt, size.w, FIT_LEFT, FIT_LABEL);
      // react-native-maps không có trần mức phóng khi canh khung: thêm hai điểm ngang tâm cách nhau đúng bề ngang phần khung
      // còn lại ở mức `FIT_MAX_ZOOM` (tuyến rộng hơn thì hai điểm nằm trong khung, không đổi gì).
      const lats = coords.map((c) => c.lat);
      const lngs = coords.map((c) => c.lng);
      const mid = { lat: (Math.max(...lats) + Math.min(...lats)) / 2, lng: (Math.max(...lngs) + Math.min(...lngs)) / 2 };
      const minLng = (deltaForZoom(FIT_MAX_ZOOM) * Math.max(1, size.w - FIT_LEFT - right)) / 390;
      const pad = [
        { lat: mid.lat, lng: mid.lng - minLng / 2 },
        { lat: mid.lat, lng: mid.lng + minLng / 2 },
      ];
      m.fitToCoordinates([...coords, ...pad].map(coord), {
        edgePadding: { top: topInset, bottom: bottomInset, left: FIT_LEFT, right },
        animated: true,
      });
    },
  }));

  const bounds = region ? toBounds(region) : null;
  const cells = useMemo(
    () => (fog && bounds && !fogHidden ? fogCells(bounds, fog, NATIVE_MAX_CELLS) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fog, fogHidden, bounds?.north, bounds?.south, bounds?.east, bounds?.west],
  );

  useEffect(() => {
    if (bounds) onBoundsChange?.(bounds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds?.north, bounds?.south, bounds?.east, bounds?.west]);

  const d = deltaForZoom(initialZoom);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...coord(initialCenter), latitudeDelta: d * Math.max(1, size.h / Math.max(1, size.w)), longitudeDelta: d }}
        userInterfaceStyle="light"
        onMapReady={() => {
          readyRef.current = true;
        }}
        onRegionChangeComplete={setRegion}
        onPress={() => onMapPress?.()}
        // Android: chạm khung Marker (chấm, tên nơi đến, nhãn ước tính; `tappable={false}` không có tác dụng ở đây) mặc định
        // dời bản đồ tới Marker. Đang chỉ đường thì giữ khung ôm tuyến.
        moveOnMarkerPress={!directions}
        pitchEnabled={false}
        rotateEnabled={false}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        showsCompass={false}
        showsPointsOfInterests={false}
        showsBuildings={false}
        toolbarEnabled={false}
      >
        {/* iOS bỏ qua zIndex của lớp phủ và thêm lại ô mỗi lần đổi khung, nên ô sẽ đè lên tuyến: ẩn lớp ô khi chỉ đường (iOS). */}
        {cells && !(directions && Platform.OS === 'ios')
          ? [
              ...cells.full.map((poly, i) => (
                <Polygon key={`f${i}`} coordinates={poly.map(coord)} fillColor={colors.mapZoneFill} strokeColor={colors.white} strokeWidth={1} tappable={false} />
              )),
              ...cells.edge.map((poly, i) => (
                <Polygon key={`e${i}`} coordinates={poly.map(coord)} fillColor={colors.mapNearbyFill} strokeColor={colors.white} strokeWidth={1} tappable={false} />
              )),
            ]
          : null}
        {/* Đang chỉ đường: ẩn vòng 1 km, chấm vị trí, ghim khác và ghim đang chọn; lớp ô giữ nguyên (trừ iOS, xem trên). */}
        {me && !directions ? (
          <>
            {ringRadiusM > 0 ? (
              <>
                <Circle center={coord(me)} radius={ringRadiusM} strokeColor={colors.mapNearbyStroke} strokeWidth={1.5} lineDashPattern={[6, 6]} fillColor={colors.mapNearbyFill} />
                {/* Nhãn "1 km" ở góc 45° dưới phải của vòng (`.kp-km`); nhãn đọc của cả vòng đặt ở đây. */}
                <Marker
                  coordinate={coord(ringCorner(me, ringRadiusM))}
                  anchor={{ x: 0.5, y: 0.5 }}
                  tappable={false}
                  tracksViewChanges={false}
                  accessibilityLabel={RING_LABEL}
                >
                  <RingLabel />
                </Marker>
              </>
            ) : null}
            <MeMarker me={me} heading={heading} />
          </>
        ) : null}
        {hidePins || directions
          ? null
          : pins.filter((p) => p.ref !== selected?.ref).map((p) => <PinMarker key={`${p.ref}:${p.liked}:${p.offeringNow}`} pin={p} onSelect={onSelect} />)}
        {selected && !directions ? (
          <Marker
            key={`sel:${selected.ref}:${selected.liked}:${selected.dealFrom ?? ''}`}
            coordinate={coord(selected)}
            anchor={PIN_ANCHOR[selected.kind]}
            zIndex={10}
            tappable={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {selected.kind === 'shop' ? (
              <SelectedShopPin obj3d={selected.obj3d} liked={selected.liked} dim={selected.dim} name={selected.name} sub={selected.sub} dealFrom={selected.dealFrom} />
            ) : (
              <SelectedPlacePin obj3d={selected.obj3d} name={selected.name} sub={selected.sub} liked={selected.liked} />
            )}
          </Marker>
        ) : null}
        {directions ? (
          <>
            <DirectionsPoints directions={directions} />
            {directions.route ? <RouteTravel route={directions.route} traveler={directions.traveler} /> : null}
          </>
        ) : null}
      </MapView>
    </View>
  );
}

function PinMarker({ pin, onSelect }: { pin: ExplorePin; onSelect: (ref: string) => void }) {
  // Google Maps chụp view một lần: chờ ảnh vật 3D tải rồi mới tắt tracksViewChanges.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 1500);
    return () => clearTimeout(t);
  }, []);
  const k = pinKind(pin);
  return (
    <Marker
      coordinate={coord(pin)}
      anchor={PIN_ANCHOR[k]}
      tracksViewChanges={!settled}
      zIndex={k === 'deal' ? 3 : k === 'fav' ? 2 : 1}
      accessibilityLabel={pin.a11yLabel}
      onPress={(e) => {
        e.stopPropagation();
        onSelect(pin.ref);
      }}
    >
      {/* Lệch bảng có chủ ý: bản app để tên dưới chấm (`.kp-stack`), bảng mặc định tên bên phải (`.kp-poi`, bản web theo bảng).
          Marker chụp theo khung, Android cắt phần tràn; khung đối xứng sẽ nới vùng chạm sang hai bên. Chờ ghi vào DECISIONS.md. */}
      <PinContent pin={pin} />
    </Marker>
  );
}

/** Chấm vị trí; có hướng la bàn thì thêm nón (`.kp-me`). Google Maps chụp view: đổi hướng thì chụp lại ngắn rồi tắt. */
function MeMarker({ me, heading }: { me: LatLng; heading: number | null }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    setSettled(false);
    const t = setTimeout(() => setSettled(true), 300);
    return () => clearTimeout(t);
  }, [heading]);
  return (
    <Marker coordinate={coord(me)} anchor={PIN_ANCHOR.me} tappable={false} tracksViewChanges={!settled} accessibilityLabel="Vị trí của bạn">
      <MeDot heading={heading} />
    </Marker>
  );
}

/** Bật `tracksViewChanges` một lúc sau khi gắn / đổi `key` (Google Maps chụp view thành ảnh), rồi tắt cho nhẹ. */
function useTracking(key: string, ms: number) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(true);
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [key, ms]);
  return on;
}

/** Chấm xuất phát (mang nhãn đọc của cả lớp tuyến) và chấm nơi đến có tên. Không đổi theo tiến độ chạy. */
function DirectionsPoints({ directions: d }: { directions: ExploreDirections }) {
  const destTracking = useTracking(`${d.dest.name}:${d.dest.obj3d}`, 1500);
  return (
    <>
      {d.from ? (
        <Marker
          coordinate={coord(d.from)}
          anchor={ROUTE_ANCHOR}
          zIndex={2}
          tappable={false}
          tracksViewChanges={false}
          accessibilityRole="image"
          accessibilityLabel={d.a11yLabel}
        >
          <RouteFromDot />
        </Marker>
      ) : null}
      <Marker
        coordinate={coord(d.dest)}
        anchor={ROUTE_ANCHOR}
        zIndex={3}
        tappable={false}
        tracksViewChanges={destTracking}
        // Chưa có điểm xuất phát (thẻ xin quyền): nhãn đọc nằm ở chấm nơi đến.
        {...(d.from
          ? { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }
          : { accessibilityRole: 'image' as const, accessibilityLabel: d.a11yLabel })}
      >
        <RouteDestMarker obj3d={d.dest.obj3d} name={d.dest.name} />
      </Marker>
    </>
  );
}

/**
 * Nét đứt của đường ước tính (bảng 5k2: dasharray 10 8, đầu tròn, nét 5 → thấy vạch 15, hở 3).
 * Android đổi mọi vạch thành chấm khi đầu nét tròn, và đo mẫu bằng px (không nhân mật độ điểm ảnh như bề dày): dùng đầu
 * vuông với mẫu tương đương, nhân mật độ. iOS vẽ như bảng.
 */
const DASH_CAP = Platform.OS === 'android' ? 'butt' : 'round';
const DASH = Platform.OS === 'android' ? [15, 3].map((v) => PixelRatio.getPixelSizeForLayoutSize(v)) : [10, 8];

/**
 * Tuyến vẽ dần cùng avatar chạy (bảng 5k1/5k2): tách riêng để tiến độ (~30 lần/giây trong 2,4 s) chỉ vẽ lại phần này.
 * Đường phố: trắng 10 + tím 5; ước tính: trắng 9 + tím 5 nét đứt 10/8, vẽ xong thì hiện nhãn "Đường ước tính".
 */
function RouteTravel({ route, traveler }: { route: TripRouteLine; traveler: Traveler }) {
  const progress = useTravel(routeRunKey(route));
  const shape = travelShape(route.coords, progress);
  const line = shape.line.map(coord);
  const road = route.source === 'road';
  const travelerTracking = useTracking(traveler.kind === 'guest' ? 'guest' : `${traveler.initials}:${traveler.uri ?? ''}`, 1500);
  const tagTracking = useTracking(String(progress.done), 600);
  return (
    <>
      {line.length >= 2 ? (
        road ? (
          <>
            <Polyline coordinates={line} strokeColor={colors.white} strokeWidth={10} lineCap="round" lineJoin="round" zIndex={1} tappable={false} />
            <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={5} lineCap="round" lineJoin="round" zIndex={2} tappable={false} />
          </>
        ) : (
          <>
            <Polyline coordinates={line} strokeColor={colors.white} strokeWidth={9} lineCap="round" zIndex={1} tappable={false} />
            <Polyline coordinates={line} strokeColor={colors.primary} strokeWidth={5} lineCap={DASH_CAP} lineDashPattern={DASH} zIndex={2} tappable={false} />
          </>
        )
      ) : null}
      {!road && progress.done && route.coords.length > 0 ? (
        <Marker
          coordinate={coord(pointAlong(route.coords, 0.5))}
          anchor={ROUTE_ANCHOR}
          zIndex={3}
          tappable={false}
          tracksViewChanges={tagTracking}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <EstimateTag />
        </Marker>
      ) : null}
      {shape.at ? (
        <Marker
          coordinate={coord(shape.at)}
          anchor={ROUTE_ANCHOR}
          zIndex={4}
          tappable={false}
          tracksViewChanges={travelerTracking}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={{ width: TRAVELER_FRAME, height: TRAVELER_FRAME, alignItems: 'center', justifyContent: 'center' }}>
            <TravelerMarker traveler={traveler} />
          </View>
        </Marker>
      ) : null}
    </>
  );
}
