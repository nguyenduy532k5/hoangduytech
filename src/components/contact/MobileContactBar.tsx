"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ContactLink } from "@/components/contact/ContactLink";
import { useContact } from "@/components/contact/ContactProvider";
import { cn } from "@/lib/cn";

/** Thanh Zalo / Telegram dính chân màn hình (mobile), hiện khi đã cuộn qua hero */
export function MobileContactBar() {
  const pathname = usePathname();
  const { offNotice, zaloId, telegramUsername } = useContact();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      // Trang không có hero thì hiện luôn
      setVisible(!hero || hero.getBoundingClientRect().bottom < 64);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  if (!zaloId && !telegramUsername) return null;

  return (
    <div
      data-testid="mobile-contact-bar"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-gold-500/30 bg-black/95 px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 transition-[transform,visibility] duration-200 md:hidden",
        visible ? "visible translate-y-0" : "invisible translate-y-full"
      )}
    >
      {offNotice ? <p className="mb-1 text-center text-[13px] font-semibold text-gold-300">{offNotice}</p> : null}
      <div className="flex gap-2">
        <ContactLink channel="zalo" position="thanh_mobile" className="btn-zalo flex-1">
          Zalo
        </ContactLink>
        <ContactLink channel="telegram" position="thanh_mobile" className="btn-telegram flex-1">
          Telegram
        </ContactLink>
      </div>
    </div>
  );
}
