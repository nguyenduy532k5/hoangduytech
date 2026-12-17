"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Check, Field, Notice, RowActions, useContentTable } from "@/components/admin/ui";
import { AiLogo } from "@/components/products/AiLogo";
import { slugify } from "@/lib/slug";
import { uploadImage } from "@/lib/supabase/storage";
import type { Category } from "@/types/domain";
import { useState } from "react";

const EMPTY = { id: "", name: "", slug: "", logo_url: "", is_active: true };

export default function Page() {
  const table = useContentTable<Category>("categories");
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { publicUrl } = await uploadImage(file, "logos");
      setForm((f) => ({ ...f, logo_url: publicUrl }));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload thất bại");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const { id, ...values } = form;
    const ok = await table.save({
      ...values,
      id: id || undefined,
      sort_order: id ? undefined : table.nextSortOrder
    });
    if (ok) setForm(EMPTY);
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h1 className="text-lg font-semibold text-zinc-50">AI (danh mục)</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Mỗi AI là một tab lọc và một trang riêng <code>/san-pham/&lt;slug&gt;</code> để chạy quảng cáo. Ẩn AI thì
          các gói của AI đó cũng ẩn.
        </p>
      </Card>

      <Notice error={table.error} success={table.success} />

      <div className="grid gap-4 xl:grid-cols-[1fr_360px] xl:items-start">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-50">Danh sách</div>
            <Button variant="outline" onClick={() => setForm(EMPTY)}>
              + Thêm mới
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {table.loading ? (
              <div className="flex items-center gap-2 text-sm text-zinc-300">
                <Spinner /> Đang tải…
              </div>
            ) : table.rows.length === 0 ? (
              <div className="text-sm text-zinc-300">Chưa có AI nào.</div>
            ) : (
              table.rows.map((c, index) => {
                const active = c.is_active ?? true;
                return (
                  <div
                    key={c.id}
                    data-testid="admin-row"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <div className={active ? "flex min-w-0 items-center gap-3" : "flex min-w-0 items-center gap-3 opacity-50"}>
                      <AiLogo name={c.name} slug={c.slug} logoUrl={c.logo_url} size={32} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-zinc-100">{c.name}</div>
                        <div className="truncate text-xs text-zinc-400">
                          {c.slug}
                          {active ? "" : " · đang ẩn"}
                        </div>
                      </div>
                    </div>
                    <RowActions
                      active={active}
                      busy={table.busy}
                      first={index === 0}
                      last={index === table.rows.length - 1}
                      canSort
                      onMove={(step) => table.move(c.id, step)}
                      onToggle={() => void table.toggle(c)}
                      onEdit={() =>
                        setForm({ id: c.id, name: c.name, slug: c.slug, logo_url: c.logo_url ?? "", is_active: active })
                      }
                      onDelete={() => {
                        if (confirm(`Xóa "${c.name}"? Các gói thuộc AI này sẽ không còn danh mục.`)) {
                          void table.remove(c.id);
                        }
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-zinc-50">{form.id ? "Sửa AI" : "Thêm AI"}</h2>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <Field label="Tên *">
              <Input
                required
                value={form.name}
                placeholder="ChatGPT"
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({ ...f, name, slug: f.id ? f.slug : slugify(name) }));
                }}
              />
            </Field>
            <Field label="Slug (đường dẫn) *" hint="Đổi slug sẽ làm hỏng link quảng cáo cũ.">
              <Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} />
            </Field>
            <Field label="Logo (nên dùng SVG)">
              <Input type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" onChange={(e) => void onFile(e.target.files?.[0])} />
            </Field>
            <Field label="Logo URL">
              <Input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
            </Field>
            <Check label="Hiện trên web" checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} />
            <Notice error={uploadError ?? table.error} />
            <Button className="w-full" type="submit" disabled={!form.name.trim() || table.busy || uploading}>
              {table.busy || uploading ? (
                <>
                  <Spinner /> Đang xử lý…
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
