import type { Category, Product } from "@/types/domain";

export type AiTab = Pick<Category, "id" | "name" | "slug" | "logo_url">;
export type CardProduct = Product & { ai: AiTab | null };

export function toTab({ id, name, slug, logo_url }: Category): AiTab {
  return { id, name, slug, logo_url };
}

export function toCards(products: Product[], categories: Category[]): CardProduct[] {
  const byId = new Map(categories.map((c) => [c.id, toTab(c)]));
  return products.map((p) => ({ ...p, ai: (p.category_id && byId.get(p.category_id)) || null }));
}

/** Chỉ hiện tab của AI đang có gói bán */
export function tabsWithProducts(categories: Category[], products: Product[]) {
  const used = new Set(products.map((p) => p.category_id));
  return categories.filter((c) => used.has(c.id)).map(toTab);
}
