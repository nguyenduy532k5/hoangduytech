"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Shield, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { QuoteButton } from "@/components/contact/QuoteButton";
import { AiLogo } from "@/components/products/AiLogo";
import { formatPrice, PLAN_LABELS, priceUnit } from "@/lib/catalog/format";
import { cn } from "@/lib/cn";
import { trackViewContent } from "@/lib/tracking";
import type { PlanType } from "@/types/domain";

export type ShowcasePlan = {
  id: string;
  name: string;
  code: string | null;
  plan_type: PlanType | null;
  duration_label: string | null;
  price_from_vnd: number | null;
  original_price_vnd: number | null;
  warranty: string | null;
  in_stock: boolean;
  badge: string | null;
};

export type ShowcaseAi = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  plans: ShowcasePlan[];
};

/**
 * Vị trí lòng bàn tay trái trong ảnh nhân vật, tính theo tỉ lệ khung ảnh (0–1).
 * Trên máy tính ảnh rộng 56% khung hero, nằm dưới thanh menu. Đổi ảnh khác thì chỉnh hai số này
 * cho logo đáp đúng bàn tay.
 */
const PALM = { x: 0.098, y: 0.47 };
const FLY_SECONDS = 0.6;
const EASE = [0.22, 1, 0.36, 1] as const;

type Dock = { slug: string; left: number; top: number; size: number; instant: boolean };

const matches = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches;
const canFly = () => matches("(min-width: 768px)") && !matches("(prefers-reduced-motion: reduce)");

function setUrl(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("sp", slug);
  else url.searchParams.delete("sp");
  window.history.replaceState(null, "", url);
}

