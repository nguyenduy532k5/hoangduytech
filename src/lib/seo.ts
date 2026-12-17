import type { Metadata } from "next";
import type { CardProduct } from "@/lib/catalog/view";
import { BRAND, SITE_URL } from "@/lib/site/config";

export function pageMetadata({
  title,
  description,
  path,
  og = "home"
}: {
  title: string;
  description: string;
  path: string;
  /** Slug ảnh OG: "home" hoặc slug của AI */
  og?: string;
}): Metadata {
  const image = { url: `/og/${og}`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: BRAND,
      locale: "vi_VN",
      type: "website",
      images: [image]
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] }
  };
}

/** schema.org Product cho các gói đã công khai giá */
export function productsJsonLd(products: CardProduct[]) {
  return {
    "@context": "https://schema.org",
    "@graph": products
      .filter((p) => p.price_from_vnd)
      .map((p) => ({
        "@type": "Product",
        name: p.name,
        description: p.highlights.join(". ") || p.name,
        sku: p.code ?? undefined,
        category: p.ai?.name,
        image: `${SITE_URL}/og/${p.ai?.slug ?? "home"}`,
        offers: {
          "@type": "AggregateOffer",
          lowPrice: p.price_from_vnd,
          priceCurrency: "VND",
          offerCount: 1,
          url: `${SITE_URL}/san-pham${p.ai ? `/${p.ai.slug}` : ""}`
        }
      }))
  };
}
