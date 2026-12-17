import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { StaffShell } from "@/components/dashboard/StaffShell";
import { AuthProvider } from "@/lib/auth/AuthProvider";

export const metadata: Metadata = {
  title: "Staff",
  robots: { index: false, follow: false }
};

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-black text-zinc-50">
        <RequireAuth>
          <StaffShell>{children}</StaffShell>
        </RequireAuth>
      </div>
    </AuthProvider>
  );
}
