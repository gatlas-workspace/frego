import { formatMeters } from "@frego/core";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import {
  Chip32,
  CheckRows32,
  DemoChip32,
  Eyebrow32,
  H2_32,
  Lead32,
  Section32,
  Split32,
  SplitArt32,
  SplitCopy32,
  T32,
  Ticket32,
  Tile32,
} from "@/components/landing/v32";

/** `.tk-list`: vé xếp dọc; ≤640px cuộn ngang, mỗi vé rộng 88%, bắt điểm dừng (thêm scroll-padding 20 để vé đầu không dính mép khung). */
const TK_LIST =
  "flex flex-col gap-3 max-[640px]:-mx-5 max-[640px]:flex-row max-[640px]:overflow-x-auto max-[640px]:snap-x max-[640px]:snap-mandatory max-[640px]:scroll-px-5 max-[640px]:px-5 max-[640px]:pb-2 max-[640px]:pt-1 max-[640px]:[&>*]:flex-[0_0_88%] max-[640px]:[&>*]:snap-start";

/** `#quan-tang-ma`: chữ trái, khung minh hoạ quán tài trợ gần điểm đến bên phải (`.split`, `.qpanel`). */
export function Sponsored() {
  return (
    <Section32 id="quan-tang-ma" labelledBy="h-quan">
      <Wrap>
        <Split32>
          <SplitCopy32>
            <Eyebrow32>Voucher tài trợ</Eyebrow32>
            <H2_32 id="h-quan">Đi tới gần quán nào, quán đó tặng mã</H2_32>
            <Lead32>
              Khi điểm đến nằm trong vùng quanh quán tài trợ và đúng khung giờ, mã của quán tự hiện ở bước gắn&nbsp;voucher.
            </Lead32>
            <CheckRows32
              items={[
                <>Mã có hạn dùng và khung giờ của&nbsp;quán.</>,
                <>Quán chỉ thấy số liệu tổng, không biết bạn là&nbsp;ai.</>,
                <>Quán hết ngân sách thì ngừng tặng; mã đã có trong Ví vẫn dùng tới hết&nbsp;hạn.</>,
              ]}
            />
          </SplitCopy32>
          <SplitArt32>
            <div className="relative flex flex-col gap-4 overflow-hidden rounded-[32px] bg-app-bg p-7 max-[640px]:p-5">
              <DemoChip32 className="absolute right-5 top-5" />
              <div className="flex items-center gap-3 pr-[76px]">
                <Tile32 size={56} tone="surface">
                  <Object3DImg name="pin" size={44} />
                </Tile32>
                <span className="flex min-w-0 flex-col">
                  <span className={`${T32.sub} text-app-ink-2`}>Điểm đến</span>
                  <span className={T32.sec}>Chợ Bến Thành, Quận 1</span>
                </span>
              </div>
              <p className={`${T32.meta} text-app-ink-2`}>2 quán tài trợ gần điểm đến</p>
              <div className={TK_LIST}>
                <Ticket32 stub="deal" art="cafe" amount={20000} stubLabel="Quán tài trợ">
                  <p className={`${T32.sub} text-app-ink-2`}>Dùng cho Grab ô tô</p>
                  <p className={T32.card}>Cà phê Mây</p>
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`${T32.sub} text-app-ink-2`}>Cách điểm đến {formatMeters(120)}</span>
                    <Chip32 tone="deal" size="sm">
                      Còn 5 ngày
                    </Chip32>
                  </p>
                </Ticket32>
                <Ticket32 stub="deal" art="tea" amount={10000} stubLabel="Quán tài trợ">
                  <p className={`${T32.sub} text-app-ink-2`}>Dùng cho Be xe máy</p>
                  <p className={T32.card}>Tiệm trà Sen</p>
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`${T32.sub} text-app-ink-2`}>Cách điểm đến {formatMeters(150)} · 7:00–11:00</span>
                  </p>
                </Ticket32>
              </div>
            </div>
          </SplitArt32>
        </Split32>
      </Wrap>
    </Section32>
  );
}
