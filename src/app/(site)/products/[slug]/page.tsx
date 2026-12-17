import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/catalog/server";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * v1 không có trang chi tiết gói: link cũ được chuyển về trang của AI tương ứng,
 * giữ nguyên tham số quảng cáo (utm, fbclid…).
 */
export default async function LegacyProductPage({ params, searchParams }: Props) {
  const [{ slug }, query, { categories, products }] = await Promise.all([params, searchParams, getCatalog()]);
  const product = products.find((p) => p.slug === slug);
  const category = categories.find((c) => c.id === product?.category_id);

  const search = new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      value === undefined ? [] : [value].flat().map((v) => [key, v])
    )
  ).toString();

  redirect(`${category ? `/san-pham/${category.slug}` : "/san-pham"}${search ? `?${search}` : ""}`);
}
