/**
 * Đọc dữ liệu public phía server: cache 60 giây (ISR), admin lưu thì xoá cache theo tag.
 */
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { getPublicEnv } from "@/lib/env";
import { isMissingSchema } from "@/lib/supabase/errors";
import { normalizeCategory, normalizeProduct, normalizeSettings, normalizeTestimonial } from "./normalize";
import type { Category, Product, SiteSettings, Testimonial } from "@/types/domain";

export const CATALOG_TAG = "catalog";
export const REVALIDATE_SECONDS = 60;

function publicClient() {
  const { supabaseUrl, supabaseKey } = getPublicEnv();
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(8000),
          next: { revalidate: REVALIDATE_SECONDS, tags: [CATALOG_TAG] }
        })
    }
  });
}

type Catalog = { categories: Category[]; products: Product[]; testimonials: Testimonial[] };

// Bản tải thành công gần nhất: nếu Supabase lỗi tạm thời thì vẫn hiện được sản phẩm
let lastCatalog: Catalog | null = null;
let lastSettings: SiteSettings | null = null;

export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const supabase = publicClient();
    const current = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (!current.error && current.data) {
      return (lastSettings = normalizeSettings(current.data, null));
    }
    if (current.error && !isMissingSchema(current.error)) throw current.error;

    const legacy = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
    if (legacy.error) throw legacy.error;
    return (lastSettings = normalizeSettings(null, legacy.data));
  } catch (error) {
    console.error("[catalog] Không tải được cấu hình:", error);
    return lastSettings ?? normalizeSettings(null, null);
  }
});

const bySortOrder = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export const getCatalog = cache(async (): Promise<Catalog & { failed: boolean }> => {
  try {
    const supabase = publicClient();
    const [categoriesRes, productsRes, testimonialsRes] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("products").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("testimonials").select("*").order("sort_order").limit(24)
    ]);
    if (categoriesRes.error) throw categoriesRes.error;
    if (productsRes.error) throw productsRes.error;
    if (testimonialsRes.error && !isMissingSchema(testimonialsRes.error)) {
      console.error("[catalog] Không tải được phản hồi:", testimonialsRes.error);
    }

    const categories = (categoriesRes.data ?? [])
      .map(normalizeCategory)
      .filter((c) => c.is_active)
      .sort(bySortOrder);
    const visible = new Set(categories.map((c) => c.id));
    const products = (productsRes.data ?? [])
      .map(normalizeProduct)
      // Ẩn AI thì ẩn luôn các gói của AI đó
      .filter((p) => p.is_active && (!p.category_id || visible.has(p.category_id)))
      .sort(bySortOrder);
    const testimonials = (testimonialsRes.data ?? []).map(normalizeTestimonial).filter((t) => t.is_active);

    lastCatalog = { categories, products, testimonials };
    return { ...lastCatalog, failed: false };
  } catch (error) {
    console.error("[catalog] Không tải được sản phẩm:", error);
    if (lastCatalog) return { ...lastCatalog, failed: false };
    return { categories: [], products: [], testimonials: [], failed: true };
  }
});
