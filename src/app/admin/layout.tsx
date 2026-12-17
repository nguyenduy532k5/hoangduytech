import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Layout trống để `/admin/login` không bị redirect.
  // Các trang admin thật nằm trong route group `admin/(protected)` và sẽ được guard ở đó.
  return <div className="min-h-screen bg-black text-zinc-50">{children}</div>;
}
