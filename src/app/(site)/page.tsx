import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GiftBox } from "@/components/home/GiftBox";
import { Commitments, Faq, faqWithHours, Feedback, FinalCta, HowToBuy, PriceBoard } from "@/components/home/Sections";
import { HeroShowcase, type ShowcaseAi } from "@/components/home/HeroShowcase";
import { TrustBadges } from "@/components/home/TrustBadges";
import { CatalogError } from "@/components/products/CatalogError";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCatalog, getSettings } from "@/lib/catalog/server";
import { toCards } from "@/lib/catalog/view";
import { pageMetadata, productsJsonLd } from "@/lib/seo";
import { BRAND, SITE_DESCRIPTION } from "@/lib/site/config";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: `ChatGPT, Claude, Gemini bản PRO giá rẻ, hỗ trợ cài đặt | ${BRAND}`,
  description: SITE_DESCRIPTION,
  path: "/"
});

/** Ảnh nền nhân vật: bỏ file vào public/images/hero-person.(webp|png|jpg). Chưa có thì hero chỉ hiện nền đen. */
function findHeroImage() {
  const name = ["webp", "png", "jpg"].find((ext) =>
    fs.existsSync(path.join(process.cwd(), "public", "images", `hero-person.${ext}`))
  );
  return name ? `/images/hero-person.${name}` : null;
}

export default async function HomePage() {
  const [{ categories, products, testimonials, failed }, settings] = await Promise.all([
    getCatalog(),
    getSettings()
  ]);
  const cards = toCards(products, categories);
  const showcase: ShowcaseAi[] = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    logo_url: c.logo_url,
    plans: products
      .filter((product) => product.category_id === c.id)
      .map(({ id, name, code, plan_type, duration_label, price_from_vnd, original_price_vnd, warranty, in_stock, badge }) => ({
        id, name, code, plan_type, duration_label, price_from_vnd, original_price_vnd, warranty, in_stock, badge
      }))
  }));

  return (
    <>
      <HeroShowcase items={showcase} heroSrc={findHeroImage()} />

      <section id="san-pham" className="relative scroll-mt-16 py-12 md:py-24">
        <Reveal className="container-page">
          <div className="mb-6 text-center md:mb-10">
            <h2 className="section-title">Bảng giá các gói AI</h2>
            <p className="mt-3 text-zinc-400 md:text-lg">Chọn một AI để xem đủ các gói, rồi nhắn shop báo giá.</p>
          </div>
          {failed ? <CatalogError retryHref="/" /> : <PriceBoard items={showcase} />}
          <div className="mt-6 text-center">
            <Link href="/san-pham" className="btn-outline">
              Xem tất cả sản phẩm
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <TrustBadges className="md:hidden" />
          <GiftBox gifts={settings.gifts_html} />
        </Reveal>
      </section>

      <HowToBuy />
      <Commitments settings={settings} />
      <Feedback testimonials={testimonials} settings={settings} />
      <Faq settings={settings} />
      <FinalCta settings={settings} />

      <JsonLd data={productsJsonLd(cards)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqWithHours(settings).map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer }
          }))
        }}
      />
    </>
  );
}
