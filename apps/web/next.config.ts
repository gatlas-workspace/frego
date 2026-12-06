import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cho phép chạy song song nhiều bản dev (NEXT_DIST_DIR=.next-a next dev -p 3101).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Dùng chung mã nguồn TypeScript của packages/core.
  transpilePackages: ["@frego/core"],
  // Trang quản lý toàn dữ liệu động; chưa bật Cache Components để giữ mô hình render đơn giản.
  cacheComponents: false,
  experimental: {
    // Ảnh banner quảng cáo tối đa 1 MB (AD_IMAGE_MAX_BYTES) + chữ + phần đầu multipart: mặc định 1 MB không đủ.
    serverActions: { bodySizeLimit: "2mb" },
  },
  // Landing doanh nghiệp từng chạy ở /cho-doanh-nghiep (06/12/2026) trước khi chốt /doanhnghiep.
  async redirects() {
    return [{ source: "/cho-doanh-nghiep", destination: "/doanhnghiep", permanent: true }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
