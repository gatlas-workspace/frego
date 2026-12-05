/**
 * Ô khám phá đã mở: CHỈ lưu mã ô "q:r" trên máy (AsyncStorage), không lưu toạ độ, đường đi hay giờ
 * (docs/plan.md › Khám phá, mục "Dữ liệu và quyền riêng tư"). Không bao giờ gửi lên máy chủ.
 * Dùng chung giữa tab Khám phá và màn Bản đồ khám phá (5e) qua `useSyncExternalStore`.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const KEY = 'frego.explore.cells.v1';

let cells: ReadonlySet<string> = new Set();
let loaded = false;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();

const emit = () => subs.forEach((f) => f());

function load(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        const arr = raw ? (JSON.parse(raw) as unknown) : [];
        if (Array.isArray(arr)) cells = new Set([...cells, ...arr.filter((x): x is string => typeof x === 'string')]);
      })
      .catch(() => {})
      .finally(() => {
        loaded = true;
        emit();
      });
  }
  return loading;
}

const save = () => AsyncStorage.setItem(KEY, JSON.stringify([...cells])).catch(() => {});

export const cellStore = {
  /** Thêm ô vừa đi qua; trả số ô mới. */
  async add(ids: readonly string[]): Promise<number> {
    await load();
    const fresh = ids.filter((id) => !cells.has(id));
    if (!fresh.length) return 0;
    cells = new Set([...cells, ...fresh]);
    emit();
    await save();
    return fresh.length;
  },
  /** "Xóa dữ liệu khám phá" (5e): xoá hết ô trên máy, không khôi phục được. */
  async clear(): Promise<void> {
    await load();
    cells = new Set();
    emit();
    await AsyncStorage.removeItem(KEY).catch(() => {});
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
  return useSyncExternalStore(subscribe, () => cells, () => cells);
}
