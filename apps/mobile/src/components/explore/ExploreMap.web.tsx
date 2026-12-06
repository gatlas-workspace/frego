import 'leaflet/dist/leaflet.css';
import '../map/map.css';
import './explore.css';
import type L from 'leaflet';
import type { Map as GlMap } from 'maplibre-gl';
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Circle, MapContainer, Pane, Polygon, Polyline, useMapEvents } from 'react-leaflet';
import { distanceM, hexCellPx, pointAlong, type Bounds, type ExplorePin, type LatLng } from '@frego/core';
import { BaseLayer, MapCleanup } from '../map/BaseLayer.web';
import { TravelerMarker } from '../map/TravelerMarker';
import { routeRunKey, travelShape, useTravel } from '../map/useTravel';
import { useLeafletIdleKey } from '../map/useLeafletIdleKey';
import { colors } from '@/theme/tokens';
import { DEST_LABEL_SPAN, EstimateTag, ROUTE_ANCHOR, RouteDestMarker, RouteFromDot } from './directionsMarkers';
import { applyExploreBaseStyle } from './exploreBase.web';
import { addFogLayer, setFogOpacity, setFogShapes } from './fogLayer.web';
import { addMapPoiLayer, mapPoiAt, setMapPoiFrego, type FregoMark } from './mapPois.web';
import { RingLabel } from './RingLabel';
import { fogCells, layoutPinNames, RING_LABEL, ringCorner, routeFitRight, type Box, type ExploreMapProps, type PinNameSide } from './mapTypes';
import { MeDot, PIN_ANCHOR, pinAnchor, PinContent, pinKind, SelectedPlacePin, SelectedShopPin } from './pins';

const ll = (p: LatLng): [number, number] => [p.lat, p.lng];
/** Máy không có WebGL: lớp ô vẽ bằng SVG của Leaflet, tối đa 900 ô (quá thì gộp ô lớn hơn). */
const WEB_MAX_CELLS = 900;
/**
 * Có WebGL: lớp ô vẽ trong MapLibre (`fogLayer.web.ts`, DECISIONS #37). Ô 10 m thu nhỏ theo bản đồ tới khi hẹp hơn
 * `FOG_MIN_PX` mới gộp (ô gộp rộng 6–12 px: lớp lưới mịn); trần 20.000 ô cho màn rộng.
 */
const GL_MAX_CELLS = 20_000;
const FOG_MIN_PX = 6;
/** Canh khung tuyến: lề trái; lề phải theo chỗ của tên nơi đến (`.cd-name`: cách tâm 26, tối đa 180) + 10, xem `routeFitRight`. */
const FIT_LEFT = 48;
const FIT_LABEL = DEST_LABEL_SPAN + 10;
const FIT_MAX_ZOOM = 17;

function toBounds(m: L.Map): Bounds {
  const b = m.getBounds();
  return { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() };
}

/** Theo dõi kéo/phóng: cập nhật khung nhìn và vẽ lại lớp ghim. Chạm: trả toạ độ chỗ chạm. */
function Events({ onMove, onPress }: { onMove: () => void; onPress?: (at: LatLng) => void }) {
  useMapEvents({
    move: onMove,
    zoom: onMove,
    moveend: onMove,
    resize: onMove,
    click: (e) => onPress?.({ lat: e.latlng.lat, lng: e.latlng.lng }),
  });
  return null;
}

