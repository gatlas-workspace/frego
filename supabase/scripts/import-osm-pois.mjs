#!/usr/bin/env node
/**
 * Nhập địa điểm (POI) TP.HCM từ OpenStreetMap vào bảng public.pois — CHẠY TAY, không chạy trong CI.
 *
 * Bản quyền dữ liệu: OpenStreetMap theo giấy phép ODbL. Nơi hiện dữ liệu (bản đồ Khám phá) phải ghi
 * "© OpenStreetMap contributors" kèm liên kết https://www.openstreetmap.org/copyright.
 *
 * Chính sách dùng Overpass API (https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances,
 * https://dev.overpass-api.de/overpass-doc/en/preface/commons.html): máy chủ công cộng, miễn phí, dùng chung.
 * Script gửi ĐÚNG MỘT truy vấn, không tự thử lại, có User-Agent chung (không có thông tin cá nhân). Đừng chạy lặp
 * liên tục; muốn chạy lại phần sinh SQL thì lưu kết quả bằng --save rồi dùng --input.
 *
 * Dùng (Node 20+, không cần thư viện):
 *   node supabase/scripts/import-osm-pois.mjs [--bbox=10.70,106.60,10.88,106.80] [--out=supabase/scripts/osm-pois.sql]
 *        [--save=osm.json] [--input=osm.json] [--endpoint=https://overpass-api.de/api/interpreter]
 *   --bbox    nam,tây,bắc,đông (mặc định: nội thành TP.HCM)
 *   --out     tệp SQL ghi ra (insert … on conflict (id) do update — chạy lại bao nhiêu lần cũng được)
 *   --save    lưu JSON trả về từ Overpass
 *   --input   đọc JSON đã lưu thay vì gọi mạng
 * Sau đó tự xem tệp SQL rồi chạy trên CSDL đích (local/staging) bằng psql hoặc SQL editor. Không chạy lên production
 * khi chưa hỏi.
 *
 * Ánh xạ thẻ → PoiKind (packages/core/src/types.ts):
 *   amenity=cafe → cafe · amenity=restaurant|fast_food|food_court → food · tourism=museum|gallery → museum
 *   leisure=park|garden → park · shop=mall|books|department_store → shop · railway=station, public_transport=station → station
 *   tourism=attraction, historic=* → culture
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const USER_AGENT = 'frego-poi-import/1.0 (one-off manual import; Node fetch)';
const DEFAULT_BBOX = [10.7, 106.6, 10.88, 106.8];
const DEFAULT_ENDPOINT = 'https://overpass-api.de/api/interpreter';
const BATCH = 500;

/* ───────────── Tham số dòng lệnh ───────────── */

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    const m = /^--([a-z]+)=(.*)$/.exec(a);
    if (!m) {
      console.error(`Tham số không hiểu: ${a}`);
      process.exit(2);
    }
    out[m[1]] = m[2];
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const bbox = args.bbox ? args.bbox.split(',').map(Number) : DEFAULT_BBOX;
if (bbox.length !== 4 || bbox.some((n) => !Number.isFinite(n)) || bbox[0] >= bbox[2] || bbox[1] >= bbox[3]) {
  console.error('--bbox phải là nam,tây,bắc,đông, ví dụ 10.70,106.60,10.88,106.80');
  process.exit(2);
}
const outPath = resolve(args.out ?? 'supabase/scripts/osm-pois.sql');
const endpoint = args.endpoint ?? DEFAULT_ENDPOINT;

/* ───────────── Truy vấn Overpass ───────────── */

const query = `[out:json][timeout:180][bbox:${bbox.join(',')}];
(
  nwr["amenity"~"^(cafe|restaurant|fast_food|food_court)$"]["name"];
  nwr["leisure"~"^(park|garden)$"]["name"];
  nwr["tourism"~"^(museum|attraction|gallery)$"]["name"];
  nwr["historic"]["name"];
  nwr["shop"~"^(mall|books|department_store)$"]["name"];
  nwr["railway"="station"]["name"];
  nwr["public_transport"="station"]["name"];
);
out center tags;`;

async function fetchOverpass() {
  console.log(`Gọi Overpass (${endpoint}), khung ${bbox.join(',')} …`);
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ data: query }).toString(),
  });
  if (!res.ok) {
    const hint = res.status === 429 || res.status === 504 ? ' Máy chủ đang bận: đợi vài phút rồi chạy lại, đừng gọi liên tục.' : '';
    console.error(`Overpass trả lỗi ${res.status} ${res.statusText}.${hint}`);
    process.exit(1);
  }
  return res.json();
}

