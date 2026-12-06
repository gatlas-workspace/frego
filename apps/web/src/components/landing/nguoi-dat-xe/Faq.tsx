import { brand, formatVnd } from "@frego/core";
import { FaqSection32, type Faq32Item } from "@/components/landing/v32";

const ITEMS: Faq32Item[] = [
  {
    q: `${brand.name} có thu phí người đặt xe không?`,
    a: <>Không. {brand.name} miễn phí cho người đặt xe. Quán tài trợ trả tiền cho mã của&nbsp;quán.</>,
  },
  {
    q: `${brand.name} có đặt xe giúp tôi không?`,
    a: <>Không. {brand.name} tìm mã và so giá. Bạn đặt xe trong app Grab, Be hoặc Green SM như&nbsp;thường.</>,
  },
  {
    q: `Giá trên ${brand.name} có chính xác không?`,
    a: (
      <>
        Đó là giá ước tính sau voucher. {brand.name} chỉ ước tính khi khu vực có đủ {brand.minReportsToEnableEstimate}{" "}
        lượt báo giá. Giá cuối cùng do app hãng hiển&nbsp;thị.
      </>
    ),
  },
  {
    q: "Mã không dùng được thì sao?",
    a: `Bấm báo lỗi ngay trên mã. Mã bị ${brand.autoHideReportThreshold} lượt báo lỗi trong 24 giờ sẽ tự ẩn.`,
  },
  {
    q: `Quà ${brand.welcomeCode} nhận thế nào?`,
    a: (
      <>
        Đăng nhập lần đầu để nhận mã giảm {formatVnd(brand.welcomeAmount)}. Quà có {brand.welcomeQuota} suất, hết suất
        thì&nbsp;dừng.
      </>
    ),
  },
  {
    q: "Khi nào có app trên App Store, Google Play?",
    a: <>Sắp có. Hiện bạn dùng được ngay trên trình duyệt và thêm vào màn hình chính để mở nhanh như&nbsp;app.</>,
  },
  {
    q: "Đang mở link trong Zalo hoặc Facebook?",
    a: <>Bấm nút ba chấm ở góc trên, chọn Mở bằng trình duyệt để đăng nhập và chép mã dễ&nbsp;hơn.</>,
  },
  {
    q: `${brand.name} có phải của Grab, Be hay Green SM không?`,
    a: <>Không. {brand.name} là ứng dụng độc lập, không thuộc Grab, Be hay Green&nbsp;SM.</>,
  },
];

/** `#cau-hoi`: 8 câu hỏi của người đặt xe, liên hệ hotline + thư hỗ trợ. */
export function Faq() {
  return (
    <FaqSection32
      title="Câu hỏi thường gặp"
      intro={`Chưa thấy câu bạn cần? Gọi hoặc gửi thư cho ${brand.name}.`}
      email={brand.company.supportEmail}
      items={ITEMS}
    />
  );
}
