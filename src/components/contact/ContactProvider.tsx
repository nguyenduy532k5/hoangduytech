"use client";

import { Check, Clock, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ContactLink } from "@/components/contact/ContactLink";
import {
  buildMessage,
  formatHours,
  isWithin,
  offHoursNotice,
  pickZaloNumber,
  vietnamMinutes,
  type ContactProduct
} from "@/lib/contact";
import { copyText } from "@/lib/clipboard";
import type { Position } from "@/lib/tracking";
import type { SupportHours, ZaloNumber } from "@/types/domain";

export type ContactConfig = {
  zaloNumbers: ZaloNumber[];
  telegramUsername: string | null;
  hours: SupportHours;
  templates: { product: string; general: string };
};

type SheetRequest = {
  product: ContactProduct | null;
  aiName?: string | null;
  position: Position;
  anchor: DOMRect | null;
};

type ContactContextValue = {
  zaloId: string | null;
  telegramUsername: string | null;
  hoursLabel: string;
  /** Chuỗi thông báo ngoài giờ, null khi đang trong giờ trực */
  offNotice: string | null;
  messageFor: (product?: ContactProduct | null, aiName?: string | null) => string;
  openSheet: (request: SheetRequest) => void;
  showToast: (message: string) => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

export function useContact() {
  const value = useContext(ContactContext);
  if (!value) throw new Error("useContact phải nằm trong ContactProvider");
  return value;
}

const SEED_KEY = "vnai_zalo_slot";

/** Số ngẫu nhiên cố định theo trình duyệt: khách quay lại vẫn gặp đúng số cũ trong cùng ca */
function visitorSeed() {
  try {
    const saved = Number(localStorage.getItem(SEED_KEY));
    if (saved > 0 && saved < 1) return saved;
    const seed = Math.random();
    localStorage.setItem(SEED_KEY, String(seed));
    return seed;
  } catch {
    return Math.random();
  }
}

export function ContactProvider({ config, children }: { config: ContactConfig; children: React.ReactNode }) {
  // Trước khi hydrate: dùng số đầu tiên, tránh lệch HTML giữa server và client
  const [clock, setClock] = useState<{ minutes: number; seed: number } | null>(null);
  const [sheet, setSheet] = useState<(SheetRequest & { message: string; copied: boolean }) | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const seed = visitorSeed();
    const tick = () => setClock({ minutes: vietnamMinutes(), seed });
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const zaloId = clock
    ? pickZaloNumber(config.zaloNumbers, clock.minutes, clock.seed)
    : (config.zaloNumbers[0]?.number ?? null);

  const offNotice =
    clock && !isWithin(config.hours.start, config.hours.end, clock.minutes) ? offHoursNotice(config.hours) : null;

  const messageFor = useCallback(
    (product?: ContactProduct | null, aiName?: string | null) => buildMessage(config.templates, product, aiName),
    [config.templates]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 6000);
  }, []);

  const openSheet = useCallback(
    (request: SheetRequest) => {
      const message = messageFor(request.product, request.aiName);
      // Copy ngay trong thao tác bấm của khách (trình duyệt yêu cầu)
      void copyText(message).then((copied) =>
        setSheet((current) => (current && current.message === message ? { ...current, copied } : current))
      );
      setSheet({ ...request, message, copied: false });
    },
    [messageFor]
  );

  const value: ContactContextValue = {
    zaloId,
    telegramUsername: config.telegramUsername,
    hoursLabel: formatHours(config.hours),
    offNotice,
    messageFor,
    openSheet,
    showToast
  };

  return (
    <ContactContext.Provider value={value}>
      {children}
      {sheet ? <ContactSheet sheet={sheet} onClose={() => setSheet(null)} /> : null}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-16 z-[70] flex justify-center px-4"
      >
        {toast ? (
          <div className="max-w-sm rounded-btn border border-gold-500/50 bg-zinc-900 px-4 py-3 text-center text-sm font-semibold text-gold-100 shadow-gold-glow">
            {toast}
          </div>
        ) : null}
      </div>
    </ContactContext.Provider>
  );
}

const POPOVER_WIDTH = 360;

/** Bottom sheet trên mobile, popover cạnh nút bấm trên desktop */
function ContactSheet({
  sheet,
  onClose
}: {
  sheet: SheetRequest & { message: string; copied: boolean };
  onClose: () => void;
}) {
  const { hoursLabel, offNotice } = useContact();
  const ref = useRef<HTMLDialogElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    const anchor = sheet.anchor;
    if (anchor && window.matchMedia("(min-width: 768px)").matches) {
      const height = dialog.offsetHeight;
      const left = Math.max(
        16,
        Math.min(anchor.left + anchor.width / 2 - POPOVER_WIDTH / 2, window.innerWidth - POPOVER_WIDTH - 16)
      );
      const below = anchor.bottom + 8;
      const top =
        below + height <= window.innerHeight - 16 ? below : Math.max(16, anchor.top - height - 8);
      setStyle({ position: "fixed", inset: "auto", margin: 0, left, top, width: POPOVER_WIDTH });
    }
  }, [sheet.anchor]);

  const copiedLabel = sheet.product?.code ? "Đã copy mã gói" : "Đã copy tin nhắn";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // Bấm ra ngoài (backdrop) thì đóng
        if (event.target === ref.current) ref.current?.close();
      }}
      style={style}
      aria-labelledby="contact-sheet-title"
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90vh] w-full max-w-none overflow-y-auto rounded-t-2xl border-t border-gold-500/40 bg-zinc-950 p-0 text-zinc-50 shadow-2xl backdrop:bg-black/75 md:m-auto md:w-[360px] md:rounded-card md:border md:backdrop:bg-black/50"
    >
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="contact-sheet-title" className="text-lg font-bold">
              Liên hệ báo giá
            </h2>
            {sheet.product ? <p className="text-[15px] text-zinc-400">{sheet.product.name}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Đóng"
            className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-btn text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-btn border border-zinc-800 bg-black p-3">
          <p className="select-all text-[15px]">{sheet.message}</p>
          <p className="mt-2 flex items-start gap-1.5 text-[13px] text-zinc-400">
            {sheet.copied ? (
              <>
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                {copiedLabel}, dán vào Zalo để shop báo giá nhanh.
              </>
            ) : (
              "Nhấn giữ đoạn trên để copy rồi dán vào khung chat."
            )}
          </p>
        </div>

        <div className="mt-4 grid gap-2">
          <ContactLink
            channel="zalo"
            position={sheet.position}
            product={sheet.product}
            aiName={sheet.aiName}
            className="btn-zalo min-h-12"
          >
            Nhắn Zalo
          </ContactLink>
          <ContactLink
            channel="telegram"
            position={sheet.position}
            product={sheet.product}
            aiName={sheet.aiName}
            className="btn-telegram min-h-12"
          >
            Nhắn Telegram
          </ContactLink>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-zinc-400">
          <Clock className="h-4 w-4" />
          Giờ trực: {hoursLabel}
        </p>
        {offNotice ? (
          <p className="mt-2 rounded-btn border border-gold-500/30 bg-gold-500/10 px-3 py-2 text-[13px] font-semibold text-gold-200">
            Đang ngoài giờ trực. Bạn cứ nhắn, {offNotice.replace(/^Shop/, "shop")}.
          </p>
        ) : null}
      </div>
    </dialog>
  );
}
