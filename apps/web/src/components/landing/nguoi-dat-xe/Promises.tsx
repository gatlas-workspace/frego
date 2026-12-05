import { brand } from "@frego/core";
import { Object3DImg, type Object3DName } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import { H2_32, HERO_SURFACE, Section32, T32, Tile32 } from "@/components/landing/v32";

const PROMISES: { art: Object3DName; title: string; body: React.ReactNode }[] = [
  {
    art: "wallet",
    title: "Miễn phí cho người đặt xe",
    body: <>Quán tài trợ trả tiền cho mã của quán. Bạn không trả gì&nbsp;thêm.</>,
  },
  { art: "lock", title: "Không lưu số thẻ, mật khẩu", body: <>Chỉ lưu tên ngân hàng, loại thẻ, tên ví bạn&nbsp;chọn.</> },
  { art: "check", title: "Quán không biết bạn là ai", body: <>Doanh nghiệp chỉ xem số liệu&nbsp;tổng.</> },
  { art: "compass", title: "Ứng dụng độc lập", body: <>Không thuộc Grab, Be hay Green&nbsp;SM.</> },
];

/** Khối tím "Cam kết" (`.promises` trong `.hero`), bỏ lề dưới như bảng. */
export function Promises() {
  return (
    <Section32 labelledBy="h-cam-ket" flushBottom>
      <Wrap>
        {/* ≤640px: lề 40/24, bo 28 như khối tím cuối trang (bảng giữ lề 56 làm cột chữ còn ~168px ở 320px). */}
        <div
          className={`flex flex-col gap-10 rounded-[36px] p-14 max-[640px]:rounded-[28px] max-[640px]:px-6 max-[640px]:py-10 ${HERO_SURFACE}`}
        >
          <div className="flex max-w-[640px] flex-col gap-3">
            <p className="text-sm font-semibold leading-5 tracking-[0.01em] text-app-on-hero">Cam kết</p>
            <H2_32 id="h-cam-ket">{brand.name} làm việc cho người đặt xe</H2_32>
          </div>
          <ul className="grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1">
            {PROMISES.map((p) => (
              <li key={p.title} className="flex flex-col gap-3">
                <Tile32 size={64} tone="on-hero">
                  <Object3DImg name={p.art} size={48} />
                </Tile32>
                <h3 className={T32.sec}>{p.title}</h3>
                <p className={`${T32.body} text-app-on-hero`}>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </Section32>
  );
}
