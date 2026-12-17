/**
 * GET / POST (thêm, sửa, sắp xếp) / DELETE dùng chung cho các bảng nội dung.
 */
import { NextResponse } from "next/server";
import { dbError, InputError, pick, publishChanges, readBody, staffRoute } from "@/lib/admin/api";
import { getSupabaseServiceClient } from "@/lib/supabase/serviceClient";

type Options = {
  table: string;
  schema: Parameters<typeof pick>[1];
  /** Cột bắt buộc khi thêm mới */
  requiredOnCreate: string[];
  order: { column: string; ascending: boolean };
  /** Kiểm tra / bổ sung dữ liệu trước khi ghi */
  prepare?: (values: Record<string, unknown>) => Record<string, unknown>;
};

export function contentRoutes({ table, schema, requiredOnCreate, order, prepare }: Options) {
  const GET = staffRoute(async () => {
    const { data, error } = await getSupabaseServiceClient()
      .from(table)
      .select("*")
      .order(order.column, { ascending: order.ascending })
      .limit(500);
    if (error) return dbError(error);
    return NextResponse.json({ data });
  });

  const POST = staffRoute(async (req) => {
    const body = await readBody(req);
    const supabase = getSupabaseServiceClient();

    // Sắp xếp: nhận danh sách id theo đúng thứ tự mới
    if (Array.isArray(body.reorder)) {
      const results = await Promise.all(
        body.reorder.map((id, index) =>
          supabase
            .from(table)
            .update({ sort_order: (index + 1) * 10 })
            .eq("id", String(id))
        )
      );
      const failed = results.find((r) => r.error)?.error;
      if (failed) return dbError(failed);
      publishChanges();
      return NextResponse.json({ ok: true });
    }

    const id = typeof body.id === "string" && body.id ? body.id : null;
    let values = pick(body, schema);
    if (prepare) values = prepare(values);
    if (!id) {
      for (const key of requiredOnCreate) {
        if (!values[key]) throw new InputError(`Thiếu ${key}`);
      }
    }

    const query = id ? supabase.from(table).update(values).eq("id", id) : supabase.from(table).insert(values);
    const { data, error } = await query.select("*").maybeSingle();
    if (error) return dbError(error);
    if (id && !data) throw new InputError("Không tìm thấy dòng cần sửa");
    publishChanges();
    return NextResponse.json({ data });
  });

  const DELETE = staffRoute(async (req) => {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) throw new InputError("missing id");
    const { error } = await getSupabaseServiceClient().from(table).delete().eq("id", id);
    if (error) return dbError(error);
    publishChanges();
    return NextResponse.json({ ok: true });
  });

  return { GET, POST, DELETE };
}
