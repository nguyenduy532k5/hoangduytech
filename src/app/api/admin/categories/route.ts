import { field } from "@/lib/admin/api";
import { contentRoutes } from "@/lib/admin/crud";

export const { GET, POST, DELETE } = contentRoutes({
  table: "categories",
  order: { column: "name", ascending: true },
  requiredOnCreate: ["name", "slug"],
  schema: {
    name: field.required,
    slug: field.slug,
    logo_url: field.text,
    sort_order: field.int,
    is_active: field.bool
  }
});
