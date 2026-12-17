"use client";

import { useEffect, useRef, useState } from "react";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { ProductCard } from "@/components/products/ProductCard";
import type { AiTab, CardProduct } from "@/lib/catalog/view";
import { cn } from "@/lib/cn";
import { trackViewContent } from "@/lib/tracking";

type Props = {
  products: CardProduct[];
  tabs: AiTab[];
  initialAi?: string | null;
  /** Gói hiện ở tab "Tất cả" (trang chủ chỉ hiện gói nổi bật) */
  defaultIds?: string[];
  /** Ghi tab đang chọn lên URL (?ai=…) để làm link quảng cáo */
  syncUrl?: boolean;
  heading?: "h2" | "h3";
};

export function ProductBrowser({ products, tabs, initialAi, defaultIds, syncUrl, heading }: Props) {
  const [selected, setSelected] = useState<string | null>(initialAi ?? null);
  const scroller = useRef<HTMLDivElement>(null);

  // Mở link ?ai=... thì cuộn thanh tab tới đúng tab đang chọn
  useEffect(() => {
    const box = scroller.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (box && active) box.scrollLeft = active.offsetLeft - 16;
  }, []);

  const tab = tabs.find((t) => t.slug === selected);
  const visible = selected
    ? products.filter((p) => p.ai?.slug === selected)
    : defaultIds
      ? products.filter((p) => defaultIds.includes(p.id))
      : products;

  const featured = visible.filter((p) => p.is_featured);
  const spotlight = featured.length === 1 && visible.length > 1 ? featured[0].id : null;

  function select(slug: string | null) {
    if (slug === selected) return;
    setSelected(slug);
    if (syncUrl) {
      const url = new URL(window.location.href);
      if (slug) url.searchParams.set("ai", slug);
      else url.searchParams.delete("ai");
      window.history.replaceState(null, "", url);
    }
    const next = tabs.find((t) => t.slug === slug);
    if (next) trackViewContent(next.name);
  }

  return (
    <div>
      {tabs.length ? (
        <div
          ref={scroller}
          role="group"
          aria-label="Lọc theo AI"
          className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:justify-center md:px-1"
        >
          {[{ slug: null, name: "Tất cả" }, ...tabs].map((item) => {
            const active = item.slug === selected;
            return (
              <a
                key={item.slug ?? "all"}
                href={item.slug ? `/san-pham?ai=${item.slug}` : "/san-pham"}
                aria-current={active ? "true" : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  select(item.slug);
                }}
                className={cn(
                  "btn shrink-0 whitespace-nowrap rounded-full border",
                  active
                    ? "border-gold-400 bg-gold-500/20 text-gold-200"
                    : "border-white/10 bg-black/50 text-zinc-200 hover:bg-white/10"
                )}
              >
                {item.name}
              </a>
            );
          })}
        </div>
      ) : null}

      {visible.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:mt-10 md:gap-6 lg:grid-cols-4">
          {visible.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              heading={heading}
              // Gói nổi bật duy nhất được thẻ rộng gấp đôi
              className={product.id === spotlight ? "sm:col-span-2" : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="panel mt-6 border-dashed p-6 text-center">
          <p className="font-semibold">
            {tab ? `Chưa có gói ${tab.name} trên web.` : "Chưa có gói nào được đăng trên web."}
          </p>
          <p className="mt-1 text-[15px] text-zinc-400">Nhắn shop để được báo giá trực tiếp.</p>
          <ContactButtons position="trong" aiName={tab?.name} className="mt-4 justify-center" />
        </div>
      )}
    </div>
  );
}
