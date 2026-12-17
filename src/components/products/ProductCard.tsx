import { Check } from "lucide-react";
import { QuoteButton } from "@/components/contact/QuoteButton";
import { AiLogo } from "@/components/products/AiLogo";
import { formatPrice, PLAN_LABELS, priceUnit } from "@/lib/catalog/format";
import type { CardProduct } from "@/lib/catalog/view";
import { cn } from "@/lib/cn";

export function ProductCard({
  product,
  heading = "h3",
  className
}: {
  product: CardProduct;
  heading?: "h2" | "h3";
  className?: string;
}) {
  const Heading = heading;
  const { ai, price_from_vnd: price, original_price_vnd: original, is_featured: featured } = product;
  const unit = priceUnit(product.duration_label);
  const chip = "rounded-full border px-2.5 py-1 text-[13px] font-semibold";

  return (
    <article
      data-testid="product-card"
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-3xl border-2 bg-gradient-to-br p-5 shadow-xl transition duration-300 hover:-translate-y-1 md:p-6",
        featured
          ? "border-gold-500/60 from-gold-950/60 via-zinc-900 to-zinc-950 shadow-gold-500/25 hover:shadow-gold-500/40"
          : "border-zinc-800 from-zinc-900/90 to-black shadow-black/60 hover:border-zinc-700",
        className
      )}
    >
      <div className="relative flex items-center gap-3">
        <AiLogo name={ai?.name ?? product.name} slug={ai?.slug} logoUrl={ai?.logo_url} />
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {product.plan_type ? (
            <span className={cn(chip, "border-zinc-700 bg-zinc-800/60 text-zinc-200")}>
              {PLAN_LABELS[product.plan_type]}
            </span>
          ) : ai ? (
            <span className={cn(chip, "border-zinc-700 bg-zinc-800/60 text-zinc-200")}>{ai.name}</span>
          ) : null}
          {product.badge ? (
            <span className={cn(chip, "border-lacquer-500/40 bg-lacquer-700 text-white")}>{product.badge}</span>
          ) : null}
        </div>
      </div>

      <Heading className={cn("relative mt-3 font-bold leading-snug text-white", featured ? "text-2xl" : "text-xl")}>
        {product.name}
      </Heading>

      {product.highlights.length ? (
        <ul className="relative mt-3 space-y-2">
          {product.highlights.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-[15px] text-zinc-300">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-500/20">
                <Check className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative mt-auto pt-4">
        <div className="mb-3 border-t border-zinc-800 pt-3">
          {price ? (
            <>
              {original && original > price ? (
                <p className="text-[13px] text-zinc-400">
                  Giá hãng <s>{formatPrice(original)}</s>
                </p>
              ) : null}
              <p className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-[15px] text-zinc-400">Từ</span>
                <strong
                  className={cn(
                    "font-extrabold leading-tight",
                    featured ? "text-4xl text-gold-400 md:text-5xl" : "text-[32px] text-white"
                  )}
                >
                  {formatPrice(price)}
                </strong>
                {unit ? <span className="text-[15px] text-zinc-400">{unit}</span> : null}
              </p>
            </>
          ) : (
            <>
              {product.duration_label ? (
                <p className="text-[13px] text-zinc-400">Thời hạn {product.duration_label}</p>
              ) : null}
              <p className={cn("text-2xl font-extrabold leading-tight", featured ? "text-gold-400" : "text-white")}>
                Liên hệ để báo giá
              </p>
            </>
          )}
        </div>
        <QuoteButton
          featured={featured}
          product={{ name: product.name, code: product.code, duration_label: product.duration_label }}
        />
      </div>
    </article>
  );
}