/**
 * Bản web của bản đồ Khám phá: Leaflet + nền Positron (BaseLayer dùng chung với bản đồ chuyến), tô lại kiểu Apple Maps
 * riêng cho Khám phá (`exploreBase.web.ts`, DECISIONS #35).
 * Ghim là nút thật của React Native Web đặt trên bản đồ (đọc được, Tab được), toạ độ đổi ra điểm ảnh mỗi lần kéo.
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
  onPoiPress,
  onBoundsChange,
  fog,
  fogHidden,
  hidePins,
  interactive = true,
  initialZoom = 15,
  directions,
}: ExploreMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [tick, setTick] = useState(0);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [gl, setGl] = useState<GlMap | null>(null);

  const at = (p: LatLng) => (map ? map.latLngToContainerPoint(ll(p)) : null);
  void tick;

  // Đang chỉ đường: ẩn ghim khác, ghim đang chọn, vòng 1 km và chấm vị trí; tuyến vẽ dần cùng avatar chạy.
  // Tiến độ đổi ~30 lần/giây trong 2,4 s, vẽ lại cả bản đồ (ghim đã ẩn nên xếp tên không tốn).
  const noPins = hidePins || !!directions;
  const route = directions?.route ?? null;
  // Bắt đầu chạy khi bản đồ đã canh khung theo tuyến xong (Leaflet đóng băng lớp đường trong lúc phóng có hiệu ứng).
  const progress = useTravel(useLeafletIdleKey(map, routeRunKey(route)));
  const travel = route ? travelShape(route.coords, progress) : null;
  const routeLine = travel ? travel.line.map(ll) : null;

  // Tên ghim Frego tránh chồng nhau (SS-01): xếp lại mỗi lần kéo/phóng; thân ghim luôn vẽ.
  const sel = directions ? null : selected;
  const shown = noPins ? [] : pins.filter((p) => p.ref !== sel?.ref);
  const width = map ? map.getSize().x : 0;
  const blocked: Box[] = [];
  const mePt = me && !directions ? at(me) : null;
  if (mePt) blocked.push({ l: mePt.x - 12, r: mePt.x + 12, t: mePt.y - 12, b: mePt.y + 12 });
  const ringPt = me && !directions && ringRadiusM > 0 ? at(ringCorner(me, ringRadiusM)) : null;
  if (ringPt) blocked.push({ l: ringPt.x - 26, r: ringPt.x + 26, t: ringPt.y - 11, b: ringPt.y + 11 });
  const selPt = sel ? at(sel) : null;
  if (sel && selPt) {
    // Quán: ghim 64×72 + nhãn 150 bên phải (`.kq-tag`); địa điểm: bong bóng tên ~220 + chấm, cao ~120.
    blocked.push(
      sel.kind === 'shop'
        ? { l: selPt.x - 32, r: selPt.x + 32 + 6 + 150, t: selPt.y - 72, b: selPt.y }
        : { l: selPt.x - 110, r: selPt.x + 110, t: selPt.y - 120, b: selPt.y },
    );
  }
  const sides = map
    ? layoutPinNames(
        shown.flatMap((p) => {
          const pt = at(p);
          return pt ? [{ ref: p.ref, x: pt.x, y: pt.y, kind: pinKind(p), name: p.name, amountText: p.amountText ?? undefined }] : [];
        }),
        width,
        blocked,
      )
    : new Map<string, PinNameSide>();
  const sideOf = (ref: string): PinNameSide => sides.get(ref) ?? 'below';
  // Một ký tự mỗi ghim (r/b/n): đổi chỗ tên thì mới nạp lại lớp chắn của nền.
  const sidesKey = shown.map((p) => sideOf(p.ref)[0]).join('');

  // Ghim Frego đang vẽ: tên trùng thì lớp nền bỏ, chữ của nền tránh chỗ ghim và tên ghim.
  // Khoá bằng giá trị (không bằng object `selected` mới mỗi lần màn vẽ lại) để khỏi nạp lại lớp chắn thừa.
  const selRef = sel?.ref;
  const selLat = sel?.lat;
  const selLng = sel?.lng;
  const selName = sel?.name;
  // Chỉ đường: chắn chỗ chấm và tên nơi đến (chữ nền không đè; điểm nền trùng tên nơi đến bị ẩn như ghim đang chọn).
  const destLat = directions?.dest.lat;
  const destLng = directions?.dest.lng;
  const destName = directions?.dest.name;
  const marks = useMemo<FregoMark[]>(
    () => [
      ...(destLat !== undefined && destLng !== undefined ? [{ lat: destLat, lng: destLng, kind: 'dest' as const, name: destName ?? '' }] : []),
      ...(noPins
        ? []
        : pins
            .filter((p) => p.ref !== selRef)
            .map((p, i) => ({ lat: p.lat, lng: p.lng, kind: pinKind(p), name: p.name, side: (sidesKey[i] === 'r' ? 'right' : sidesKey[i] === 'n' ? 'none' : 'below') as PinNameSide }))),
      ...(selRef && selLat !== undefined && selLng !== undefined ? [{ lat: selLat, lng: selLng, kind: 'sel' as const, name: selName ?? '' }] : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pins, selRef, selLat, selLng, selName, noPins, sidesKey, destLat, destLng, destName],
  );
  useEffect(() => {
    if (gl && onPoiPress) setMapPoiFrego(gl, marks);
  }, [gl, marks, onPoiPress]);

  // Lần canh khung đang chờ phóng xong: lần canh mới (hoặc gỡ bản đồ) thì bỏ lần cũ, chỉ chạy lần mới nhất.
  const pendingFit = useRef<(() => void) | null>(null);
  const directing = !!directions;
  useEffect(
    () => () => {
      // Thoát chỉ đường hoặc gỡ bản đồ: bỏ lần canh khung đang chờ.
      if (map && pendingFit.current) map.off('zoomend', pendingFit.current);
      pendingFit.current = null;
    },
    [map, directing],
  );

  useImperativeHandle(
    ref,
    () => ({
      focus: (p, bottomInset = 0, opts) => {
        if (!map) return;
        if (opts?.resetZoom) {
          // Tâm mới ở mức phóng ban đầu: điểm nằm giữa phần không bị che (tâm thấp hơn điểm nửa phần bị che).
          const c = map.unproject(map.project(ll(p), initialZoom).add([0, bottomInset / 2]), initialZoom);
          map.setView(c, initialZoom, { animate: true });
          return;
        }
        const size = map.getSize();
        const pt = map.latLngToContainerPoint(ll(p));
        map.panBy([pt.x - size.x / 2, pt.y - (size.y - bottomInset) / 2], { animate: true, duration: 0.3 });
      },
      zoomIn: () => map?.zoomIn(2),
      fitRoute: (coords, { topInset, bottomInset, labelAt }) => {
        // Bản đồ chưa sẵn sàng (chưa gắn, chưa có kích thước): bỏ qua.
        if (!map || coords.length === 0) return;
        const size = map.getSize();
        if (!size.x || !size.y) return;
        const fit = () =>
          map.fitBounds(coords.map(ll), {
            paddingTopLeft: [FIT_LEFT, topInset],
            paddingBottomRight: [routeFitRight(coords, labelAt, size.x, FIT_LEFT, FIT_LABEL), bottomInset],
            maxZoom: FIT_MAX_ZOOM,
            animate: true,
          });
        if (pendingFit.current) map.off('zoomend', pendingFit.current);
        pendingFit.current = null;
        // Leaflet bỏ qua lệnh đổi khung khi đang phóng dở (khung cuối, đúng chiều cao tấm, bị mất): chờ phóng xong.
        if ((map as L.Map & { _animatingZoom?: boolean })._animatingZoom) {
          const later = () => {
            pendingFit.current = null;
            fit();
          };
          pendingFit.current = later;
          map.once('zoomend', later);
        } else fit();
      },
    }),
    [map, initialZoom],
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

  // Có MapLibre: lớp ô vẽ trong nền (mịn, nhiều ô); chưa có / không có WebGL: SVG của Leaflet.
  const glFog = !!gl;
  const cells = useMemo(
    () => (fog && bounds ? (glFog ? fogCells(bounds, fog, GL_MAX_CELLS, { widthPx: width, minPx: FOG_MIN_PX }) : fogCells(bounds, fog, WEB_MAX_CELLS)) : null),
    [fog, bounds, glFog, width],
  );
  // Bề ngang ô trên màn lúc tính (chỉnh viền). Hình ô chỉ gửi lại khi ô đổi; mở/đóng tấm Quanh đây chỉ đổi độ mờ.
  const cellPx = cells && bounds ? hexCellPx(bounds, width, cells.size) : 30;
  useEffect(() => {
    if (gl) setFogShapes(gl, glFog && cells ? { full: cells.full, edge: cells.edge, cellPx } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, cells]);
  useEffect(() => {
    if (gl) setFogOpacity(gl, cellPx, !!fogHidden);
  }, [gl, cellPx, fogHidden]);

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
        style={{ width: '100%', height: '100%', background: colors.mapExploreLand, '--frego-focus': colors.primary } as CSSProperties}
      >
        <BaseLayer
          onGl={(m) => {
            if (m) applyExploreBaseStyle(m);
            if (m) addFogLayer(m);
            if (m && onPoiPress) addMapPoiLayer(m, marks);
            setGl(m);
          }}
        />
        <MapCleanup />
        <Events
          onMove={onMove}
          onPress={(at) => {
            // Đang chỉ đường: chạm chữ nền cũng chỉ là chạm bản đồ (không mở nơi khác, không thoát chỉ đường).
            if (directions) return onMapPress?.();
            const poi = gl && onPoiPress ? mapPoiAt(gl, at) : null;
            if (!poi) return onMapPress?.();
            // Tên trùng một ghim Frego gần đó (≤ 150 m): mở ghim Frego (có mã, lượt thích) thay vì bản sao từ nền.
            const twin = pins.find((p) => p.name === poi.name && distanceM(p, poi) <= 150);
            if (twin) onSelect(twin.ref);
            else onPoiPress!(poi);
          }}
        />
        {cells && !glFog ? (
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
        {me && !directions && ringRadiusM > 0 ? (
          <Circle
            center={ll(me)}
            radius={ringRadiusM}
            pathOptions={{ color: colors.primary, opacity: 0.6, weight: 1.5, dashArray: '6 6', fillColor: colors.primary, fillOpacity: 0.05 }}
            interactive={false}
          />
        ) : null}
        {/* Tuyến chỉ đường trong lớp riêng trên lớp ô SVG (z 400): đường phố trắng 10 + tím 5; ước tính trắng 9 + tím 5 nét đứt.
            Lớp luôn gắn (chỉ đường mới bật tắt): gỡ Pane của react-leaflet để lại bộ vẽ SVG của Leaflet, mỗi lần vào lại thêm một. */}
        <Pane name="frego-route" style={{ zIndex: 450 }}>
          {route && routeLine && routeLine.length >= 2 ? (
            route.source === 'road' ? (
              <>
                <Polyline positions={routeLine} pathOptions={{ color: colors.white, weight: 10, lineCap: 'round', lineJoin: 'round' }} interactive={false} />
                <Polyline positions={routeLine} pathOptions={{ color: colors.primary, weight: 5, lineCap: 'round', lineJoin: 'round' }} interactive={false} />
              </>
            ) : (
              <>
                <Polyline positions={routeLine} pathOptions={{ color: colors.white, weight: 9, lineCap: 'round' }} interactive={false} />
                <Polyline positions={routeLine} pathOptions={{ color: colors.primary, weight: 5, lineCap: 'round', dashArray: '10 8' }} interactive={false} />
              </>
            )
          ) : null}
        </Pane>
      </MapContainer>
      {/* Lớp phủ ghim: không chặn kéo bản đồ ở chỗ trống (box-none). */}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 500, overflow: 'hidden' }]}>
        {/* Nhãn "1 km" ở góc 45° dưới phải của vòng (`.kp-km`); cả vòng đọc là một hình có nhãn như bảng. */}
        {ringPt ? (
          <Placed p={ringPt} anchor={{ x: 0.5, y: 0.5 }} label={RING_LABEL}>
            <RingLabel />
          </Placed>
        ) : null}
        {[...shown]
          .sort((a, b) => zOf(a) - zOf(b))
          .map((p) => {
            const pt = at(p);
            if (!pt) return null;
            return (
              <Placed key={p.ref} p={pt} anchor={pinAnchor(pinKind(p), sideOf(p.ref))}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={p.a11yLabel}
                  onPress={() => onSelect(p.ref)}
                  style={{ minWidth: 44, minHeight: 44, justifyContent: 'flex-end' }}
                >
                  <PinContent pin={p} nameSide={sideOf(p.ref)} />
                </Pressable>
              </Placed>
            );
          })}
        {me && !directions && at(me) ? (
          <Placed p={at(me)!} anchor={PIN_ANCHOR.me} decorative={false} label="Vị trí của bạn">
            <MeDot heading={heading} />
          </Placed>
        ) : null}
        {sel && selPt ? (
          <Placed p={selPt} anchor={PIN_ANCHOR[sel.kind]} decorative>
            {sel.kind === 'shop' ? (
              <SelectedShopPin obj3d={sel.obj3d} liked={sel.liked} dim={sel.dim} name={sel.name} sub={sel.sub} dealFrom={sel.dealFrom} />
            ) : (
              <SelectedPlacePin obj3d={sel.obj3d} name={sel.name} sub={sel.sub} liked={sel.liked} />
            )}
          </Placed>
        ) : null}
        {/* Chỉ đường: chấm xuất phát mang nhãn đọc của cả lớp tuyến; chấm nơi đến có tên; avatar trên cùng. */}
        {directions?.from && at(directions.from) ? (
          <Placed p={at(directions.from)!} anchor={ROUTE_ANCHOR} label={directions.a11yLabel}>
            <RouteFromDot />
          </Placed>
        ) : null}
        {directions && at(directions.dest) ? (
          // Chưa có điểm xuất phát (thẻ xin quyền): nhãn đọc nằm ở chấm nơi đến.
          <Placed p={at(directions.dest)!} anchor={ROUTE_ANCHOR} decorative={!!directions.from} label={directions.from ? undefined : directions.a11yLabel}>
            <RouteDestMarker obj3d={directions.dest.obj3d} name={directions.dest.name} />
          </Placed>
        ) : null}
        {route && route.source === 'estimate' && progress.done && route.coords.length > 0 && at(pointAlong(route.coords, 0.5)) ? (
          <Placed p={at(pointAlong(route.coords, 0.5))!} anchor={ROUTE_ANCHOR} decorative>
            <EstimateTag />
          </Placed>
        ) : null}
        {directions && travel?.at && at(travel.at) ? (
          <Placed p={at(travel.at)!} anchor={ROUTE_ANCHOR} decorative>
            <TravelerMarker traveler={directions.traveler} />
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
