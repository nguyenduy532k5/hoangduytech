import { getAdminEnv } from "@/lib/admin/env";
import { verifyAdminSession, type AdminPayload } from "@/lib/admin/session";
import { getSupabaseServiceClient } from "@/lib/supabase/serviceClient";
import { headers } from "next/headers";

/** Đọc JWT token từ Authorization header: "Bearer <token>" */
async function readSession(): Promise<AdminPayload | null> {
  const { secret } = getAdminEnv();
  const headersList = await headers();
  const authHeader = headersList.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7); // Remove "Bearer " prefix
  if (!token) return null;

  return verifyAdminSession(token, secret);
}

/** Chỉ admin chủ shop: tài khoản staff, đơn hàng, chấm công */
export async function requireAdmin(): Promise<AdminPayload | null> {
  const session = await readSession();
  return session && session.role !== "staff" ? session : null;
}

/** Admin hoặc staff được sửa web: sản phẩm, AI, cấu hình, phản hồi */
export async function requireStaff(): Promise<AdminPayload | null> {
  const session = await readSession();
  if (!session || session.role !== "staff") return session;
  if (!session.sub) return null;
  // Kiểm tra lại để thu quyền có hiệu lực ngay, không đợi token hết hạn
  const { data } = await getSupabaseServiceClient().auth.admin.getUserById(session.sub);
  return data.user?.app_metadata?.role === "staff" ? session : null;
}
