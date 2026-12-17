"use client";

import { useContact } from "@/components/contact/ContactProvider";
import { cn } from "@/lib/cn";
import type { ContactProduct } from "@/lib/contact";

/** Nút "Liên hệ báo giá". Không có JavaScript thì dẫn sang trang Liên hệ. */
export function QuoteButton({ product, featured }: { product: ContactProduct; featured?: boolean }) {
  const { openSheet } = useContact();

  return (
    <a
      href="/lien-he"
      className={cn(featured ? "btn-gold" : "btn-outline border-2", "min-h-12 w-full")}
      aria-haspopup="dialog"
      onClick={(event) => {
        event.preventDefault();
        openSheet({ product, position: "the", anchor: event.currentTarget.getBoundingClientRect() });
      }}
    >
      Liên hệ báo giá
    </a>
  );
}
