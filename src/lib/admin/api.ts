/**
 * Tiện ích cho API quản trị nội dung (server).
 */
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin/requireAdmin";
import { CATALOG_TAG } from "@/lib/catalog/server";
import { isMissingSchema } from "@/lib/supabase/errors";

export const MIGRATION_FILE = "supabase/migrations/v1_storefront.sql";

export class InputError extends Error {}

export function dbError(error: { code?: string; message: string }) {
  if (isMissingSchema(error)) {
    return NextResponse.json(
      { error: `Database chưa được nâng cấp. Hãy chạy file ${MIGRATION_FILE} trong Supabase SQL Editor.` },
      { status: 409 }
    );
  }
  if (error.code === "23505") {
    return NextResponse.json({ error: "Mã hoặc slug đã tồn tại, hãy đổi giá trị khác." }, { status: 400 });
  }
  return NextResponse.json({ error: error.message }, { status: 400 });
}

/** Web public cập nhật ngay sau khi lưu */
export function publishChanges() {
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

/** Bọc handler: kiểm tra quyền staff và lỗi dữ liệu đầu vào */
export function staffRoute(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    if (!(await requireStaff())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    try {
      return await handler(req);
    } catch (error) {
      if (error instanceof InputError) return NextResponse.json({ error: error.message }, { status: 400 });
      throw error;
    }
  };
}

export async function readBody(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") throw new InputError("Dữ liệu không hợp lệ");
  return body as Record<string, unknown>;
}

type Parser = (value: unknown, label: string) => unknown;

export const field = {
  required: (value: unknown, label: string) => {
    const result = String(value ?? "").trim();
    if (!result) throw new InputError(`Thiếu ${label}`);
    return result;
  },
  text: (value: unknown) => String(value ?? "").trim() || null,
  bool: (value: unknown) => Boolean(value),
  int: (value: unknown, label: string) => {
    const n = Number(value);
    if (!Number.isInteger(n)) throw new InputError(`${label} phải là số nguyên`);
    return n;
  },
  /** Giá: để trống = null, còn lại phải là số nguyên dương */
  price: (value: unknown, label: string) => {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n <= 0) throw new InputError(`${label} phải là số dương, hoặc để trống`);
    return n;
  },
  slug: (value: unknown, label: string) => {
    const result = String(value ?? "").trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result)) {
      throw new InputError(`${label} chỉ gồm chữ thường, số và dấu gạch nối`);
    }
    return result;
  }
};

/** Chỉ lấy các cột cho phép và có trong request (cập nhật một phần) */
export function pick(body: Record<string, unknown>, schema: Record<string, Parser>) {
  const result: Record<string, unknown> = {};
  for (const [key, parse] of Object.entries(schema)) {
    if (body[key] !== undefined) result[key] = parse(body[key], key);
  }
  return result;
}
