"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Check, Field, Notice, RowActions, useContentTable } from "@/components/admin/ui";
import { uploadImage } from "@/lib/supabase/storage";
import type { Testimonial } from "@/types/domain";
import { useState } from "react";

const EMPTY = { id: "", image_url: "", caption: "", is_active: true };

export default function Page() {
  const table = useContentTable<Testimonial>("testimonials");
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { publicUrl } = await uploadImage(file, "testimonials");
      setForm((f) => ({ ...f, image_url: publicUrl }));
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
        <h1 className="text-lg font-semibold text-zinc-50">Ảnh phản hồi</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Ảnh chụp tin nhắn thật của khách (Zalo, Facebook). Che tên, số điện thoại và ảnh đại diện trước khi tải lên.
        </p>
      </Card>

      <Notice error={table.error} success={table.success} />

      <div className="grid gap-4 xl:grid-cols-[1fr_360px] xl:items-start">
        <Card className="p-5">
          <div className="space-y-2">
            {table.loading ? (
              <div className="flex items-center gap-2 text-sm text-zinc-300">
                <Spinner /> Đang tải…
              </div>
            ) : table.rows.length === 0 ? (
              <div className="text-sm text-zinc-300">Chưa có ảnh. Web sẽ ẩn mục phản hồi.</div>
            ) : (
              table.rows.map((t, index) => (
                <div
                  key={t.id}
                  data-testid="admin-row"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                >
                  <div className={t.is_active ? "flex min-w-0 items-center gap-3" : "flex min-w-0 items-center gap-3 opacity-50"}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.image_url} alt="" className="h-16 w-12 rounded object-cover" />
                    <div className="truncate text-sm text-zinc-200">{t.caption || "(không chú thích)"}</div>
                  </div>
                  <RowActions
                    active={t.is_active}
                    busy={table.busy}
                    first={index === 0}
                    last={index === table.rows.length - 1}
                    canSort
                    onMove={(step) => table.move(t.id, step)}
                    onToggle={() => void table.toggle(t)}
                    onEdit={() =>
                      setForm({ id: t.id, image_url: t.image_url, caption: t.caption ?? "", is_active: t.is_active })
                    }
                    onDelete={() => {
                      if (confirm("Xóa ảnh phản hồi này?")) void table.remove(t.id);
                    }}
                  />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-zinc-50">{form.id ? "Sửa ảnh" : "Thêm ảnh"}</h2>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <Field label="Tải ảnh lên (tối đa 4MB)">
              <Input type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => void onFile(e.target.files?.[0])} />
            </Field>
            <Field label="Ảnh URL *">
              <Input required value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </Field>
            <Field label="Chú thích">
              <Input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
            </Field>
            <Check label="Hiện trên web" checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} />
            <Notice error={uploadError ?? table.error} />
            <Button className="w-full" type="submit" disabled={!form.image_url.trim() || table.busy || uploading}>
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
