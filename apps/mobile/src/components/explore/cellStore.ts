/**
 * Ô khám phá đã mở: CHỈ lưu mã ô "q:r" trên máy (AsyncStorage), không lưu toạ độ hay giờ
 * (docs/plan.md › Khám phá, mục "Dữ liệu và quyền riêng tư"). Không bao giờ gửi lên máy chủ.
 * Dùng chung giữa tab Khám phá và màn Bản đồ khám phá (5e) qua `useSyncExternalStore`.
 * Từ 06/12/2026 ô cạnh 10 m (khoá `.v2`, DECISIONS #37). Mã ô 150 m cũ (khoá `.v1`) giữ nguyên trên máy, mỗi lần nạp
 * trải ra thành các ô 10 m nằm trong nó (chỉ trong bộ nhớ: không ghi bản trải ra, đỡ phình dữ liệu ~225 lần).
 * Hiệu năng: tập ô sống sửa tại chỗ; ảnh chụp cho giao diện làm mới tối đa mỗi 2 giây (đang đi xe mỗi ~1 giây có ô mới),
 * bộ nhớ đệm các bậc gộp chuyển sang ảnh mới bằng `carryOpenedCache` (không quét lại).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import { carryOpenedCache, migrateLegacyCells } from '@frego/core';

const KEY = 'frego.explore.cells.v2';
/** Mã ô 150 m lưu trước 06/12/2026: chỉ đọc. "Xóa dữ liệu khám phá" xoá cả hai khoá. */
const LEGACY_KEY = 'frego.explore.cells.v1';
/** Gộp các lần ô mới trong 2 giây thành một lần vẽ lại và một lần ghi. */
const FLUSH_MS = 2000;

/** Ô 10 m ghi từ 06/12/2026: phần được ghi xuống máy. */
let fine = new Set<string>();
/** fine + ô 150 m cũ đã trải ra: sửa tại chỗ. */
let live = new Set<string>();
/** Ảnh chụp của `live` đưa cho giao diện (đổi danh tính mỗi lần làm mới). */
let snap: ReadonlySet<string> = new Set();
let pending: string[] = [];
let loaded = false;
let loading: Promise<void> | null = null;
/** Đọc khoá `.v2` hỏng (quá lớn, JSON sai): không ghi đè lên dữ liệu đang có trên máy. */
let readFailed = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let lastFlush = 0;
const subs = new Set<() => void>();

const emit = () => subs.forEach((f) => f());
const parseIds = (raw: string | null): string[] => {
  const arr = raw ? (JSON.parse(raw) as unknown) : [];
  return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
};

async function readLegacy(): Promise<string[]> {
  try {
    return migrateLegacyCells(parseIds(await AsyncStorage.getItem(LEGACY_KEY)));
  } catch {
    return [];
  }
}

function load(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (!loading) {
    loading = (async () => {
      let saved: string[] = [];
      try {
        saved = parseIds(await AsyncStorage.getItem(KEY));
      } catch {
        readFailed = true;
      }
      const legacy = await readLegacy();
      for (const id of saved) fine.add(id);
      live = new Set([...legacy, ...fine, ...live]);
      snap = new Set(live);
      pending = [];
    })()
      .catch(() => {})
      .finally(() => {
        loaded = true;
        emit();
      });
  }
  return loading;
}

const save = () => (readFailed ? Promise.resolve() : AsyncStorage.setItem(KEY, JSON.stringify([...fine])).catch(() => {}));

/** Làm mới ảnh chụp và ghi xuống máy ngay (cũng gọi khi app vào nền hoặc trang web đóng). */
function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!pending.length) return;
  lastFlush = Date.now();
  const next = new Set(live);
  carryOpenedCache(snap, next, pending);
  snap = next;
  pending = [];
  emit();
  void save();
}

function scheduleFlush() {
  if (timer) return;
  timer = setTimeout(flush, Math.max(0, lastFlush + FLUSH_MS - Date.now()));
}

let lifecycleBound = false;
/** App vào nền / trang web đóng (Zalo, Facebook đóng khung web đột ngột): ghi ngay phần còn chờ. */
function bindLifecycle() {
  if (lifecycleBound) return;
  lifecycleBound = true;
  AppState.addEventListener('change', (s) => {
    if (s !== 'active') flush();
  });
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.addEventListener('pagehide', flush);
}

export const cellStore = {
  /** Thêm ô vừa đi qua; trả số ô mới. Giao diện và bộ nhớ máy cập nhật trễ tối đa 2 giây. */
  async add(ids: readonly string[]): Promise<number> {
    await load();
    const fresh = ids.filter((id) => !live.has(id));
    if (!fresh.length) return 0;
    for (const id of fresh) {
      live.add(id);
      fine.add(id);
    }
    pending.push(...fresh);
    bindLifecycle();
    scheduleFlush();
    return fresh.length;
  },
  /** "Xóa dữ liệu khám phá" (5e): xoá hết ô trên máy (cả mã ô 150 m cũ), không khôi phục được. */
  async clear(): Promise<void> {
    await load();
    if (timer) clearTimeout(timer);
    timer = null;
    pending = [];
    fine = new Set();
    live = new Set();
    snap = new Set();
    readFailed = false;
    emit();
    await AsyncStorage.multiRemove([KEY, LEGACY_KEY]).catch(() => {});
  },
};

function subscribe(f: () => void) {
  subs.add(f);
  void load();
  return () => {
    subs.delete(f);
  };
}

/** Tập ô đã mở (rỗng cho tới khi nạp xong). */
export function useOpenedCells(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, () => snap, () => snap);
}
