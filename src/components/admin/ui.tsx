"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { adminDelete, adminList, adminReorder, adminSave, type ContentTable } from "@/lib/supabase/adminQueries";
import { cn } from "@/lib/cn";

export const fieldClass =
  "w-full rounded-xl border border-white/10 bg-black/40 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300/60";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-zinc-300">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-zinc-500">{hint}</span> : null}
    </label>
  );
}

export function TextArea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-24 py-2", className)} {...props} />;
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-sm text-zinc-200">
      <input type="checkbox" className="h-4 w-4" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Notice({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-lacquer-400/30 bg-lacquer-500/10 px-3 py-2 text-sm text-lacquer-200">
        {error}
      </div>
    );
  }
  if (success) {
    return (
      <div role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
        {success}
      </div>
    );
  }
  return null;
}

type Row = { id: string; sort_order?: number; is_active?: boolean };

/** Tải danh sách + lưu / xoá / ẩn hiện / sắp xếp cho một bảng nội dung */
export function useContentTable<T extends Row>(table: ContentTable) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    const data = await adminList<T>(table);
    setRows([...data].sort((a, b) => (a.sort_order ?? 100) - (b.sort_order ?? 100)));
  }, [table]);

  useEffect(() => {
    load()
      .catch((e) => setError(e instanceof Error ? e.message : "Không tải được dữ liệu"))
      .finally(() => setLoading(false));
  }, [load]);

  async function run(action: () => Promise<void>, done: string) {
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await action();
      await load();
      setSuccess(done);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Thao tác thất bại");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    rows,
    loading,
    busy,
    error,
    success,
    run,
    /** Dòng thêm mới xếp cuối danh sách */
    nextSortOrder: Math.max(0, ...rows.map((r) => r.sort_order ?? 100)) + 10,
    save: (values: Record<string, unknown>) =>
      run(() => adminSave(table, values), "Đã lưu. Web đã được cập nhật."),
    remove: (id: string) => run(() => adminDelete(table, id), "Đã xoá."),
    toggle: (row: T) =>
      run(
        () => adminSave(table, { id: row.id, is_active: !(row.is_active ?? true) }),
        row.is_active === false ? "Đã hiện trên web." : "Đã ẩn khỏi web."
      ),
    move: (id: string, step: -1 | 1) => {
      const ids = rows.map((r) => r.id);
      const from = ids.indexOf(id);
      const to = from + step;
      if (from < 0 || to < 0 || to >= ids.length) return;
      [ids[from], ids[to]] = [ids[to], ids[from]];
      void run(() => adminReorder(table, ids), "Đã đổi thứ tự.");
    }
  };
}

export function RowActions({
  active,
  busy,
  first,
  last,
  canSort,
  onMove,
  onToggle,
  onEdit,
  onDelete
}: {
  active: boolean;
  busy: boolean;
  first: boolean;
  last: boolean;
  canSort: boolean;
  onMove: (step: -1 | 1) => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button variant="ghost" aria-label="Đưa lên" disabled={busy || first || !canSort} onClick={() => onMove(-1)}>
        <ArrowUp className="h-4 w-4" />
      </Button>
      <Button variant="ghost" aria-label="Đưa xuống" disabled={busy || last || !canSort} onClick={() => onMove(1)}>
        <ArrowDown className="h-4 w-4" />
      </Button>
      <Button variant="ghost" disabled={busy} onClick={onToggle}>
        {active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {active ? "Ẩn" : "Hiện"}
      </Button>
      <Button variant="ghost" onClick={onEdit}>
        Sửa
      </Button>
      <Button variant="outline" disabled={busy} onClick={onDelete}>
        Xóa
      </Button>
    </div>
  );
}
