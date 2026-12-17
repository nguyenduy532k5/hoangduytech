import { field, InputError } from "@/lib/admin/api";
import { contentRoutes } from "@/lib/admin/crud";

export const { GET, POST, DELETE } = contentRoutes({
  table: "products",
  order: { column: "created_at", ascending: false },
  requiredOnCreate: ["name", "slug"],
  schema: {
    name: field.required,
    slug: field.slug,
    category_id: field.text,
    code: field.text,
    plan_type: (value) => {
      const type = field.text(value);
      if (type && !["private", "shared", "api"].includes(type)) throw new InputError("Loại gói không hợp lệ");
      return type;
    },
    duration_label: field.text,
    price_from_vnd: field.price,
    original_price_vnd: field.price,
    highlights: (value) => {
      if (!Array.isArray(value)) throw new InputError("Quyền lợi không hợp lệ");
      const items = value.map((item) => String(item).trim()).filter(Boolean);
      if (items.length > 3) throw new InputError("Tối đa 3 dòng quyền lợi");
      return items;
    },
    badge: field.text,
    warranty: field.text,
    in_stock: field.bool,
    is_featured: field.bool,
    is_active: field.bool,
    sort_order: field.int
  }
});