export function HeroShowcase({ items, heroSrc }: { items: ShowcaseAi[]; heroSrc: string | null }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<string | null>(null);
  const [dock, setDock] = useState<Dock | null>(null);
  const [away, setAway] = useState<ReadonlySet<string>>(new Set());
  const [wide, setWide] = useState(false);
  const [stage, setStage] = useState<{ x: number; s: number } | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const logoRefs = useRef(new Map<string, HTMLElement>());
  const tileRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<string | null>(null);

  const ai = items.find((item) => item.slug === selected) ?? null;

  const measure = useCallback((slug: string, instant: boolean): Dock | null => {
    const box = boxRef.current?.getBoundingClientRect();
    const logo = logoRefs.current.get(slug)?.getBoundingClientRect();
    if (!box || !logo) return null;
    return { slug, left: logo.left - box.left, top: logo.top - box.top, size: logo.width, instant };
  }, []);

  const open = useCallback(
    (slug: string, options: { instant?: boolean; focus?: boolean } = {}) => {
      const target = items.find((item) => item.slug === slug);
      if (!target) return;
      setSelected(slug);
      setDock(canFly() ? measure(slug, Boolean(options.instant)) : null);
      setUrl(slug);
      lastFocus.current = slug;
      if (!options.instant) trackViewContent(target.name);
      if (options.focus) requestAnimationFrame(() => closeRef.current?.focus());
    },
    [items, measure]
  );

  const close = useCallback((restoreFocus = true) => {
    setSelected(null);
    setDock(null);
    setUrl(null);
    const slug = lastFocus.current;
    if (restoreFocus && slug) requestAnimationFrame(() => tileRefs.current.get(slug)?.focus());
  }, []);

  // Cỡ màn hình
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Link riêng /?sp=chatgpt: mở sẵn khung, logo nằm ngay trên tay
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("sp");
    if (slug) open(slug, { instant: true });
    // chỉ chạy lần đầu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Esc đóng khung (bỏ qua khi hộp thoại liên hệ đang mở: Esc đóng hộp đó trước)
  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, close]);

  // Đổi cỡ cửa sổ thì đo lại vị trí ô logo
  useEffect(() => {
    if (!dock) return;
    const slug = dock.slug;
    const onResize = () => {
      if (!canFly()) return setDock(null);
      setDock((current) => (current ? (measure(slug, true) ?? current) : current));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [dock?.slug, measure]);

  // Khung sản phẩm mở thì dồn tiêu đề và hàng logo sang trái, thu nhỏ vừa phần còn trống để không bị che
  const panelOpen = ai !== null;
  useEffect(() => {
    if (!panelOpen || !wide) {
      setStage(null);
      return;
    }
    const fit = () => {
      const section = sectionRef.current?.getBoundingClientRect();
      const box = boxRef.current?.getBoundingClientRect();
      if (!section || !box) return;
      const panelWidth = Math.max(336, Math.min(416, section.width * 0.42));
      const rowWidth = box.width * (items.length * 0.073 + Math.max(0, items.length - 1) * 0.02);
      const room = section.width - panelWidth - 32;
      setStage({ x: -panelWidth / 2, s: Math.min(1, room / rowWidth) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [panelOpen, wide, items.length]);

  const markAway = useCallback((slug: string, isAway: boolean) => {
    setAway((current) => {
      const next = new Set(current);
      if (isAway) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }, []);

  const box = boxRef.current?.getBoundingClientRect();
  const picture = pictureRef.current?.getBoundingClientRect();
  const target =
    dock && box && picture
      ? { x: picture.left - box.left + picture.width * PALM.x, y: picture.top - box.top + picture.height * PALM.y }
      : null;

  return (
    <section ref={sectionRef} data-hero className="relative overflow-hidden bg-black md:-mt-20">
      {/* Bấm ra ngoài thì đóng. Nằm dưới ô logo và khung sản phẩm. */}
      {ai ? (
        <div aria-hidden="true" onClick={() => close(false)} className="fixed inset-0 z-[55] bg-black/60 md:absolute md:z-10 md:bg-transparent" />
      ) : null}

      <div
        ref={boxRef}
        className="relative mx-auto w-full md:aspect-video md:w-[min(100%,calc(100svh*16/9))]"
      >
        <div ref={pictureRef} className="hero-fade relative aspect-[3/2] w-full md:absolute md:left-1/2 md:top-[max(8.6%,5.4rem)] md:w-[56.25%] md:-translate-x-1/2 md:[mask-image:linear-gradient(to_bottom,black_80%,transparent_98%)]">
          {heroSrc ? (
            <Image
              src={heroSrc}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-contain"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,255,255,0.1),transparent_60%)]" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent md:hidden" />
        </div>

        <div
          style={stage ? { transform: `translateX(${stage.x}px) scale(${stage.s})` } : undefined}
          className="relative z-20 -mt-12 px-4 pb-8 text-center md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:origin-bottom md:px-0 md:pb-[2.2%] md:transition-transform md:duration-300 md:ease-out motion-reduce:transition-none"
        >
          <h1 className="text-balance text-[26px] font-bold leading-tight text-white md:text-[clamp(1.5rem,3.1vw,2.75rem)]">
            Mọi công cụ AI, trong một chạm
          </h1>
          <p className="mt-1 text-[15px] text-zinc-300 md:mt-2 md:text-[clamp(0.9rem,1.7vw,1.5rem)]">
            Chọn một công cụ để xem gói và giá
          </p>

          <ul
            aria-label="Các công cụ AI"
            className="mx-auto mt-5 grid max-w-md grid-cols-4 gap-x-3 gap-y-4 md:mt-[2.2%] md:flex md:max-w-none md:flex-wrap md:justify-center md:gap-[2%]"
          >
            {items.map((item, index) => {
              const active = item.slug === selected;
              return (
                <li key={item.id} className="md:w-[7.3%]">
                  <button
                    type="button"
                    ref={(node) => {
                      if (node) tileRefs.current.set(item.slug, node);
                      else tileRefs.current.delete(item.slug);
                    }}
                    onClick={() => (active ? close() : open(item.slug, { focus: true }))}
                    aria-pressed={active}
                    aria-controls="hero-panel"
                    style={{ animationDelay: `${0.3 + index * 0.05}s` }}
                    className={cn(
                      "hero-rise group flex w-full flex-col items-center gap-2 transition-opacity duration-300 focus-visible:outline-none",
                      selected && !active && "opacity-60 hover:opacity-90"
                    )}
                  >
                    <span
                      className={cn(
                        "flex aspect-square w-full items-center justify-center rounded-2xl border bg-black transition duration-200 md:rounded-[15%] group-hover:-translate-y-[6px] group-focus-visible:ring-2 group-focus-visible:ring-white",
                        active ? "border-2 border-white bg-zinc-900" : "border-white/25 group-hover:border-white/70"
                      )}
                    >
                      <span
                        ref={(node) => {
                          if (node) logoRefs.current.set(item.slug, node);
                          else logoRefs.current.delete(item.slug);
                        }}
                        className="block w-[54%]"
                        style={{ visibility: away.has(item.slug) ? "hidden" : "visible" }}
                      >
                        <AiLogo
                          name={item.name}
                          slug={item.slug}
                          logoUrl={item.logo_url}
                          size={64}
                          className="!h-auto !w-full aspect-square"
                        />
                      </span>
                    </span>
                    <span className="text-[13px] font-medium text-zinc-200 md:text-[clamp(0.75rem,1.25vw,1.1rem)]">
                      {item.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Logo bay từ hàng dưới lên lòng bàn tay (chỉ trên máy tính, tắt khi bật giảm chuyển động) */}
        <AnimatePresence>
          {dock && target && ai ? (
            <FlyingLogo key={dock.slug} dock={dock} target={target} ai={ai} onAway={markAway} />
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {ai ? <AiPanel key="panel" ai={ai} wide={wide} reduce={Boolean(reduce)} closeRef={closeRef} onClose={() => close()} /> : null}
      </AnimatePresence>
    </section>
  );
}

function FlyingLogo({
  dock,
  target,
  ai,
  onAway
}: {
  dock: Dock;
  target: { x: number; y: number };
  ai: ShowcaseAi;
  onAway: (slug: string, away: boolean) => void;
}) {
  const { slug, left, top, size, instant } = dock;

  // Ô logo ở hàng dưới để trống trong lúc logo đang ở trên tay; khi bay về xong mới hiện lại
  useEffect(() => {
    onAway(slug, true);
    return () => onAway(slug, false);
  }, [slug, onAway]);

  const home = { x: 0, y: 0, scale: 1 };
  const palm = { x: target.x - size / 2 - left, y: target.y - size / 2 - top, scale: 1.25 };

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-[25] drop-shadow-[0_0_18px_rgba(255,255,255,0.35)]"
      style={{ left, top, width: size, height: size }}
      initial={instant ? palm : home}
      animate={palm}
      exit={{ ...home, transition: { duration: 0.45, ease: EASE } }}
      transition={{ duration: instant ? 0 : FLY_SECONDS, ease: EASE }}
    >
      <AiLogo name={ai.name} slug={ai.slug} logoUrl={ai.logo_url} size={size} />
    </motion.div>
  );
}

function AiPanel({
  ai,
  wide,
  reduce,
  closeRef,
  onClose
}: {
  ai: ShowcaseAi;
  wide: boolean;
  reduce: boolean;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const titleId = useId();
  const hidden = wide ? { x: "100%" } : { y: "100%" };

  return (
    <motion.aside
      id="hero-panel"
      role="dialog"
      aria-modal={wide ? undefined : true}
      aria-labelledby={titleId}
      initial={hidden}
      animate={{ x: 0, y: 0 }}
      exit={hidden}
      transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE }}
      className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[82svh] flex-col rounded-t-2xl border-t border-white/20 bg-zinc-950 text-zinc-50 shadow-2xl md:absolute md:inset-x-auto md:bottom-0 md:right-0 md:top-20 md:z-30 md:max-h-none md:w-[min(26rem,42%)] md:min-w-[21rem] md:rounded-none md:border-l md:border-t-0"
    >
      <div className="flex items-center gap-3 border-b border-white/10 p-4">
        <AiLogo name={ai.name} slug={ai.slug} logoUrl={ai.logo_url} size={40} />
        <h2 id={titleId} className="min-w-0 flex-1 truncate text-lg font-bold">
          {ai.name}
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="flex h-11 w-11 items-center justify-center rounded-btn hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {ai.plans.length ? (
          ai.plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 p-5 text-center">
            <p className="font-semibold">Chưa có gói {ai.name} trên web.</p>
            <p className="mt-1 text-[15px] text-zinc-400">Nhắn shop để được báo giá trực tiếp.</p>
            <ContactButtons position="trong" aiName={ai.name} className="mt-4 justify-center" />
          </div>
        )}
      </div>
    </motion.aside>
  );
}

function PlanCard({ plan }: { plan: ShowcasePlan }) {
  const unit = priceUnit(plan.duration_label);
  const chip = "rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[13px] text-zinc-200";

  return (
    <article className={cn("rounded-2xl border border-white/10 bg-white/[0.03] p-4", !plan.in_stock && "opacity-70")}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold leading-snug">{plan.name}</h3>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
            plan.in_stock ? "bg-white/15 text-white" : "bg-white/5 text-zinc-500"
          )}
        >
          {plan.in_stock ? "Còn hàng" : "Hết hàng"}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {plan.plan_type ? <span className={chip}>{PLAN_LABELS[plan.plan_type]}</span> : null}
        {plan.duration_label ? <span className={chip}>{plan.duration_label}</span> : null}
        {plan.badge ? <span className={chip}>{plan.badge}</span> : null}
      </div>

      {plan.warranty ? (
        <p className="mt-3 flex items-start gap-2 text-[15px] text-zinc-300">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          {plan.warranty}
        </p>
      ) : null}

      <div className="mt-3">
        {plan.price_from_vnd ? (
          <>
            {plan.original_price_vnd && plan.original_price_vnd > plan.price_from_vnd ? (
              <p className="text-[13px] text-zinc-400">
                Giá hãng <s>{formatPrice(plan.original_price_vnd)}</s>
              </p>
            ) : null}
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-[15px] text-zinc-400">Từ</span>
              <strong className="text-3xl font-extrabold leading-tight">{formatPrice(plan.price_from_vnd)}</strong>
              {unit ? <span className="text-[15px] text-zinc-400">{unit}</span> : null}
            </p>
          </>
        ) : (
          <p className="text-xl font-extrabold">Liên hệ để báo giá</p>
        )}
      </div>

      <div className="mt-3">
        {plan.in_stock ? (
          <QuoteButton product={{ name: plan.name, code: plan.code, duration_label: plan.duration_label }} />
        ) : (
          <span
            aria-disabled="true"
            className="btn w-full cursor-not-allowed border border-white/10 bg-white/5 text-zinc-400"
          >
            Tạm hết hàng
          </span>
        )}
      </div>
    </article>
  );
}
