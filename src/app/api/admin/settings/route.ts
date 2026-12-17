import { NextResponse } from "next/server";
import { dbError, field, InputError, pick, publishChanges, readBody, staffRoute } from "@/lib/admin/api";
import { parseTelegramUsername, parseZaloId } from "@/lib/contact";
import { normalizeFacebookUrl, normalizeTiktokUrl } from "@/lib/socialLinks";
import { getSupabaseServiceClient } from "@/lib/supabase/serviceClient";

const TIME = /^([01]?\d|2[0-3]):[0-5]\d$/;

function time(value: unknown, label: string) {
  const result = String(value ?? "").trim();
  if (!TIME.test(result)) throw new InputError(`${label} phải theo dạng HH:mm, ví dụ 08:00`);
  return result;
}

function array(value: unknown, label: string): any[] {
  if (!Array.isArray(value)) throw new InputError(`${label} không hợp lệ`);
  return value;
}

/** Danh sách cặp { a, b }: bỏ dòng trống, báo lỗi dòng thiếu một nửa */
function pairs(a: string, b: string, label: string) {
  return (value: unknown) =>
    array(value, label).flatMap((item) => {
      const first = String(item?.[a] ?? "").trim();
      const second = String(item?.[b] ?? "").trim();
      if (!first && !second) return [];
      if (!first || !second) throw new InputError(`${label}: mỗi dòng cần đủ 2 ô`);
      return [{ [a]: first, [b]: second }];
    });
}

const schema = {
  zalo_numbers: (value: unknown) =>
    array(value, "Số Zalo").flatMap((item) => {
      if (!String(item?.number ?? "").trim()) return [];
      const number = parseZaloId(String(item.number));
      if (!number) throw new InputError(`Số Zalo không hợp lệ: ${item.number}`);
      const from = String(item.from ?? "").trim();
      const to = String(item.to ?? "").trim();
      if (!from && !to) return [{ number }];
      return [{ number, from: time(from, "Giờ bắt đầu ca"), to: time(to, "Giờ kết thúc ca") }];
    }),
  telegram_username: (value: unknown) => {
    if (!String(value ?? "").trim()) return null;
    const username = parseTelegramUsername(String(value));
    if (!username) throw new InputError("Username Telegram không hợp lệ");
    return username;
  },
  support_hours: (value: any) => ({
    start: time(value?.start, "Giờ mở"),
    end: time(value?.end, "Giờ đóng")
  }),
  message_template: field.text,
  message_template_general: field.text,
  stats: pairs("value", "label", "Số liệu"),
  slogan: field.text,
  hero_title: field.text,
  phone: field.text,
  email: field.text,
  facebook_url: (value: unknown) => normalizeFacebookUrl(String(value ?? "")),
  tiktok_url: (value: unknown) => normalizeTiktokUrl(String(value ?? "")),
  faq: pairs("question", "answer", "Câu hỏi thường gặp"),
  policies: (value: any) => ({
    warranty: String(value?.warranty ?? "").trim(),
    refund: String(value?.refund ?? "").trim(),
    payment: String(value?.payment ?? "").trim(),
    privacy: String(value?.privacy ?? "").trim()
  }),
  gifts_html: (value: unknown) =>
    array(value, "Quà tặng")
      .map((item) => String(item).trim())
      .filter(Boolean)
};

export const GET = staffRoute(async () => {
  const { data, error } = await getSupabaseServiceClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) return dbError(error);
  return NextResponse.json({ data });
});

export const POST = staffRoute(async (req) => {
  const values = pick(await readBody(req), schema);
  const { error } = await getSupabaseServiceClient()
    .from("site_settings")
    .upsert({ id: 1, ...values }, { onConflict: "id" });
  if (error) return dbError(error);
  publishChanges();
  return NextResponse.json({ ok: true });
});
