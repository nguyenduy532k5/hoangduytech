import type { Metadata } from "next";
import { FinalCta } from "@/components/home/Sections";
import { TrustBadges } from "@/components/home/TrustBadges";
import { CatalogError } from "@/components/products/CatalogError";
import { ProductBrowser } from "@/components/products/ProductBrowser";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackViewContent } from "@/components/tracking/TrackViewContent";
import { getCatalog, getSettings } from "@/lib/catalog/server";
import { tabsWithProducts, toCards } from "@/lib/catalog/view";
import { pageMetadata, productsJsonLd } from "@/lib/seo";
import { BRAND } from "@/lib/site/config";

type Props = { searchParams: Promise<{ ai?: string | string[] }> };

async function load(searchParams: Props["searchParams"]) {
  const [{ ai }, catalog] = await Promise.all([searchParams, getCatalog()]);
  const slug = Array.isArray(ai) ? ai[0] : ai;
  return { catalog, current: catalog.categories.find((c) => c.slug === slug) ?? null };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { current } = await load(searchParams);
  if (current) {
    return pageMetadata({
      title: `${current.name} giá rẻ, hỗ trợ cài đặt | ${BRAND}`,
      description: `Bảng giá các gói ${current.name}. Nhắn Zalo hoặc Telegram để được báo giá và hỗ trợ cài đặt.`,
      path: `/san-pham/${current.slug}`,
      og: current.slug
    });
  }
  return pageMetadata({
    title: `Bảng giá tài khoản AI: ChatGPT, Claude, Gemini | ${BRAND}`,
    description: "Toàn bộ gói tài khoản AI đang bán, lọc theo từng AI. Nhắn Zalo hoặc Telegram để được báo giá.",
    path: "/san-pham"
  });
}

export default async function ProductsPage({ searchParams }: Props) {
  const [{ catalog, current }, settings] = await Promise.all([load(searchParams), getSettings()]);
  const { categories, products, failed } = catalog;
  const cards = toCards(products, categories);
  const tabs = tabsWithProducts(categories, products);
  // Link quảng cáo trỏ tới AI chưa có gói vẫn phải thấy tab của AI đó
  if (current && !tabs.some((t) => t.slug === current.slug)) tabs.push(current);

  return (
    <>
      <section className="py-6 md:py-16">
        <div className="container-page">
          <h1 className="section-title text-center">
            Tất cả <span className="text-gold-gradient">sản phẩm</span>
          </h1>
          <p className="mb-4 mt-2 text-center text-[15px] text-zinc-400 md:mb-8">Chọn gói rồi nhắn Zalo hoặc Telegram để được báo giá.</p>
          {failed ? (
            <CatalogError retryHref="/san-pham" />
          ) : (
            <ProductBrowser
              key={current?.slug ?? "all"}
              products={cards}
              tabs={tabs}
              initialAi={current?.slug}
              syncUrl
              heading="h2"
            />
          )}
          <TrustBadges />
        </div>
      </section>
      <FinalCta settings={settings} />
      {current ? <TrackViewContent aiName={current.name} /> : null}
      <JsonLd data={productsJsonLd(cards)} />
    </>
  );
}