const raw = args.input ? JSON.parse(readFileSync(resolve(args.input), 'utf8')) : await fetchOverpass();
if (args.save && !args.input) {
  writeFileSync(resolve(args.save), JSON.stringify(raw));
  console.log(`Đã lưu JSON gốc vào ${resolve(args.save)}`);
}
if (!raw || !Array.isArray(raw.elements)) {
  console.error('Kết quả Overpass không có "elements".');
  process.exit(1);
}

/* ───────────── Ánh xạ ───────────── */

/** @returns {'cafe'|'food'|'park'|'museum'|'shop'|'station'|'culture'|null} */
function kindOf(t) {
  if (t.amenity === 'cafe') return 'cafe';
  if (['restaurant', 'fast_food', 'food_court'].includes(t.amenity)) return 'food';
  if (['museum', 'gallery'].includes(t.tourism)) return 'museum';
  if (['park', 'garden'].includes(t.leisure)) return 'park';
  if (['mall', 'books', 'department_store'].includes(t.shop)) return 'shop';
  if (t.railway === 'station' || t.public_transport === 'station') return 'station';
  if (t.tourism === 'attraction' || t.historic) return 'culture';
  return null;
}

const clean = (s, max) =>
  String(s ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

/** "97A Phó Đức Chính, Phường Nguyễn Thái Bình, Quận 1" — chỉ những phần có trong thẻ addr:*. */
function addressOf(t, district) {
  if (t['addr:full']) return clean(t['addr:full'], 300);
  const street = clean([t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), 200);
  const ward = clean(t['addr:subdistrict'] ?? t['addr:quarter'] ?? '', 100);
  const parts = [street, ward, district].filter(Boolean);
  return [...new Set(parts)].join(', ').slice(0, 300);
}

const rows = new Map();
const skipped = { noName: 0, noCoord: 0, noKind: 0 };
for (const el of raw.elements) {
  const t = el.tags ?? {};
  const name = clean(t['name:vi'] || t.name, 200);
  if (!name) {
    skipped.noName++;
    continue;
  }
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    skipped.noCoord++;
    continue;
  }
  const kind = kindOf(t);
  if (!kind) {
    skipped.noKind++;
    continue;
  }
  const district = clean(t['addr:district'] ?? t['addr:city_district'] ?? '', 100);
  const id = `osm-${el.type}-${el.id}`;
  rows.set(id, {
    id,
    name,
    kind,
    address: addressOf(t, district),
    district,
    lat: Number(lat.toFixed(7)),
    lng: Number(lng.toFixed(7)),
    openingHours: clean(t.opening_hours, 255),
    osmId: `${el.type}/${el.id}`,
  });
}

/* ───────────── Ghi SQL ───────────── */

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const list = [...rows.values()].sort((a, b) => a.id.localeCompare(b.id));
const out = [
  '-- TỰ SINH bằng supabase/scripts/import-osm-pois.mjs. Không sửa tay.',
  '-- Dữ liệu © OpenStreetMap contributors, giấy phép ODbL (https://www.openstreetmap.org/copyright).',
  `-- Khung ${bbox.join(',')}, ${list.length} địa điểm, tạo lúc ${new Date().toISOString()}.`,
  '',
  'begin;',
  '',
];
for (let i = 0; i < list.length; i += BATCH) {
  const chunk = list.slice(i, i + BATCH);
  out.push('insert into public.pois (id, name, kind, address, district, lat, lng, opening_hours, source, osm_id) values');
  out.push(
    chunk
      .map((r) => `  (${q(r.id)}, ${q(r.name)}, ${q(r.kind)}, ${q(r.address)}, ${q(r.district)}, ${r.lat}, ${r.lng}, ${q(r.openingHours)}, 'osm', ${q(r.osmId)})`)
      .join(',\n'),
  );
  out.push(
    'on conflict (id) do update set name = excluded.name, kind = excluded.kind, address = excluded.address, ' +
      'district = excluded.district, lat = excluded.lat, lng = excluded.lng, opening_hours = excluded.opening_hours, ' +
      'source = excluded.source, osm_id = excluded.osm_id;',
  );
  out.push('');
}
out.push('commit;', '');
writeFileSync(outPath, out.join('\n'));

/* ───────────── Tóm tắt ───────────── */

const byKind = {};
for (const r of list) byKind[r.kind] = (byKind[r.kind] ?? 0) + 1;
console.log(`Đã ghi ${outPath}`);
console.log(`Địa điểm: ${list.length} (${Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(', ') || 'không có'})`);
console.log(`Bỏ qua: không tên ${skipped.noName}, không toạ độ ${skipped.noCoord}, không khớp loại ${skipped.noKind}`);
console.log('Nhớ ghi "© OpenStreetMap contributors" nơi hiện bản đồ.');
