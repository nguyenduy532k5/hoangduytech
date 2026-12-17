"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Spinner } from "@/components/ui/Spinner";
import { adminGetSchemaStatus } from "@/lib/supabase/adminQueries";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const NAV = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/products", label: "Sản phẩm" },
  { href: "/admin/categories", label: "AI (danh mục)" },
  { href: "/admin/settings", label: "Cài đặt web" },
  { href: "/admin/testimonials", label: "Ảnh phản hồi" },
  { href: "/admin/orders", label: "Đơn hàng", adminOnly: true },
  { href: "/admin/attendance", label: "Chấm công (quản lý)", adminOnly: true },
  { href: "/admin/staff", label: "Tài khoản staff", adminOnly: true }
];

function clearSession() {
  localStorage.removeItem("hoangduytech_admin_token");
  localStorage.removeItem("hoangduytech_admin_expires");
  localStorage.removeItem("hoangduytech_admin_role");
}

/**
 * Client-side admin authentication wrapper
 * Kiểm tra JWT token trong localStorage (quyền thật được kiểm tra ở API)
 */
export function AdminProtectedWrapper({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);
  const [migration, setMigration] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("hoangduytech_admin_token");
    const expires = localStorage.getItem("hoangduytech_admin_expires");

    if (!token || !expires || parseInt(expires, 10) <= Date.now()) {
      clearSession();
      router.replace("/admin/login");
      return;
    }

    setRole(localStorage.getItem("hoangduytech_admin_role") ?? "admin");
    adminGetSchemaStatus()
      .then((status) => setMigration(status && !status.migrated ? status.file : null))
      .catch(() => setMigration(null));
  }, [router]);

  const forbidden = role === "staff" && NAV.some((n) => n.adminOnly && pathname.startsWith(n.href));

  useEffect(() => {
    if (forbidden) router.replace("/admin");
  }, [forbidden, router]);

  function handleLogout() {
    clearSession();
    router.replace("/admin/login");
  }

  if (!role || forbidden) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <Spinner /> Đang kiểm tra đăng nhập…
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      title={role === "staff" ? "Quản trị (staff)" : "Admin"}
      nav={NAV.filter((n) => role !== "staff" || !n.adminOnly)}
      onLogout={handleLogout}
    >
      {migration ? (
        <div role="alert" className="mb-4 rounded-xl border border-gold-400/40 bg-gold-400/10 p-4 text-sm text-gold-100">
          Database chưa được nâng cấp lên v1 nên chưa lưu được sản phẩm và cấu hình. Hãy chạy file{" "}
          <code className="font-mono">{migration}</code> trong Supabase SQL Editor rồi tải lại trang.
        </div>
      ) : null}
      {children}
    </DashboardShell>
  );
}
