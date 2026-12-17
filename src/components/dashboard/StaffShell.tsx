"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/lib/auth/AuthProvider";

export function StaffShell({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();

  return (
    <DashboardShell
      title="Staff"
      nav={[
        { href: "/staff", label: "Chấm công" },
        { href: "/staff/history", label: "Lịch sử chấm công" }
      ]}
      onLogout={() => void signOut()}
    >
      {children}
    </DashboardShell>
  );
}
