import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polygon, type Region } from 'react-native-maps';
import type { Bounds, ExplorePin, LatLng } from '@frego/core';
import { colors } from '@/theme/tokens';
import { RingLabel } from './RingLabel';
import { fogCells, RING_LABEL, ringCorner, type ExploreMapProps } from './mapTypes';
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
}: ExploreMapProps) {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useImperativeHandle(ref, () => ({
    focus: async (p, bottomInset = 0) => {
      const m = mapRef.current;
      if (!m) return;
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
        onRegionChangeComplete={setRegion}
        onPress={() => onMapPress?.()}
        pitchEnabled={false}
        rotateEnabled={false}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        showsCompass={false}
        showsPointsOfInterests={false}
        showsBuildings={false}
        toolbarEnabled={false}
      >
        {cells
          ? [
              ...cells.full.map((poly, i) => (
                <Polygon key={`f${i}`} coordinates={poly.map(coord)} fillColor={colors.mapZoneFill} strokeColor={colors.white} strokeWidth={1} tappable={false} />
              )),
              ...cells.edge.map((poly, i) => (
                <Polygon key={`e${i}`} coordinates={poly.map(coord)} fillColor={colors.mapNearbyFill} strokeColor={colors.white} strokeWidth={1} tappable={false} />
              )),
            ]
          : null}
        {me ? (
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
        {hidePins
          ? null
          : pins.filter((p) => p.ref !== selected?.ref).map((p) => <PinMarker key={`${p.ref}:${p.liked}:${p.offeringNow}`} pin={p} onSelect={onSelect} />)}
        {selected ? (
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
