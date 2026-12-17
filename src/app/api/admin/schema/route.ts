import { NextResponse } from "next/server";
import { MIGRATION_FILE, staffRoute } from "@/lib/admin/api";
import { getSupabaseServiceClient } from "@/lib/supabase/serviceClient";
import { isMissingSchema } from "@/lib/supabase/errors";

/** Cho giao diện quản trị biết database đã chạy migration v1 chưa */
export const GET = staffRoute(async () => {
  const supabase = getSupabaseServiceClient();
  const checks = await Promise.all([
    supabase.from("site_settings").select("id").limit(1),
    supabase.from("testimonials").select("id").limit(1),
    supabase.from("products").select("price_from_vnd").limit(1),
    supabase.from("categories").select("sort_order").limit(1)
  ]);
  const migrated = !checks.some((c) => isMissingSchema(c.error));
  return NextResponse.json({ data: { migrated, file: MIGRATION_FILE } });
});
