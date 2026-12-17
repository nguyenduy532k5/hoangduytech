import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog/server";
import { SITE_URL } from "@/lib/site/config";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories } = await getCatalog();
  const paths = ["", "/san-pham", ...categories.map((c) => `/san-pham/${c.slug}`), "/chinh-sach", "/lien-he"];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
