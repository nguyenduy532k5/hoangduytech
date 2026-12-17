import { NextResponse } from "next/server";
import { InputError, staffRoute } from "@/lib/admin/api";
import { getSupabaseServiceClient } from "@/lib/supabase/serviceClient";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg"
};
const FOLDERS = ["logos", "testimonials"];
const MAX_BYTES = 4 * 1024 * 1024;

/** Tải ảnh (logo AI, ảnh phản hồi) lên bucket product-images */
export const POST = staffRoute(async (req) => {
  const form = await req.formData().catch(() => null);
  if (!form) throw new InputError("invalid form");

  const folder = String(form.get("folder") ?? "");
  const file = form.get("file");
  if (!FOLDERS.includes(folder)) throw new InputError("Thư mục không hợp lệ");
  if (!(file instanceof File)) throw new InputError("Thiếu file");
  const ext = TYPES[file.type];
  if (!ext) throw new InputError("Chỉ nhận ảnh PNG, JPG, WebP hoặc SVG");
  if (file.size > MAX_BYTES) throw new InputError("Ảnh tối đa 4MB");

  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const supabase = getSupabaseServiceClient();
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, new Uint8Array(await file.arrayBuffer()), { contentType: file.type });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({ data: { publicUrl: data.publicUrl, path } });
});
