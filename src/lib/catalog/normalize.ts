/**
 * Chuẩn hoá dữ liệu từ Supabase. Đọc được cả schema cũ (trước migration v1)
 * để web không vỡ nếu code được deploy trước khi chạy SQL.
 */
import { parseTelegramUsername, parseZaloId } from "@/lib/contact";
import { DEFAULT_SETTINGS } from "@/lib/site/config";
import { applyDiscount } from "@/lib/money";
import type {
  Category,
  FaqItem,
  PlanType,
  Policies,
  Product,
  SiteSettings,
  Stat,
  Testimonial,
  ZaloNumber
} from "@/types/domain";

type Row = Record<string, any>;

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);
const strings = (value: unknown) =>
  list(value)
    .map((item) => String(item).trim())
    .filter(Boolean);
const positive = (value: unknown) => (Number(value) > 0 ? Number(value) : null);

export function normalizeCategory(row: Row): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    logo_url: text(row.logo_url),
    sort_order: row.sort_order ?? 100,
    is_active: row.is_active ?? true,
    created_at: row.created_at
  };
}

function legacyDuration(days: unknown) {
  const n = Number(days);
  if (!(n > 0)) return null;
  if (n === 365) return "1 năm";
  return n % 30 === 0 ? `${n / 30} tháng` : `${n} ngày`;
}

export function normalizeProduct(row: Row): Product {
  const upgraded = "price_from_vnd" in row;
  const discount = Number(row.discount_percent) || 0;
  const legacyPrice = positive(row.price_vnd);
  const planType: PlanType | null = ["private", "shared", "api"].includes(row.plan_type) ? row.plan_type : null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category_id: row.category_id ?? null,
    code: text(row.code),
    plan_type: planType,
    duration_label: upgraded ? text(row.duration_label) : legacyDuration(row.quantity),
    price_from_vnd: upgraded
      ? positive(row.price_from_vnd)
      : legacyPrice
        ? positive(applyDiscount(legacyPrice, discount))
        : null,
    original_price_vnd: upgraded ? positive(row.original_price_vnd) : discount > 0 ? legacyPrice : null,
    highlights: strings(upgraded ? row.highlights : row.features).slice(0, 3),
    badge: text(row.badge),
    warranty: text(row.warranty),
    in_stock: row.in_stock ?? true,
    is_featured: row.is_featured ?? false,
    is_active: row.is_active ?? true,
    sort_order: row.sort_order ?? 100,
    created_at: row.created_at
  };
}

export function normalizeTestimonial(row: Row): Testimonial {
  return {
    id: row.id,
    image_url: row.image_url,
    caption: text(row.caption),
    sort_order: row.sort_order ?? 100,
    is_active: row.is_active ?? true
  };
}

export function normalizeZaloNumbers(value: unknown): ZaloNumber[] {
  return list(value).flatMap((item) => {
    const number = parseZaloId(typeof item === "string" ? item : item?.number);
    if (!number) return [];
    return [{ number, from: text(item?.from) ?? undefined, to: text(item?.to) ?? undefined }];
  });
}

/**
 * @param row     dòng site_settings (null nếu chưa migrate)
 * @param legacy  dòng settings cũ (chỉ dùng khi chưa có site_settings)
 */
export function normalizeSettings(row: Row | null, legacy: Row | null): SiteSettings {
  const source: Row = row ?? {
    zalo_numbers: legacy?.zalo_url ? [legacy.zalo_url] : [],
    telegram_username: legacy?.telegram_url,
    facebook_url: legacy?.facebook_url,
    tiktok_url: legacy?.tiktok_url,
    gifts_html: legacy?.gifts_html
  };
  const d = DEFAULT_SETTINGS;

  let zalo = normalizeZaloNumbers(source.zalo_numbers);
  if (!zalo.length) {
    zalo = normalizeZaloNumbers((process.env.NEXT_PUBLIC_ZALO_NUMBERS ?? "").split(",").filter(Boolean));
  }

  const stats: Stat[] = list(source.stats).filter((s) => text(s?.value) && text(s?.label));
  const faq: FaqItem[] = list(source.faq).filter((f) => text(f?.question) && text(f?.answer));
  const policies = (source.policies ?? {}) as Partial<Policies>;
  const hours = source.support_hours ?? {};

  return {
    zalo_numbers: zalo,
    telegram_username: parseTelegramUsername(
      text(source.telegram_username) ?? process.env.NEXT_PUBLIC_TELEGRAM_USERNAME
    ),
    support_hours: {
      start: text(hours.start) ?? d.support_hours.start,
      end: text(hours.end) ?? d.support_hours.end
    },
    message_template: text(source.message_template) ?? d.message_template,
    message_template_general: text(source.message_template_general) ?? d.message_template_general,
    stats,
    slogan: text(source.slogan) ?? d.slogan,
    hero_title: text(source.hero_title) ?? d.hero_title,
    phone: text(source.phone),
    email: text(source.email),
    facebook_url: text(source.facebook_url),
    tiktok_url: text(source.tiktok_url),
    faq: faq.length ? faq : d.faq,
    policies: {
      warranty: text(policies.warranty) ?? d.policies.warranty,
      refund: text(policies.refund) ?? d.policies.refund,
      payment: text(policies.payment) ?? d.policies.payment,
      privacy: text(policies.privacy) ?? d.policies.privacy
    },
    gifts_html: strings(source.gifts_html)
  };
}
