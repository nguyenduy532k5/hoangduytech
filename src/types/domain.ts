export type PlanType = "private" | "shared" | "api";

export type Category = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  code: string | null;
  plan_type: PlanType | null;
  duration_label: string | null;
  /** null = "Liên hệ để báo giá" */
  price_from_vnd: number | null;
  original_price_vnd: number | null;
  highlights: string[];
  badge: string | null;
  /** Điều kiện bảo hành, vd "30 ngày" */
  warranty: string | null;
  in_stock: boolean;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type ZaloNumber = {
  /** Số điện thoại hoặc ID Zalo OA */
  number: string;
  /** Ca trực "HH:mm" (tuỳ chọn). Bỏ trống = trực cả ngày */
  from?: string;
  to?: string;
};

export type SupportHours = { start: string; end: string };
export type Stat = { value: string; label: string };
export type FaqItem = { question: string; answer: string };
export type Policies = { warranty: string; refund: string; payment: string; privacy: string };

export type SiteSettings = {
  zalo_numbers: ZaloNumber[];
  telegram_username: string | null;
  support_hours: SupportHours;
  message_template: string;
  message_template_general: string;
  stats: Stat[];
  slogan: string;
  hero_title: string;
  phone: string | null;
  email: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  faq: FaqItem[];
  policies: Policies;
  gifts_html: string[];
};

export type Testimonial = {
  id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Order = {
  id: string;
  customer_name: string;
  supporter_name: string | null;
  account_type: string;
  purchase_date: string;
  expiry_date: string;
  price_vnd: number;
  margin_vnd: number;
  notes: string | null;
  created_at: string;
};

export type TimeEntry = {
  id: string;
  staff_user_id: string;
  check_in_at: string;
  check_out_at: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  display_name: string | null;
  created_at: string;
};
