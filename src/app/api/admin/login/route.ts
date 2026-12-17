import { getAdminEnv } from "@/lib/admin/env";
import { signAdminSession, type AdminPayload } from "@/lib/admin/session";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

/**
 * Đăng nhập khu quản trị:
 * - Admin chủ shop: tài khoản trong ENV (toàn quyền)
 * - Staff: Supabase Auth, phải được cấp quyền sửa web (app_metadata.role = "staff")
 * Trả về JWT token trong response body (không dùng cookie)
 */
export async function POST(req: Request) {
  const { email: adminEmail, password: adminPassword, secret } = getAdminEnv();
  const body = (await req.json().catch(() => null)) as { email?: string; password?: string } | null;

  const email = body?.email?.trim() ?? "";
  const password = body?.password ?? "";

  let identity: Pick<AdminPayload, "email" | "role" | "sub"> | null = null;
  let lifetime = 60 * 60 * 24 * 7; // admin: 7 ngày

  if (email === adminEmail && password === adminPassword) {
    identity = { email, role: "admin" };
  } else if (email && password) {
    const { supabaseUrl, supabaseKey } = getPublicEnv();
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data } = await supabase.auth.signInWithPassword({ email, password });
    if (data.user?.app_metadata?.role === "staff") {
      identity = { email, role: "staff", sub: data.user.id };
      lifetime = 60 * 60 * 12; // staff: 12 giờ
    }
  }

  if (!identity) {
    return NextResponse.json(
      { ok: false, error: "Sai tài khoản, mật khẩu hoặc tài khoản chưa được cấp quyền" },
      { status: 401 }
    );
  }

  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + lifetime;
  const token = signAdminSession({ ...identity, iat, exp }, secret);

  return NextResponse.json({
    ok: true,
    token,
    role: identity.role,
    expiresAt: exp * 1000 // milliseconds for client
  });
}
