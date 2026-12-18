import { ArrowRight, Facebook, Music2, ReceiptText, ShieldCheck, Sparkles, UserRound, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { AiLogo } from "@/components/products/AiLogo";
import { Reveal } from "@/components/ui/Reveal";
import { formatPrice } from "@/lib/catalog/format";
import type { ShowcaseAi } from "@/components/home/HeroShowcase";
import { formatHours } from "@/lib/contact";
import { BRAND, BUY_STEPS, COMMITMENTS } from "@/lib/site/config";
import { normalizeFacebookUrl, normalizeTiktokUrl } from "@/lib/socialLinks";
import type { SiteSettings, Testimonial } from "@/types/domain";

const ICONS = { shield: ShieldCheck, wrench: Wrench, user: UserRound, receipt: ReceiptText };

/** Bảng giá gọn trên trang chủ: mỗi AI một ô, bấm vào xem đủ các gói */
export function PriceBoard({ items }: { items: ShowcaseAi[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const prices = item.plans.filter((plan) => plan.in_stock && plan.price_from_vnd).map((plan) => plan.price_from_vnd as number);
        const from = prices.length ? Math.min(...prices) : null;
        return (
          <li key={item.id}>
            <Link
              href={`/san-pham/${item.slug}`}
              className="group flex h-full items-center gap-4 rounded-card border border-zinc-800 bg-zinc-950 p-4 transition duration-200 hover:-translate-y-1 hover:border-white/40 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <AiLogo name={item.name} slug={item.slug} logoUrl={item.logo_url} size={48} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-white">{item.name}</span>
                <span className="mt-0.5 block text-[13px] text-zinc-400">
                  {item.plans.length ? `${item.plans.length} gói` : "Nhắn shop báo giá"}
                </span>
                <span className="mt-1 block text-[15px] text-zinc-200">
                  {from ? (
                    <>
                      Từ <strong className="text-lg font-bold text-white">{formatPrice(from)}</strong>
                    </>
                  ) : (
                    "Liên hệ báo giá"
                  )}
                </span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function HowToBuy() {
  return (
    <section id="cach-mua" className="section">
      <div className="container-page">
        <Reveal>
        <h2 className="section-title text-center">
          Mua <span className="text-gold-gradient">thế nào?</span>
        </h2>
        <ol className="mt-8 grid gap-4 md:mt-14 md:grid-cols-3 md:gap-6">
          {BUY_STEPS.map((step, index) => (
            <li key={step.title} className="panel p-6 transition hover:-translate-y-1 hover:border-zinc-700">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-black">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-[15px] text-zinc-400">{step.text}</p>
            </li>
          ))}
        </ol>
        </Reveal>
      </div>
    </section>
  );
}

export function Commitments({ settings }: { settings: SiteSettings }) {
  return (
    <section id="cam-ket" className="section">
      <Reveal className="container-page text-center">
        <h2 className="section-title uppercase">
          <span className="text-gold-gradient">Cam kết</span> của <span className="text-zinc-200">{BRAND}</span>
        </h2>
        <p className="mt-4 text-[15px] font-semibold tracking-wide text-gold-300">{settings.slogan}</p>
        <ul className="mt-8 grid gap-4 text-left sm:grid-cols-2 md:mt-14 md:gap-6 lg:grid-cols-4">
          {COMMITMENTS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.title} className="panel p-6 transition hover:-translate-y-1 hover:border-zinc-700">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white">
                  <Icon className="h-6 w-6 text-black" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-[15px] text-zinc-400">{item.text}</p>
              </li>
            );
          })}
        </ul>
        {settings.stats.length ? (
          <dl className="mt-4 grid grid-cols-2 gap-4 md:mt-6 md:grid-cols-4 md:gap-6">
            {settings.stats.map((stat) => (
              <div key={stat.label} className="panel flex flex-col-reverse p-6">
                <dt className="mt-2 text-[13px] text-zinc-400">{stat.label}</dt>
                <dd className="text-3xl font-extrabold text-gold-400 md:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <Link href="/chinh-sach" className="link-gold mt-6">
          Xem chính sách bảo hành, hoàn tiền
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  );
}

/** Chỉ hiện khi có ảnh phản hồi thật hoặc link mạng xã hội do chủ shop nhập */
export function Feedback({ testimonials, settings }: { testimonials: Testimonial[]; settings: SiteSettings }) {
  const facebook = normalizeFacebookUrl(settings.facebook_url);
  const tiktok = normalizeTiktokUrl(settings.tiktok_url);
  if (!testimonials.length && !facebook && !tiktok) return null;

  return (
    <section id="phan-hoi" className="section bg-gradient-to-b from-transparent via-lacquer-950/30 to-transparent">
      <div className="container-page">
        <h2 className="section-title text-center">
          {testimonials.length ? "Phản hồi thật " : "Theo dõi "}
          <span className="bg-gradient-to-r from-lacquer-300 to-lacquer-500 bg-clip-text px-[0.1em] py-[0.15em] text-transparent">
            {testimonials.length ? "từ khách" : "shop"}
          </span>
        </h2>
        {testimonials.length ? (
          <ul className="no-scrollbar -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:mt-8 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {testimonials.map((item) => (
              <li key={item.id} className="w-[70%] shrink-0 snap-start sm:w-[40%] md:w-auto">
                <figure>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-card border border-zinc-800 bg-zinc-950">
                    <Image
                      src={item.image_url}
                      alt={item.caption ?? "Ảnh chụp tin nhắn phản hồi của khách"}
                      fill
                      sizes="(min-width: 768px) 25vw, 70vw"
                      unoptimized={!/^https:\/\/[^/]+\.supabase\.co\//.test(item.image_url)}
                      className="object-contain"
                    />
                  </div>
                  {item.caption ? (
                    <figcaption className="mt-2 text-[13px] text-zinc-400">{item.caption}</figcaption>
                  ) : null}
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
        {facebook || tiktok ? (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {facebook ? (
              <a href={facebook} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <Facebook className="h-5 w-5" aria-hidden="true" />
                Facebook
              </a>
            ) : null}
            {tiktok ? (
              <a href={tiktok} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <Music2 className="h-5 w-5" aria-hidden="true" />
                TikTok
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function faqWithHours(settings: SiteSettings) {
  const hours = formatHours(settings.support_hours);
  return settings.faq.map((item) => ({
    question: item.question,
    answer: item.answer.replaceAll("{gio_truc}", hours)
  }));
}

export function Faq({ settings }: { settings: SiteSettings }) {
  return (
    <section id="faq" className="section">
      <Reveal className="container-page max-w-3xl">
        <h2 className="section-title text-center">
          Câu hỏi <span className="text-gold-gradient">thường gặp</span>
        </h2>
        <div className="mt-8 space-y-2 md:mt-12">
          {faqWithHours(settings).map((item) => (
            <details key={item.question} className="panel group open:border-gold-500/40">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold">
                {item.question}
                <span aria-hidden="true" className="text-xl text-gold-400 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="whitespace-pre-line px-4 pb-4 text-[15px] text-zinc-400">{item.answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-4 text-center">
          <Link href="/chinh-sach" className="link-gold">
            Đọc trang Chính sách
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

export function FinalCta({ settings, aiName }: { settings: SiteSettings; aiName?: string }) {
  return (
    <section id="lien-he" className="section overflow-hidden py-16 md:py-24">
      <div className="container-page relative max-w-4xl text-center">
        <p className="eyebrow">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Bắt đầu ngay hôm nay
        </p>
        <h2 className="section-title mt-6">
          {aiName ? (
            <>
              Cần báo giá <span className="text-gold-gradient">{aiName}</span>?
            </>
          ) : (
            <>
              Sẵn sàng trải nghiệm <span className="text-gold-gradient">AI tốt nhất</span> với {BRAND}?
            </>
          )}
        </h2>
        <p className="mt-4 text-zinc-300">
          Nhắn shop qua Zalo hoặc Telegram. Giờ trực: {formatHours(settings.support_hours)}.
        </p>
        <ContactButtons position="cta" aiName={aiName} className="mx-auto mt-8 max-w-md justify-center" />
      </div>
    </section>
  );
}
