"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ContactLink } from "@/components/contact/ContactLink";
import { cn } from "@/lib/cn";
import { BRAND } from "@/lib/site/config";

const NAV = [
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/#san-pham", label: "Bảng giá" },
  { href: "/chinh-sach", label: "Bảo hành" },
  { href: "/lien-he", label: "Liên hệ" }
];

export function SiteHeader({ tagline }: { tagline: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const link = (item: (typeof NAV)[number]) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setOpen(false)}
      aria-current={!item.href.includes("#") && pathname.startsWith(item.href) ? "page" : undefined}
      className={cn(
        "btn justify-start hover:bg-zinc-800/60 md:justify-center md:px-5 md:text-lg",
        !item.href.includes("#") && pathname.startsWith(item.href) ? "text-white underline underline-offset-8" : "text-zinc-200 hover:text-white"
      )}
    >
      {item.label}
    </Link>
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-black/90 md:bg-black/80 md:backdrop-blur-xl",
        pathname === "/" ? "border-transparent" : "border-white/10"
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-2 md:h-20 md:!px-14">
        <Link href="/" className="group flex min-h-11 items-center gap-2">
          <Image src="/images/hd-mark.png" alt="" width={257} height={155} priority className="h-7 w-auto md:h-9" />
          <span className="whitespace-nowrap text-sm font-bold uppercase tracking-wide md:text-lg">{BRAND}</span>
          <span className="sr-only">{tagline}</span>
        </Link>

        <nav aria-label="Menu chính" className="hidden items-center gap-1 md:flex">
          {NAV.map(link)}
        </nav>

        <div className="flex items-center gap-1">
          <ContactLink channel="zalo" position="header" className="btn-zalo px-3 text-sm md:hidden">
            <span>
              <span className="max-[359px]:hidden">Nhắn </span>Zalo
            </span>
          </ContactLink>
          <Link
            href="/login"
            className="hidden min-h-10 items-center rounded-btn bg-white px-4 text-sm font-semibold text-black transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black md:inline-flex md:min-h-11 md:text-lg"
          >
            Đăng nhập
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            className="flex h-11 w-11 items-center justify-center rounded-btn hover:bg-zinc-800 md:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-menu" aria-label="Menu" className="border-t border-zinc-800 bg-black md:hidden">
          <div className="container-page flex flex-col py-2">{NAV.map(link)}</div>
        </nav>
      ) : null}
    </header>
  );
}
