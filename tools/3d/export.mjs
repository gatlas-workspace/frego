#!/usr/bin/env node
/**
 * Xuất ảnh 3D cho app: chép ảnh cần dùng từ `tools/3d` vào `apps/mobile/assets/3d` với tên ổn định,
 * rồi sinh `apps/mobile/assets/3d/index.ts` (registry `require` tĩnh theo khoá).
 *
 * Node thuần, không thêm thư viện. Chạy từ gốc repo:
 *   node tools/3d/export.mjs
 *
 * - Vật Thiings (`thiings/dl/t-*.webp` → `o-<khoá>.webp`, `thiings/dl2/p-*.webp` → `p-<loại>.webp`): bản free 320px, chép nguyên.
 *   Vật lớn nhất trên bảng là 112pt (hình chính màn) nên 320px vừa đủ cho màn 3x.
 * - Xe tô màu (`vehicles/veh-*.png`, 320px): thu nhỏ còn 160px bằng trung bình 2×2 (alpha nhân trước)
 *   rồi mã hoá lại PNG. Xe trên bảng lớn nhất 44pt × 1,12 (ô tô) ≈ 148px ở màn 3x.
 *   Muốn chép bản gốc 320px: `node tools/3d/export.mjs --full-vehicles`.
 * - Không chép xe chưa tô (`t-bike`, `t-bike2`, `t-car`, `t-car2`, `t-suv`): GUIDE v3.2 cấm dùng.
 * - Không xoá ảnh gốc. Chỉ ghi vào `apps/mobile/assets/3d`.
 *
 * Danh sách khoá phải khớp kiểu `Object3DKey` trong `packages/core/src/catalog.ts`
 * (`pnpm --filter mobile typecheck` báo lỗi nếu lệch).
 */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const OUT = join(ROOT, 'apps', 'mobile', 'assets', '3d');
const FULL_VEHICLES = process.argv.includes('--full-vehicles');

/**
 * Vật cho UI: khoá (= `Object3DUiKey` của core, cùng tên `CategoryKey`/`Obj3DThing`) → tên ảnh trong thiings/dl.
 * Thứ tự = thứ tự trong registry.
 */
const OBJECTS = {
  cafe: 'cafe',
  book: 'books',
  cake: 'cake',
  bowl: 'pho',
  tea: 'tea',
  shop: 'shop',
  gift: 'gift',
  coupon: 'ticket',
  coins: 'coin',
  wallet: 'purse',
  envelope: 'lixi',
  check: 'check',
  hourglass: 'hourglass',
  pin: 'pin',
  bell: 'bell',
  lock: 'lock',
  compass: 'compass',
  cheaper: 'down',
  within: 'eq',
  pricier: 'up',
  // Rủ bạn, lịch hẹn (FLOW5J.md, blob canvas): 2 người đập tay, phong bì mời, pháo giấy, nhóm 3 người, bàn tay vẫy.
  buddy: 'buddy',
  invite: 'invite',
  popper: 'popper',
  group: 'group',
  wave: 'wave',
};
/** Loại địa điểm (thiings/dl2), theo `thiings/places.json`. */
const PLACES = Object.keys(JSON.parse(readFileSync(join(HERE, 'thiings', 'places.json'), 'utf8')));
const VEHICLE_KINDS = ['bike', 'car', 'suv'];
const VEHICLE_BRANDS = ['grab', 'be', 'gsm', 'other'];

/* ───────────── PNG RGBA 8 bit: đọc, thu nhỏ 2×, ghi ───────────── */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) throw new Error('không phải PNG');
  let off = 8;
  let width = 0;
  let height = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString('latin1');
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const [depth, ctype, , , interlace] = data.subarray(8, 13);
      if (depth !== 8 || ctype !== 6 || interlace !== 0) {
        throw new Error(`chỉ hỗ trợ PNG RGBA 8 bit không xen kẽ (depth ${depth}, color ${ctype}, interlace ${interlace})`);
      }
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const bpp = 4;
  const stride = width * bpp;
  const px = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0;
      const b = y > 0 ? px[row - stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[row - stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) v += paeth(a, b, c);
      else if (f !== 0) throw new Error(`bộ lọc PNG lạ: ${f}`);
      px[row + x] = v & 0xff;
    }
  }
  return { width, height, px };
}

