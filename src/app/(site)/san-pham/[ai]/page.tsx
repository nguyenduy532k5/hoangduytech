import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { Commitments, Faq, FinalCta, HowToBuy } from "@/components/home/Sections";
import { TrustBadges } from "@/components/home/TrustBadges";
import { AiLogo } from "@/components/products/AiLogo";
import { CatalogError } from "@/components/products/CatalogError";
import { ProductCard } from "@/components/products/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackViewContent } from "@/components/tracking/TrackViewContent";
import { formatPrice, minMonthlyPrice } from "@/lib/catalog/format";
import { getCatalog, getSettings } from "@/lib/catalog/server";
import { toCards } from "@/lib/catalog/view";
import { pageMetadata, productsJsonLd } from "@/lib/seo";
import { BRAND, HERO_SUBTITLE } from "@/lib/site/config";

export const revalidate = 60;

type Props = { params: Promise<{ ai: string }> };

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ ai: c.slug }));
}

async function load(params: Props["params"]) {
  const [{ ai }, catalog] = await Promise.all([params, getCatalog()]);
  return { slug: ai, catalog, category: catalog.categories.find((c) => c.slug === ai) ?? null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, catalog, slug } = await load(params);
  if (!category) {
    // Đang lỗi tải dữ liệu thì không kết luận là trang không tồn tại
    return catalog.failed ? { title: "Bảng giá" } : {};
  }
  const min = minMonthlyPrice(catalog.products.filter((p) => p.category_id === category.id));
  return pageMetadata({
    title: `${category.name} giá rẻ, hỗ trợ cài đặt | ${BRAND}`,
    description: `Gói ${category.name}${min ? ` chỉ từ ${formatPrice(min)}/tháng` : ""}. Nhắn Zalo hoặc Telegram để được báo giá và hỗ trợ cài đặt.`,
    path: `/san-pham/${slug}`,
    og: slug
  });
}

export default async function AiLandingPage({ params }: Props) {
  const [{ category, catalog }, settings] = await Promise.all([load(params), getSettings()]);

  if (!category) {
    if (!catalog.failed) notFound();
    return (
      <div className="container-page section">
        <CatalogError retryHref="/san-pham" />
      </div>
    );
  }

  const cards = toCards(
    catalog.products.filter((p) => p.category_id === category.id),
    catalog.categories
  );
  const min = minMonthlyPrice(cards);

  return (
    <>
      <section data-hero>
        <div className="container-page py-6 text-center md:py-16">
          <AiLogo
            name={category.name}
            slug={category.slug}
            logoUrl={category.logo_url}
            size={56}
            className="mx-auto"
          />
          <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[30px] font-extrabold leading-[1.2] tracking-tight text-white md:text-6xl md:leading-[1.15]">
            Gói {category.name}
            {min ? (
              <>
                {" "}
                —{" "}
                <span className="text-gold-gradient">
                  <span className="whitespace-nowrap">chỉ từ</span>{" "}
                  <span className="whitespace-nowrap">{formatPrice(min)}/tháng</span>
                </span>
              </>
            ) : null}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] text-zinc-300 md:text-lg">{HERO_SUBTITLE}</p>
        </div>
      </section>

      <section id="san-pham" className="scroll-mt-16 py-6 md:py-16">
        <div className="container-page">
          {cards.length ? (
            <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-4 md:gap-6">
              {cards.map((product) => (
                <div key={product.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                  <ProductCard product={product} heading="h2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="panel border-dashed p-6 text-center">
              <p className="font-semibold">Nhắn shop để nhận báo giá {category.name} mới nhất.</p>
              <ContactButtons position="trong" aiName={category.name} className="mt-4 justify-center" />
            </div>
          )}
          <TrustBadges />
          <div className="mt-4 text-center">
            <Link href="/san-pham" className="link-gold">
              Xem tất cả sản phẩm
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <HowToBuy />
      <Commitments settings={settings} />
      <Faq settings={settings} />
      <FinalCta settings={settings} aiName={category.name} />
      <TrackViewContent aiName={category.name} />
      <JsonLd data={productsJsonLd(cards)} />
    </>
  );
}
