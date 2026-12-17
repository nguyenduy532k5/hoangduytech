import type { PlanType, Product } from "@/types/domain";

export const PLAN_LABELS: Record<PlanType, string> = {
  private: "Tài khoản riêng",
  shared: "Dùng chung",
  api: "API"
};

/** 89000 -> "89.000đ" */
export function formatPrice(value: number) {
  return `${new Intl.NumberFormat("vi-VN").format(value)}đ`;
}

/** "1 tháng" -> "/tháng", "3 tháng" -> "/3 tháng" */
export function priceUnit(durationLabel: string | null) {
  const label = durationLabel?.trim();
  if (!label) return null;
  return `/${label.replace(/^1\s+/, "")}`;
}

/** Giá thấp nhất của các gói theo tháng, dùng cho tiêu đề "chỉ từ …/tháng" */
export function minMonthlyPrice(products: Pick<Product, "price_from_vnd" | "duration_label">[]) {
  const prices = products
    .filter((p) => p.price_from_vnd && /^1\s*tháng$/i.test(p.duration_label?.trim() ?? ""))
    .map((p) => p.price_from_vnd as number);
  return prices.length ? Math.min(...prices) : null;
}
