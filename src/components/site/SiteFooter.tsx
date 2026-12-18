import { Facebook, Mail, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { formatHours } from "@/lib/contact";
import { BRAND } from "@/lib/site/config";
import { normalizeFacebookUrl, normalizeTiktokUrl } from "@/lib/socialLinks";
import type { SiteSettings } from "@/types/domain";

const COLUMNS = [
  {
    title: "Sản phẩm",
    links: [
      { href: "/san-pham", label: "Bảng giá" },
      { href: "/#cam-ket", label: "Cam kết" },
      { href: "/#faq", label: "Câu hỏi thường gặp" }
    ]
  },
  {
    title: "Hỗ trợ",
    links: [
      { href: "/#cach-mua", label: "Cách mua" },
      { href: "/lien-he", label: "Liên hệ" }
    ]
  },
  {
    title: "Pháp lý",
    links: [
      { href: "/chinh-sach#bao-hanh", label: "Chính sách bảo hành" },
      { href: "/chinh-sach#hoan-tien", label: "Chính sách hoàn tiền" },
      { href: "/chinh-sach#bao-mat", label: "Chính sách bảo mật" }
    ]
  }
];

function TiktokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82c-.9-.98-1.4-2.25-1.4-3.57h-3.05v13.9c0 1.56-1.27 2.83-2.83 2.83a2.83 2.83 0 0 1-2.83-2.83 2.83 2.83 0 0 1 2.83-2.83c.29 0 .57.04.83.13V10.4a5.9 5.9 0 0 0-.83-.06A5.88 5.88 0 0 0 3.5 16.22a5.88 5.88 0 0 0 5.88 5.88 5.88 5.88 0 0 0 5.88-5.88V9.01a8.2 8.2 0 0 0 4.79 1.53V7.5a4.83 4.83 0 0 1-3.45-1.68z" />
    </svg>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const facebook = normalizeFacebookUrl(settings.facebook_url);
  const tiktok = normalizeTiktokUrl(settings.tiktok_url);
  const row = "flex min-h-11 items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-gold-400";
  const social =
    "flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-400 transition hover:border-gold-500/50 hover:bg-gold-500/10 hover:text-gold-400";

  return (
    // Chừa chỗ cho thanh liên hệ mobile
    <footer className="relative isolate border-t border-zinc-800 bg-black pb-20 md:pb-0">
      <div className="container-page grid gap-8 py-12 md:grid-cols-2 md:py-16 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="group inline-flex min-h-11 items-center gap-2">
            <Image src="/images/hd-mark.png" alt="" width={257} height={155} className="h-7 w-auto" />
            <span className="text-base font-bold tracking-wide">{BRAND}</span>
          </Link>
          <p className="mt-4 text-sm font-semibold text-zinc-300">{settings.slogan}</p>
          <p className="mt-2 text-sm text-zinc-400">Giờ trực: {formatHours(settings.support_hours)}</p>

          <div className="mt-3">
            {settings.email ? (
              <a href={`mailto:${settings.email}`} className={`${row} break-all`}>
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {settings.email}
              </a>
            ) : null}
            {settings.phone ? (
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className={row}>
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                {settings.phone}
              </a>
            ) : null}
          </div>
          <ContactButtons position="footer" className="mt-3" />
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <nav aria-label={column.title}>
              <h3 className="text-sm font-semibold text-white">{column.title}</h3>
              <ul className="mt-2">
                {column.links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={row}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {column.title === "Pháp lý" && (facebook || tiktok) ? (
              <div className="mt-4 flex gap-3">
                {facebook ? (
                  <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={social}>
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
                {tiktok ? (
                  <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className={social}>
                    <TiktokIcon className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="container-page flex flex-col items-center justify-between gap-2 border-t border-zinc-800 py-6 text-sm text-zinc-400 md:flex-row">
        <p>
          © {new Date().getFullYear()} {BRAND}. All rights reserved.
        </p>
        <Link href="/login" className="text-zinc-500 transition hover:text-white">
          Nhân viên đăng nhập
        </Link>
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent"
      />
    </footer>
  );
}
