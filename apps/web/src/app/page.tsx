import type { Metadata } from "next";
import { brand } from "@frego/core";
import { LandingJsonLd } from "@/components/landing/JsonLd";
import { LandingShell } from "@/components/landing/LandingShell";
import { BusinessBand } from "@/components/landing/nguoi-dat-xe/BusinessBand";
import { CodeSources } from "@/components/landing/nguoi-dat-xe/CodeSources";
import { Faq } from "@/components/landing/nguoi-dat-xe/Faq";
import { FinalCta } from "@/components/landing/nguoi-dat-xe/FinalCta";
import { Hero } from "@/components/landing/nguoi-dat-xe/Hero";
import { HowItWorks } from "@/components/landing/nguoi-dat-xe/HowItWorks";
import { Promises } from "@/components/landing/nguoi-dat-xe/Promises";
import { Rewards } from "@/components/landing/nguoi-dat-xe/Rewards";
import { Sponsored } from "@/components/landing/nguoi-dat-xe/Sponsored";

const TITLE = `${brand.name} – Voucher đặt xe, so giá sau khi trừ mã`;
const DESCRIPTION = `${brand.shortPitch} ${brand.name} miễn phí cho người đặt xe ở TP.HCM, dùng ngay trên trình duyệt.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: brand.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-frego.png", width: 1200, height: 630, alt: `${brand.name}: gắn voucher trước, so giá sau` }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-frego.png"],
  },
};

/** Landing người đặt xe v3.2 (bảng V32-Landing.dc.html). Thứ tự mục như bảng. */
export default function Page() {
  return (
    <LandingShell>
      <LandingJsonLd description={DESCRIPTION} />
      <Hero />
      <Sponsored />
      <CodeSources />
      <HowItWorks />
      <Rewards />
      <Promises />
      <BusinessBand />
      <Faq />
      <FinalCta />
    </LandingShell>
  );
}
