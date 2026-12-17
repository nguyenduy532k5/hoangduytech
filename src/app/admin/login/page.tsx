"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Redirect nếu đã đăng nhập
  useEffect(() => {
    const token = localStorage.getItem("hoangduytech_admin_token");
    const expires = localStorage.getItem("hoangduytech_admin_expires");
    if (token && expires && parseInt(expires, 10) > Date.now()) {
      router.replace("/admin");
    }
  }, [router]);

  async function submit() {
    setBusy(true);
    setErr(null);
    
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json().catch(() => null) as {
        ok?: boolean;
        error?: string;
        token?: string;
        expiresAt?: number;
        role?: string;
      } | null;
      
      if (!res.ok || !data?.ok) {
        setErr(data?.error ?? "Đăng nhập thất bại");
        return;
      }
      
      // Lưu JWT token vào localStorage
      if (data.token && data.expiresAt) {
        localStorage.setItem("hoangduytech_admin_token", data.token);
        localStorage.setItem("hoangduytech_admin_expires", data.expiresAt.toString());
        localStorage.setItem("hoangduytech_admin_role", data.role ?? "admin");
      }
      
      router.replace("/admin");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Lỗi kết nối");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-zinc-50">Đăng nhập quản trị</h1>
        <div className="mt-1 text-sm text-zinc-300">
          Dành cho chủ shop và staff được cấp quyền sửa web.
        </div>

        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div>
            <div className="mb-1 text-xs text-zinc-300">Email</div>
            <Input type="email" autoComplete="username" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <div className="mb-1 text-xs text-zinc-300">Mật khẩu</div>
            <Input type="password" autoComplete="current-password" aria-label="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {err ? (
            <div role="alert" className="rounded-xl border border-lacquer-400/30 bg-lacquer-500/10 px-3 py-2 text-xs text-lacquer-200">
              {err}
            </div>
          ) : null}

          <Button className="w-full" size="lg" type="submit" disabled={busy}>
            {busy ? (
              <>
                <Spinner className="h-4 w-4" /> Đang đăng nhập…
              </>
            ) : (
              "Đăng nhập"
            )}
          </Button>
        </form>
      </Card>
    </main>
  );
}