/** Trung bình 2×2 với alpha nhân trước (viền trong suốt không bị quầng tối). */
function halve({ width, height, px }) {
  const w = width >> 1;
  const h = height >> 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sa = 0;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const i = ((2 * y + dy) * width + (2 * x + dx)) * 4;
          const al = px[i + 3];
          sa += al;
          sr += px[i] * al;
          sg += px[i + 1] * al;
          sb += px[i + 2] * al;
        }
      }
      const o = (y * w + x) * 4;
      if (sa > 0) {
        out[o] = Math.round(sr / sa);
        out[o + 1] = Math.round(sg / sa);
        out[o + 2] = Math.round(sb / sa);
      }
      out[o + 3] = Math.round(sa / 4);
    }
  }
  return { width: w, height: h, px: out };
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** Ghi PNG RGBA 8 bit, chọn bộ lọc từng dòng theo tổng trị tuyệt đối nhỏ nhất. */
function encodePng({ width, height, px }) {
  const bpp = 4;
  const stride = width * bpp;
  const raw = Buffer.alloc((stride + 1) * height);
  const cand = Array.from({ length: 5 }, () => Buffer.alloc(stride));
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    let best = 0;
    let bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      const dst = cand[f];
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const v = px[row + x];
        const a = x >= bpp ? px[row + x - bpp] : 0;
        const b = y > 0 ? px[row - stride + x] : 0;
        const c = x >= bpp && y > 0 ? px[row - stride + x - bpp] : 0;
        const p = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : paeth(a, b, c);
        const d = (v - p) & 0xff;
        dst[x] = d;
        sum += d < 128 ? d : 256 - d;
      }
      if (sum < bestSum) {
        bestSum = sum;
        best = f;
      }
    }
    raw[y * (stride + 1)] = best;
    cand[best].copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9, memLevel: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ───────────── Chép và sinh registry ───────────── */

function need(path) {
  if (!existsSync(path)) throw new Error(`thiếu ảnh gốc: ${path}`);
  return path;
}

mkdirSync(OUT, { recursive: true });
const written = [];

for (const [k, src] of Object.entries(OBJECTS)) {
  const name = `o-${k}.webp`;
  copyFileSync(need(join(HERE, 'thiings', 'dl', `t-${src}.webp`)), join(OUT, name));
  written.push(name);
}
for (const k of PLACES) {
  const name = `p-${k}.webp`;
  copyFileSync(need(join(HERE, 'thiings', 'dl2', name)), join(OUT, name));
  written.push(name);
}
let vehiclePx = 320;
for (const kind of VEHICLE_KINDS) {
  for (const b of VEHICLE_BRANDS) {
    const name = `veh-${kind}-${b}.png`;
    const src = need(join(HERE, 'vehicles', name));
    if (FULL_VEHICLES) {
      copyFileSync(src, join(OUT, name));
    } else {
      const img = halve(decodePng(readFileSync(src)));
      vehiclePx = img.width;
      writeFileSync(join(OUT, name), encodePng(img));
    }
    written.push(name);
  }
}

const q = (s) => `'${s}'`;
const key = (k) => (/^[a-z][a-z0-9]*$/.test(k) ? k : q(k));
const lines = [
  '/* Tệp sinh bởi tools/3d/export.mjs. Không sửa tay: sửa danh sách trong script rồi chạy lại `node tools/3d/export.mjs`. */',
  "import type { ImageSourcePropType } from 'react-native';",
  "import type { Object3DKey, VehicleArtBrand, VehicleArtKind } from '@frego/core';",
  '',
  '/** Vật 3D Thiings (bản free, cạnh 320px) theo khoá. Khoá khớp `Object3DKey` của `@frego/core`. */',
  'export const OBJECT_3D: Record<Object3DKey, ImageSourcePropType> = {',
  ...Object.keys(OBJECTS).map((k) => `  ${key(k)}: require('./o-${k}.webp'),`),
  ...PLACES.map((k) => `  ${key(k)}: require('./p-${k}.webp'),`),
  '};',
  '',
  `/** Xe 3D đã tô màu hãng (bản K, cạnh ${vehiclePx}px). \`other\` = tím Frego. */`,
  'export const VEHICLE_3D: Record<VehicleArtKind, Record<VehicleArtBrand, ImageSourcePropType>> = {',
  ...VEHICLE_KINDS.map(
    (kind) =>
      `  ${kind}: { ${VEHICLE_BRANDS.map((b) => `${b}: require('./veh-${kind}-${b}.png')`).join(', ')} },`,
  ),
  '};',
  '',
  '/** Cạnh ảnh gốc (px) để biết giới hạn cỡ hiển thị nét: cỡ pt × mật độ màn ≤ cạnh ảnh. */',
  `export const ASSET_3D_PX = { object: 320, vehicle: ${vehiclePx} } as const;`,
  '',
];
writeFileSync(join(OUT, 'index.ts'), lines.join('\n'));

const sizes = written.map((n) => [n, statSync(join(OUT, n)).size]);
const total = sizes.reduce((s, [, b]) => s + b, 0);
const sum = (pre) => sizes.filter(([n]) => n.startsWith(pre)).reduce((s, [, b]) => s + b, 0);
const kb = (b) => `${(b / 1024).toFixed(1)} KB`;
console.log(`Đã ghi ${written.length} ảnh vào ${OUT}`);
console.log(`  vật UI (o-*):     ${Object.keys(OBJECTS).length} ảnh, ${kb(sum('o-'))}`);
console.log(`  địa điểm (p-*):   ${PLACES.length} ảnh, ${kb(sum('p-'))}`);
console.log(`  xe (veh-*):       12 ảnh ${vehiclePx}px, ${kb(sum('veh-'))}`);
console.log(`  tổng:             ${kb(total)} (${total} byte)${total > 1.5 * 1024 * 1024 ? '  VƯỢT 1,5 MB' : ''}`);
const stray = readdirSync(OUT).filter((n) => n !== 'index.ts' && !written.includes(n));
if (stray.length) console.log(`  Tệp không còn trong danh sách (không tự xoá): ${stray.join(', ')}`);
