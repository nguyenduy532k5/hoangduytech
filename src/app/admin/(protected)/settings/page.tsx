"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Notice, TextArea } from "@/components/admin/ui";
import { normalizeSettings } from "@/lib/catalog/normalize";
import { adminGetSettings, adminUpdateSettings } from "@/lib/supabase/adminQueries";
import type { SiteSettings } from "@/types/domain";
import { useEffect, useState } from "react";

type Form = Omit<SiteSettings, "gifts_html" | "telegram_username" | "phone" | "email" | "facebook_url" | "tiktok_url"> & {
  telegram_username: string;
  phone: string;
  email: string;
  facebook_url: string;
  tiktok_url: string;
  gifts: string;
};

function toForm(row: Record<string, unknown> | null): Form {
  // normalizeSettings điền sẵn nội dung mặc định cho các ô admin chưa nhập
  const s = normalizeSettings(row ?? {}, null);
  return {
    ...s,
    zalo_numbers: s.zalo_numbers.length ? s.zalo_numbers : [{ number: "" }],
    telegram_username: s.telegram_username ?? "",
    phone: s.phone ?? "",
    email: s.email ?? "",
    facebook_url: s.facebook_url ?? "",
    tiktok_url: s.tiktok_url ?? "",
    gifts: JSON.stringify(s.gifts_html, null, 2)
  };
}

const POLICY_FIELDS = [
  { key: "warranty", label: "Bảo hành" },
  { key: "refund", label: "Hoàn tiền" },
  { key: "payment", label: "Thanh toán (chỉ ghi ở đây, nơi khác dẫn link)" },
  { key: "privacy", label: "Bảo mật" }
] as const;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold text-zinc-50">{title}</h2>
      {hint ? <p className="mt-1 text-xs text-zinc-400">{hint}</p> : null}
      <div className="mt-4 space-y-3">{children}</div>
    </Card>
  );
}

