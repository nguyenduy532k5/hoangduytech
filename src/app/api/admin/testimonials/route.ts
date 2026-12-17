import { field } from "@/lib/admin/api";
import { contentRoutes } from "@/lib/admin/crud";

export const { GET, POST, DELETE } = contentRoutes({
  table: "testimonials",
  order: { column: "sort_order", ascending: true },
  requiredOnCreate: ["image_url"],
  schema: {
    image_url: field.required,
    caption: field.text,
    sort_order: field.int,
    is_active: field.bool
  }
});
