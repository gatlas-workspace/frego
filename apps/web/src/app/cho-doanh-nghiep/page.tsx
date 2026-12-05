import type { Metadata } from "next";
import { brand, formatVnd } from "@frego/core";
import { LandingShell } from "@/components/landing/LandingShell";
import { BUSINESS_PORTAL_HREF, BUSINESS_REGISTER_HREF } from "@/components/landing/SiteHeader";
import { Wrap } from "@/components/landing/ui";
import {
  FaqSection32,
  FinalCta32,
  Section32,
  SectionHead32,
  Steps32,
  type Faq32Item,
  type Step32,
} from "@/components/landing/v32";
import { BizCampaign } from "@/components/landing/doanh-nghiep/Campaign";
import { BizCost } from "@/components/landing/doanh-nghiep/Cost";
import { BizHero } from "@/components/landing/doanh-nghiep/Hero";
import { BizRegister } from "@/components/landing/doanh-nghiep/Register";
import { BizReport } from "@/components/landing/doanh-nghiep/Report";

const FEE = formatVnd(brand.serviceFeePerCode);
const TITLE = `${brand.name} cho doanh nghiệp – Đưa khách đặt xe tới quán của bạn`;
const DESCRIPTION = `Tặng mã giảm tiền xe cho khách đặt xe tới gần quán ở TP.HCM. Chỉ trả khi khách mở app hãng kèm mã: mức giảm cộng ${FEE} phí dịch vụ mỗi mã. Nạp ví bằng QR, xem báo cáo trên web.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/cho-doanh-nghiep" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/cho-doanh-nghiep",
    siteName: brand.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-frego.png", width: 1200, height: 630, alt: `${brand.name} cho doanh nghiệp` }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-frego.png"],
  },
};

const STEPS: Step32[] = [
  {
    art: { obj: "pin" },
    title: "Khách nhập điểm đến gần quán",
    body: <>Điểm đến nằm trong vùng bạn chọn, từ 300&nbsp;m tới 1&nbsp;km.</>,
  },
  {
    art: { obj: "coupon" },
    title: "Mã của quán tự gắn",
    body: <>Giá khách thấy là giá đã trừ mã của quán, kèm tên&nbsp;quán.</>,
  },
  {
    art: { veh: "bike-grab" },
    title: "Khách mở app hãng kèm mã",
    body: <>Đây là lúc tính phí. Mã chưa ai dùng thì không mất&nbsp;tiền.</>,
  },
  {
    art: { obj: "check" },
    title: "Bạn xem số lượt trong báo cáo",
    body: <>Số liệu tổng theo ngày, hãng xe, khung giờ. Không thấy ai nhận&nbsp;mã.</>,
  },
];

/** "Ứng dụng độc lập, …" (brand.ts) viết thường chữ đầu để đặt sau "Frego là". */
const INDEPENDENT = brand.independenceNote.charAt(0).toLowerCase() + brand.independenceNote.slice(1);

const FAQ: Faq32Item[] = [
  {
    q: "Phí bao nhiêu?",
    a: `Mỗi lần khách mở app hãng kèm mã của quán, ví bị trừ mức giảm của mã cộng ${FEE} phí dịch vụ. Không có gói tháng.`,
  },
  { q: "Khi nào ví bị trừ tiền?", a: <>Lúc 00:05 hôm sau, một lần cho cả ngày, theo số mã khách đã&nbsp;dùng.</> },
  {
    q: "Mã tặng mà khách không dùng thì sao?",
    a: <>Bạn không mất tiền. Mã đã tặng hết hạn cùng ngày kết thúc chiến&nbsp;dịch.</>,
  },
  { q: "Hãng báo không có chuyến thì sao?", a: <>{brand.name} hoàn lại tiền của mã đó vào&nbsp;ví.</> },
  {
    q: "Duyệt mất bao lâu?",
    a: <>Doanh nghiệp mới, chiến dịch và banner được duyệt trong 1 ngày làm việc. Đổi ngân sách không cần duyệt&nbsp;lại.</>,
  },
  { q: "Tôi có thấy thông tin khách không?", a: <>Không. Bạn chỉ thấy số liệu tổng, không thấy ai nhận&nbsp;mã.</> },
  { q: "Ví hết tiền thì sao?", a: <>Chiến dịch tự dừng. Nạp thêm thì chiến dịch chạy&nbsp;tiếp.</> },
  {
    q: `${brand.name} có phải đối tác của Grab, Be, Green SM không?`,
    a: `Không. ${brand.name} là ${INDEPENDENT}`,
  },
];

/** Landing doanh nghiệp v3.2 (V32-LandingDoanhNghiep.dc.html): thứ tự mục đúng như bảng. */
export default function Page() {
  return (
    <LandingShell variant="doanh-nghiep">
      <BizHero />

      <Section32 id="cach-hoat-dong" labelledBy="h-cach">
        <Wrap className="flex flex-col gap-12">
          <SectionHead32
            eyebrow="Cách hoạt động"
            id="h-cach"
            title="Mã của quán đến tay khách thế nào"
            lead={
              <>
                Quán không phải tự phát mã. {brand.name} gắn mã của quán cho đúng khách đang đặt xe tới gần&nbsp;quán.
              </>
            }
          />
          <Steps32 items={STEPS} tone="deal" />
        </Wrap>
      </Section32>

      <BizCampaign />
      <BizCost />
      <BizReport />
      <BizRegister />

      <FaqSection32
        title="Câu hỏi của chủ quán"
        intro={`Cần tư vấn trước khi đăng ký? Gọi hoặc gửi thư cho ${brand.name}.`}
        email={brand.company.businessEmail}
        bg="bg"
        items={FAQ}
      />

      {/* Bảng: section này đệm 112px ở mọi độ rộng (không dùng `.sec`). */}
      <section aria-labelledby="h-final" className="py-28">
        <Wrap>
          <FinalCta32
            title={<>Sẵn sàng đưa khách tới&nbsp;quán?</>}
            lead={
              <>
                Đăng ký trên web, {brand.name} duyệt trong 1 ngày làm việc. Cần hỏi thêm:{" "}
                {/* Không gãy dòng giữa số hotline trên điện thoại. */}
                <span className="whitespace-nowrap">{brand.company.hotline}</span> hoặc{" "}
                <span className="whitespace-nowrap">{brand.company.businessEmail}</span>.
              </>
            }
            cta={{ href: BUSINESS_REGISTER_HREF, label: "Đăng ký doanh nghiệp" }}
            secondary={{ href: BUSINESS_PORTAL_HREF, label: "Đã có tài khoản? Đăng nhập" }}
            art="shop"
          />
        </Wrap>
      </section>
    </LandingShell>
  );
}
