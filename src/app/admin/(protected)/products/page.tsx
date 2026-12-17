"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Check, Field, fieldClass, Notice, RowActions, TextArea, useContentTable } from "@/components/admin/ui";
import { formatPrice, PLAN_LABELS } from "@/lib/catalog/format";
import { normalizeProduct } from "@/lib/catalog/normalize";
import { slugify } from "@/lib/slug";
import { adminListCategories } from "@/lib/supabase/adminQueries";
import type { Category, Product } from "@/types/domain";
import { useEffect, useState } from "react";

const EMPTY = {
  id: "",
  name: "",
  slug: "",
  category_id: "",
  code: "",
  plan_type: "",
  duration_label: "1 tháng",
  price_from_vnd: "",
  original_price_vnd: "",
  highlights: "",
  badge: "",
  warranty: "",
  in_stock: true,
  is_featured: false,
  is_active: true
};
type Form = typeof EMPTY;

const digits = (value: string) => value.replace(/\D/g, "");

export default function Page() {
  const table = useContentTable<Product>("products");
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [q, setQ] = useState("");

  useEffect(() => {
    adminListCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const needle = q.trim().toLowerCase();
  const visible = needle
    ? table.rows.filter((p) => `${p.name} ${p.code ?? ""}`.toLowerCase().includes(needle))
    : table.rows;

  function startEdit(row: Product) {
    const p = normalizeProduct(row);
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category_id: p.category_id ?? "",
      code: p.code ?? "",
      plan_type: p.plan_type ?? "",
      duration_label: p.duration_label ?? "",
      price_from_vnd: p.price_from_vnd ? String(p.price_from_vnd) : "",
      original_price_vnd: p.original_price_vnd ? String(p.original_price_vnd) : "",
      highlights: p.highlights.join("\n"),
      badge: p.badge ?? "",
      warranty: p.warranty ?? "",
      in_stock: p.in_stock,
      is_featured: p.is_featured,
      is_active: p.is_active
    });
  }

  function autoSlug() {
    const base = slugify(`${form.name} ${form.code || form.duration_label}`);
    const taken = new Set(table.rows.map((p) => p.slug));
    let slug = base;
    for (let i = 2; taken.has(slug); i += 1) slug = `${base}-${i}`;
    return slug;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const { id, highlights, ...values } = form;
    const ok = await table.save({
      ...values,
      id: id || undefined,
      slug: form.slug || autoSlug(),
      highlights: highlights.split("\n"),
      sort_order: id ? undefined : table.nextSortOrder
    });
    if (ok) setForm(EMPTY);
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h1 className="text-lg font-semibold text-zinc-50">Sản phẩm</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Để trống “Giá từ” thì web hiện “Liên hệ để báo giá”. Sản phẩm đánh dấu “Nổi bật” được hiện ở trang chủ.
        </p>
      </Card>

      <Notice error={table.error} success={table.success} />

      <div className="grid gap-4 xl:grid-cols-[1fr_380px] xl:items-start">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-50">Danh sách ({table.rows.length})</div>
            <div className="flex gap-2">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm…" aria-label="Tìm" className="w-48" />
              <Button variant="outline" onClick={() => setForm(EMPTY)}>
                + Thêm mới
              </Button>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {table.loading ? (
              <div className="flex items-center gap-2 text-sm text-zinc-300">
                <Spinner /> Đang tải…
              </div>
            ) : visible.length === 0 ? (
              <div className="text-sm text-zinc-300">Chưa có sản phẩm.</div>
            ) : (
              visible.map((row, index) => {
                const p = normalizeProduct(row);
                const category = categories.find((c) => c.id === p.category_id)?.name ?? "Chưa gán AI";
                return (
                  <div
                    key={p.id}
                    data-testid="admin-row"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <div className={p.is_active ? "min-w-0" : "min-w-0 opacity-50"}>
                      <div className="truncate text-sm font-semibold text-zinc-100">{p.name}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Badge>{category}</Badge>
                        {p.code ? <Badge>{p.code}</Badge> : null}
                        <Badge>
                          {p.price_from_vnd ? `Từ ${formatPrice(p.price_from_vnd)}` : "Liên hệ để báo giá"}
                        </Badge>
                        {p.is_featured ? (
                          <Badge className="border-gold-400/30 bg-gold-400/10 text-gold-200">Nổi bật</Badge>
                        ) : null}
                        {!p.in_stock ? <Badge className="border-red-400/30 bg-red-400/10 text-red-200">Hết hàng</Badge> : null}
                        {!p.is_active ? <Badge>Đang ẩn</Badge> : null}
                      </div>
                    </div>
                    <RowActions
                      active={p.is_active}
                      busy={table.busy}
                      first={index === 0}
                      last={index === visible.length - 1}
                      canSort={!needle}
                      onMove={(step) => table.move(p.id, step)}
                      onToggle={() => void table.toggle(p)}
                      onEdit={() => startEdit(row)}
                      onDelete={() => {
                        if (confirm(`Xóa sản phẩm "${p.name}"?`)) void table.remove(p.id);
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-zinc-50">{form.id ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <Field label="Tên gói *">
              <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="ChatGPT Plus" />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="AI">
                <select
                  aria-label="AI"
                  value={form.category_id}
                  onChange={(e) => set("category_id", e.target.value)}
                  className={`${fieldClass} h-10`}
                >
                  <option value="">(Không)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Mã gói">
                <Input value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} placeholder="CGP-1M" />
              </Field>
              <Field label="Loại gói">
                <select
                  aria-label="Loại gói"
                  value={form.plan_type}
                  onChange={(e) => set("plan_type", e.target.value)}
                  className={`${fieldClass} h-10`}
                >
                  <option value="">(Không ghi)</option>
                  {Object.entries(PLAN_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Thời hạn">
                <Input value={form.duration_label} onChange={(e) => set("duration_label", e.target.value)} placeholder="1 tháng" />
              </Field>
              <Field label="Giá từ (VND)">
                <Input
                  inputMode="numeric"
                  value={form.price_from_vnd}
                  onChange={(e) => set("price_from_vnd", digits(e.target.value))}
                  placeholder="89000"
                />
              </Field>
              <Field label="Giá hãng (gạch ngang)">
                <Input
                  inputMode="numeric"
                  value={form.original_price_vnd}
                  onChange={(e) => set("original_price_vnd", digits(e.target.value))}
                  placeholder="500000"
                />
              </Field>
            </div>
            <Field label="Quyền lợi (mỗi dòng 1 ý, tối đa 3)">
              <TextArea value={form.highlights} onChange={(e) => set("highlights", e.target.value)} />
            </Field>
            <Field label="Nhãn nổi bật">
              <Input value={form.badge} onChange={(e) => set("badge", e.target.value)} placeholder="Bán chạy" />
            </Field>
            <Field label="Bảo hành">
              <Input value={form.warranty} onChange={(e) => set("warranty", e.target.value)} placeholder="Bảo hành 30 ngày" />
            </Field>
            <div className="flex flex-wrap gap-6">
              <Check label="Còn hàng" checked={form.in_stock} onChange={(v) => set("in_stock", v)} />
              <Check label="Nổi bật" checked={form.is_featured} onChange={(v) => set("is_featured", v)} />
              <Check label="Hiện trên web" checked={form.is_active} onChange={(v) => set("is_active", v)} />
            </div>
            <Notice error={table.error} />
            <Button className="w-full" type="submit" disabled={!form.name.trim() || table.busy}>
              {table.busy ? (
                <>
                  <Spinner /> Đang lưu…
                </>
              ) : (
                "Lưu"
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
