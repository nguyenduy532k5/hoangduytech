/**
 * Tracking phía trình duyệt: GTM, GA4, Meta Pixel, TikTok Pixel, Google Ads.
 * Sự kiện phát sinh trước khi script pixel khởi tạo được xếp hàng chờ.
 */
import type { Channel } from "@/lib/contact";

export const TRACKING_IDS = {
  gtm: process.env.NEXT_PUBLIC_GTM_ID,
  ga4: process.env.NEXT_PUBLIC_GA4_ID,
  meta: process.env.NEXT_PUBLIC_META_PIXEL_ID,
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID,
  googleAds: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  googleAdsContactLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL
};

/** Vị trí nút liên hệ gửi kèm sự kiện Contact */
export type Position =
  | "the"
  | "header"
  | "hero"
  | "nut_noi"
  | "thanh_mobile"
  | "cta"
  | "footer"
  | "lien_he"
  | "chinh_sach"
  | "trong";

const ATTRIBUTION_KEYS = ["utm_source", "utm_campaign", "fbclid", "ttclid", "gclid"] as const;
const COOKIE = "vnai_attr";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    ttq?: { track: (...args: unknown[]) => void; page: () => void };
  }
}

export function readAttribution(): Record<string, string> {
  try {
    const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
    return raw ? JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) : {};
  } catch {
    return {};
  }
}

/** Lưu utm / click id vào cookie 30 ngày. Lượt vào mới có tham số thì thay bộ cũ. */
export function captureAttribution(search: string) {
  const params = new URLSearchParams(search);
  const found: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (value) found[key] = value.slice(0, 300);
  }
  if (!Object.keys(found).length) return;
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(found))}; max-age=${60 * 60 * 24 * 30}; path=/; SameSite=Lax`;
}

let ready = false;
const queue: Array<() => void> = [];

function whenReady(send: () => void) {
  if (ready) send();
  else queue.push(send);
}

export function markTrackingReady() {
  ready = true;
  queue.splice(0).forEach((send) => send());
}

function pushDataLayer(event: string, data: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}

export function trackPageView() {
  whenReady(() => {
    pushDataLayer("PageView", { page_path: window.location.pathname });
    // GA4 tự gửi page_view (kể cả khi chuyển trang), không gửi tay để tránh đếm đôi
    window.fbq?.("track", "PageView");
    window.ttq?.page();
  });
}

export function trackViewContent(aiName: string) {
  whenReady(() => {
    pushDataLayer("ViewContent", { ai_name: aiName });
    window.gtag?.("event", "view_item_list", { item_list_name: aiName });
    window.fbq?.("track", "ViewContent", { content_name: aiName, content_category: "ai" });
    window.ttq?.track("ViewContent", { content_name: aiName, content_type: "product_group" });
  });
}

export function trackContact(input: { channel: Channel; position: Position; code?: string | null; name?: string | null }) {
  const data = {
    channel: input.channel,
    position: input.position,
    product_code: input.code ?? "",
    product_name: input.name ?? "",
    ...readAttribution()
  };
  const content = input.code
    ? { content_id: input.code, content_ids: [input.code], content_type: "product" }
    : {};

  whenReady(() => {
    pushDataLayer("Contact", data);
    window.gtag?.("event", "contact", data);
    if (TRACKING_IDS.googleAds && TRACKING_IDS.googleAdsContactLabel) {
      window.gtag?.("event", "conversion", {
        send_to: `${TRACKING_IDS.googleAds}/${TRACKING_IDS.googleAdsContactLabel}`
      });
    }
    window.fbq?.("track", "Contact", { ...data, ...content, content_name: data.product_name });
    window.ttq?.track("Contact", { ...data, ...content, content_name: data.product_name });
  });
}
