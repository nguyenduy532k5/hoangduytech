/**
 * Logic liên hệ Zalo / Telegram (thuần, dùng được cả server lẫn client).
 */
import type { SupportHours, ZaloNumber } from "@/types/domain";

export type Channel = "zalo" | "telegram";

export type ContactProduct = {
  name: string;
  code: string | null;
  duration_label: string | null;
};

/** Nhận "0886…", "zalo.me/0886…" hoặc URL đầy đủ */
export function parseZaloId(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const fromUrl = value.match(/zalo\.me\/([^/?#\s]+)/i)?.[1];
  const id = (fromUrl ?? value).replace(/[\s.]/g, "");
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

/** Nhận "@user", "t.me/user" hoặc URL đầy đủ */
export function parseTelegramUsername(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const fromUrl = value.match(/(?:t\.me|telegram\.me)\/([^/?#\s]+)/i)?.[1];
  const username = (fromUrl ?? value).replace(/^@/, "");
  return /^[A-Za-z0-9_]+$/.test(username) ? username : null;
}

export function zaloHref(id: string) {
  return `https://zalo.me/${id}`;
}

export function telegramHref(username: string, message: string) {
  return `https://t.me/${username}?text=${encodeURIComponent(message)}`;
}

function tidy(text: string) {
  return text.replace(/\s+/g, " ").replace(/\s+([,.!?)])/g, "$1").trim();
}

/** Bỏ cả cụm "(mã {ma_goi})" khi gói không có mã */
function dropEmpty(template: string, key: string, value: string) {
  if (value) return template.replaceAll(key, value);
  const escaped = key.replace(/[{}]/g, "\\$&");
  return template.replace(new RegExp(`\\([^()]*${escaped}[^()]*\\)`, "g"), "").replaceAll(key, "");
}

export function buildMessage(
  templates: { product: string; general: string },
  product?: ContactProduct | null,
  aiName?: string | null
) {
  if (!product) {
    return tidy(dropEmpty(templates.general, "{ten_ai}", aiName ?? "AI"));
  }
  const duration = product.duration_label?.trim() ?? "";
  // Tên gói đã chứa thời hạn thì không lặp lại
  const showDuration = duration && !product.name.toLowerCase().includes(duration.toLowerCase());
  let message = templates.product.replaceAll("{ten_goi}", product.name);
  message = dropEmpty(message, "{thoi_han}", showDuration ? duration : "");
  message = dropEmpty(message, "{ma_goi}", product.code?.trim() ?? "");
  return tidy(message);
}

function toMinutes(value: string | undefined) {
  const match = value?.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Phút trong ngày theo giờ Việt Nam (UTC+7, không đổi giờ mùa) */
export function vietnamMinutes(date = new Date()) {
  return (date.getUTCHours() * 60 + date.getUTCMinutes() + 7 * 60) % (24 * 60);
}

export function isWithin(from: string | undefined, to: string | undefined, minutes: number) {
  const start = toMinutes(from);
  const end = toMinutes(to);
  if (start === null || end === null || start === end) return true;
  // Ca qua đêm, vd 18:00 -> 02:00
  return start < end ? minutes >= start && minutes < end : minutes >= start || minutes < end;
}

/** Ưu tiên số đang trong ca; nhiều số cùng ca thì chia đều theo `seed` (0..1) */
export function pickZaloNumber(numbers: ZaloNumber[], minutes: number, seed: number) {
  if (numbers.length === 0) return null;
  const onDuty = numbers.filter((n) => isWithin(n.from, n.to, minutes));
  const pool = onDuty.length ? onDuty : numbers;
  return pool[Math.min(pool.length - 1, Math.floor(seed * pool.length))].number;
}

function clock(value: string) {
  const total = toMinutes(value);
  if (total === null) return value;
  const m = total % 60;
  return `${Math.floor(total / 60)}:${String(m).padStart(2, "0")}`;
}

export function formatHours(hours: SupportHours) {
  return `${clock(hours.start)} – ${clock(hours.end)} hằng ngày`;
}

export function offHoursNotice(hours: SupportHours) {
  const total = toMinutes(hours.start) ?? 8 * 60;
  const h = Math.floor(total / 60);
  const m = total % 60;
  const label = `${h}h${m ? String(m).padStart(2, "0") : ""}${h < 11 ? " sáng" : ""}`;
  return `Shop sẽ trả lời từ ${label}`;
}
