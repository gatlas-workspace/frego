import type { PoiKind } from '@frego/core';

/** Màu chấm theo loại, khớp chấm trên bản đồ Khám phá (token --color-poi-* trong globals.css). Bảo tàng chung màu văn hoá. */
const KIND_DOT: Record<PoiKind, string> = {
  food: 'bg-poi-food',
  cafe: 'bg-poi-cafe',
  shop: 'bg-poi-shop',
  park: 'bg-poi-park',
  museum: 'bg-poi-culture',
  culture: 'bg-poi-culture',
  station: 'bg-poi-station',
  other: 'bg-poi-other',
};

/** Chấm 10px trang trí; tên loại luôn đi kèm bằng chữ nên ẩn với trình đọc màn hình. */
export function KindDot({ kind }: { kind: PoiKind }) {
  return <span aria-hidden="true" className={`size-2.5 flex-none rounded-full ${KIND_DOT[kind]}`} />;
}
