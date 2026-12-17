import type { Metadata } from "next";
import { FinalCta } from "@/components/home/Sections";
import { getSettings } from "@/lib/catalog/server";
import { pageMetadata } from "@/lib/seo";
import { BRAND } from "@/lib/site/config";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: `Chính sách bảo hành, hoàn tiền, thanh toán, bảo mật | ${BRAND}`,
  description: `Điều kiện bảo hành, hoàn tiền, thanh toán và bảo mật thông tin khi mua gói tài khoản AI tại ${BRAND}.`,
  path: "/chinh-sach"
});

/** Nguồn duy nhất cho mọi cam kết: nơi khác chỉ dẫn link về đây */
const SECTIONS = [
  { key: "warranty", id: "bao-hanh", title: "Bảo hành" },
  { key: "refund", id: "hoan-tien", title: "Hoàn tiền" },
  { key: "payment", id: "thanh-toan", title: "Thanh toán" },
  { key: "privacy", id: "bao-mat", title: "Bảo mật thông tin" }
] as const;

export default async function PolicyPage() {
  const settings = await getSettings();

  return (
    <>
      <article className="container-page max-w-3xl py-8 md:py-16">
        <p className="text-[15px] font-semibold tracking-wide text-gold-300">{settings.slogan}</p>
        <h1 className="section-title mt-2">Chính sách</h1>
        <nav aria-label="Mục lục" className="mb-6 mt-4 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="btn-outline">
              {s.title}
            </a>
          ))}
        </nav>
        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="panel mt-4 scroll-mt-20 p-5 md:p-6">
            <h2 className="text-xl font-bold text-gold-300">{s.title}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-zinc-300">{settings.policies[s.key]}</p>
          </section>
        ))}
      </article>
      <FinalCta settings={settings} />
    </>
  );
}
