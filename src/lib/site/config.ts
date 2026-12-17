/**
 * Cấu hình dùng chung của web. Mọi tên thương hiệu, slogan, nội dung mặc định nằm ở đây.
 * Nội dung trong DEFAULT_SETTINGS chỉ dùng khi admin chưa nhập (bảng site_settings).
 */
import type { SiteSettings } from "@/types/domain";

export const BRAND = "Hoàng Duy Tech";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_DESCRIPTION =
  "Gói tài khoản AI bản PRO: ChatGPT, Claude, Gemini… Xem giá, nhắn Zalo hoặc Telegram để được báo giá và hỗ trợ cài đặt.";

export const HERO_SUBTITLE = "Nhắn Zalo hoặc Telegram để được báo giá và hỗ trợ cài đặt tận nơi";

export const BUY_STEPS = [
  { title: "Chọn gói", text: "Xem giá và quyền lợi từng gói, lọc theo AI bạn cần." },
  { title: "Nhắn Zalo / Telegram", text: "Bấm liên hệ, tin nhắn kèm tên gói được chuẩn bị sẵn." },
  { title: "Nhận báo giá và kích hoạt", text: "Staff báo giá và hỗ trợ bạn kích hoạt tài khoản." }
];

export const COMMITMENTS = [
  { icon: "shield", title: "Bảo hành", text: "Thời hạn và điều kiện bảo hành được xác nhận theo từng gói." },
  { icon: "wrench", title: "Hỗ trợ cài đặt", text: "Shop hướng dẫn kích hoạt và cài đặt khi bạn cần." },
  { icon: "user", title: "Người thật trả lời", text: "Staff trực tiếp tư vấn trong khung chat." },
  { icon: "receipt", title: "Báo giá rõ ràng", text: "Bạn biết giá và điều kiện trước khi quyết định." }
] as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  zalo_numbers: [],
  telegram_username: null,
  support_hours: { start: "08:00", end: "23:00" },
  message_template: "Chào shop, mình muốn hỏi gói {ten_goi} {thoi_han} (mã {ma_goi})",
  message_template_general: "Chào shop, mình muốn được tư vấn gói {ten_ai}",
  stats: [],
  slogan: "Mọi công cụ AI, trong một chạm",
  hero_title: "ChatGPT, Claude, Gemini bản PRO",
  phone: null,
  email: null,
  facebook_url: null,
  tiktok_url: null,
  faq: [
    {
      question: "Tài khoản dùng riêng hay dùng chung?",
      answer:
        "Tuỳ từng gói: tài khoản riêng, dùng chung hoặc API. Hãy xem nhãn trên thẻ sản phẩm hoặc nhắn shop để xác nhận trước khi mua."
    },
    {
      question: "Giá “Từ …” nghĩa là gì?",
      answer:
        "Đó là mức giá khởi điểm của gói. Giá cụ thể theo thời hạn và loại tài khoản được staff báo trong khung chat."
    },
    {
      question: "Bảo hành thế nào?",
      answer: "Điều kiện bảo hành được ghi tại trang Chính sách và xác nhận theo từng gói khi báo giá."
    },
    {
      question: "Thanh toán ra sao?",
      answer: "Xem mục Thanh toán tại trang Chính sách. Website không thu tiền trực tuyến."
    },
    {
      question: "Bao lâu thì có tài khoản?",
      answer: "Thời gian tuỳ loại gói. Staff sẽ báo cụ thể cùng lúc báo giá."
    },
    {
      question: "Liên hệ báo giá như thế nào?",
      answer:
        "Bấm “Liên hệ báo giá” trên gói bạn chọn, chọn Zalo hoặc Telegram rồi gửi tin nhắn đã được chuẩn bị sẵn."
    },
    {
      question: "Shop trả lời vào giờ nào?",
      answer: "Shop trực {gio_truc}. Ngoài giờ bạn vẫn nhắn được, shop trả lời khi vào ca."
    }
  ],
  policies: {
    warranty:
      "Mỗi gói có thời hạn và điều kiện bảo hành riêng. Staff xác nhận cụ thể trong khung chat trước khi bạn thanh toán.\nKhi cần bảo hành, nhắn shop kèm tên gói (hoặc mã gói) và thời điểm mua.",
    refund:
      "Điều kiện hoàn tiền được shop xác nhận cùng báo giá, trước khi bạn thanh toán.\nNếu gặp sự cố, nhắn shop kèm mô tả lỗi và ảnh chụp màn hình để được xử lý.",
    payment: "Phương thức và thời điểm thanh toán được shop xác nhận trong khung chat cùng báo giá.",
    privacy:
      "Shop chỉ dùng thông tin bạn gửi trong khung chat để tư vấn, hỗ trợ và bảo hành.\nWebsite dùng cookie và công cụ đo lường (Google, Meta, TikTok) để ghi nhận lượt xem, lượt bấm liên hệ và nguồn quảng cáo."
  },
  gifts_html: []
};