export default function Page() {
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    adminGetSettings()
      .then((row) => setForm(toForm(row)))
      .catch((e) => setError(e instanceof Error ? e.message : "Không tải được dữ liệu"));
  }, []);

  if (!form) {
    return error ? (
      <Notice error={error} />
    ) : (
      <div className="flex items-center gap-2 text-sm text-zinc-300">
        <Spinner /> Đang tải…
      </div>
    );
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => (f ? { ...f, [key]: value } : f));

  function updateItem<K extends "zalo_numbers" | "stats" | "faq">(key: K, index: number, patch: object) {
    set(key, form![key].map((item, i) => (i === index ? { ...item, ...patch } : item)) as Form[K]);
  }

  function removeItem<K extends "zalo_numbers" | "stats" | "faq">(key: K, index: number) {
    set(key, form![key].filter((_, i) => i !== index) as Form[K]);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const { gifts, ...values } = form!;
    let giftList: unknown;
    try {
      giftList = JSON.parse(gifts.trim() || "[]");
      if (!Array.isArray(giftList)) throw new Error();
    } catch {
      setError('Quà tặng phải là JSON array, ví dụ: ["<p>...</p>"]');
      return;
    }

    setSaving(true);
    try {
      await adminUpdateSettings({ ...values, gifts_html: giftList });
      setForm(toForm(await adminGetSettings()));
      setSuccess("Đã lưu. Web đã được cập nhật.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Card className="p-5">
        <h1 className="text-lg font-semibold text-zinc-50">Cài đặt web</h1>
        <p className="mt-2 text-sm text-zinc-300">Đổi số Zalo, Telegram, giờ trực và nội dung web ở một chỗ.</p>
      </Card>

      <Section
        title="Số Zalo"
        hint="Nhiều số: khách được chia đều giữa các số đang trong ca. Bỏ trống giờ = trực cả ngày."
      >
        {form.zalo_numbers.map((item, i) => (
          <div key={i} className="grid grid-cols-[1fr_90px_90px_auto] gap-2">
            <Input aria-label={`Số Zalo ${i + 1}`} placeholder="Số điện thoại / ID Zalo OA" value={item.number} onChange={(e) => updateItem("zalo_numbers", i, { number: e.target.value })} />
            <Input aria-label="Ca từ" placeholder="08:00" value={item.from ?? ""} onChange={(e) => updateItem("zalo_numbers", i, { from: e.target.value })} />
            <Input aria-label="Ca đến" placeholder="15:00" value={item.to ?? ""} onChange={(e) => updateItem("zalo_numbers", i, { to: e.target.value })} />
            <Button type="button" variant="outline" aria-label="Xoá số" onClick={() => removeItem("zalo_numbers", i)}>
              ✕
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => set("zalo_numbers", [...form.zalo_numbers, { number: "" }])}>
          + Thêm số Zalo
        </Button>
      </Section>

      <Section title="Telegram và giờ trực">
        <Field label="Username Telegram">
          <Input value={form.telegram_username} onChange={(e) => set("telegram_username", e.target.value)} placeholder="hoangduytech" />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Giờ bắt đầu trực">
            <Input value={form.support_hours.start} onChange={(e) => set("support_hours", { ...form.support_hours, start: e.target.value })} placeholder="08:00" />
          </Field>
          <Field label="Giờ kết thúc">
            <Input value={form.support_hours.end} onChange={(e) => set("support_hours", { ...form.support_hours, end: e.target.value })} placeholder="23:00" />
          </Field>
        </div>
      </Section>

      <Section title="Tin nhắn mẫu" hint="Biến dùng được: {ten_goi}, {thoi_han}, {ma_goi}; tin chung dùng {ten_ai}.">
        <Field label="Khi khách bấm trên một gói">
          <TextArea value={form.message_template} onChange={(e) => set("message_template", e.target.value)} />
        </Field>
        <Field label="Khi khách bấm nút liên hệ chung">
          <TextArea value={form.message_template_general} onChange={(e) => set("message_template_general", e.target.value)} />
        </Field>
      </Section>

      <Section title="Nội dung trang chủ">
        <Field label="Tiêu đề lớn" hint="Web tự thêm “— chỉ từ …/tháng” khi có gói 1 tháng công khai giá.">
          <Input value={form.hero_title} onChange={(e) => set("hero_title", e.target.value)} />
        </Field>
        <Field label="Slogan">
          <Input value={form.slogan} onChange={(e) => set("slogan", e.target.value)} />
        </Field>
      </Section>

      <Section title="Số liệu hiển thị" hint="Chỉ nhập số thật. Để trống thì web ẩn mục này.">
        {form.stats.map((item, i) => (
          <div key={i} className="grid grid-cols-[120px_1fr_auto] gap-2">
            <Input aria-label="Số liệu" placeholder="500+" value={item.value} onChange={(e) => updateItem("stats", i, { value: e.target.value })} />
            <Input aria-label="Mô tả số liệu" placeholder="khách đã mua" value={item.label} onChange={(e) => updateItem("stats", i, { label: e.target.value })} />
            <Button type="button" variant="outline" aria-label="Xoá số liệu" onClick={() => removeItem("stats", i)}>
              ✕
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => set("stats", [...form.stats, { value: "", label: "" }])}>
          + Thêm số liệu
        </Button>
      </Section>

      <Section title="Liên hệ khác và mạng xã hội">
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Số điện thoại">
            <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="Email">
            <Input value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label="Facebook">
            <Input value={form.facebook_url} onChange={(e) => set("facebook_url", e.target.value)} />
          </Field>
          <Field label="TikTok">
            <Input value={form.tiktok_url} onChange={(e) => set("tiktok_url", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Câu hỏi thường gặp" hint="Dùng {gio_truc} để chèn giờ trực.">
        {form.faq.map((item, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-white/10 p-3">
            <div className="flex gap-2">
              <Input aria-label={`Câu hỏi ${i + 1}`} value={item.question} onChange={(e) => updateItem("faq", i, { question: e.target.value })} />
              <Button type="button" variant="outline" aria-label="Xoá câu hỏi" onClick={() => removeItem("faq", i)}>
                ✕
              </Button>
            </div>
            <TextArea aria-label={`Trả lời ${i + 1}`} value={item.answer} onChange={(e) => updateItem("faq", i, { answer: e.target.value })} />
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => set("faq", [...form.faq, { question: "", answer: "" }])}>
          + Thêm câu hỏi
        </Button>
      </Section>

      <Section title="Trang Chính sách">
        {POLICY_FIELDS.map(({ key, label }) => (
          <Field key={key} label={label}>
            <TextArea value={form.policies[key]} onChange={(e) => set("policies", { ...form.policies, [key]: e.target.value })} />
          </Field>
        ))}
      </Section>

      <Section title="Quà tặng (JSON HTML)" hint="Mỗi phần tử là 1 chuỗi HTML. Để [] thì ẩn hộp quà.">
        <TextArea aria-label="Quà tặng" value={form.gifts} onChange={(e) => set("gifts", e.target.value)} />
      </Section>

      <div className="sticky bottom-0 space-y-2 rounded-xl border border-white/10 bg-black/90 p-3 backdrop-blur">
        <Notice error={error} success={success} />
        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Spinner /> Đang lưu…
            </>
          ) : (
            "Lưu cài đặt"
          )}
        </Button>
      </div>
    </form>
  );
}
