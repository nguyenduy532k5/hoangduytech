"use client";

import { MessageCircle, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ContactLink } from "@/components/contact/ContactLink";
import { useContact } from "@/components/contact/ContactProvider";

/** Nút chat nổi góc dưới phải (desktop). Mobile dùng thanh liên hệ dính chân màn hình. */
export function FloatingChat() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { hoursLabel, offNotice, zaloId, telegramUsername } = useContact();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!zaloId && !telegramUsername) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 md:flex">
      {open ? (
        <div id="floating-chat" className="w-72 rounded-card border border-gold-500/40 bg-zinc-950 p-4 shadow-2xl shadow-black">
          <p className="font-bold">Nhắn shop để được báo giá</p>
          <p className="mt-1 text-[13px] text-zinc-400">Giờ trực: {hoursLabel}</p>
          {offNotice ? <p className="mt-1 text-[13px] font-semibold text-gold-300">{offNotice}</p> : null}
          <div className="mt-3 grid gap-2">
            <ContactLink channel="zalo" position="nut_noi" className="btn-zalo">
              Nhắn Zalo
            </ContactLink>
            <ContactLink channel="telegram" position="nut_noi" className="btn-telegram">
              Nhắn Telegram
            </ContactLink>
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="floating-chat"
        className="btn-gold min-h-14 rounded-full px-6 shadow-2xl"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        {open ? "Đóng" : "Chat báo giá"}
      </button>
    </div>
  );
}
