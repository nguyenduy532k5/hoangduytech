import type { Metadata } from "next";
import { Clock, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { ContactLink } from "@/components/contact/ContactLink";
import { formatHours, offHoursNotice, zaloHref } from "@/lib/contact";
import { getSettings } from "@/lib/catalog/server";
import { pageMetadata } from "@/lib/seo";
import { BRAND } from "@/lib/site/config";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: `Liên hệ Zalo, Telegram, giờ trực | ${BRAND}`,
  description: `Nhắn Zalo hoặc Telegram cho ${BRAND} để được báo giá gói tài khoản AI. Xem số điện thoại, email và giờ trực.`,
  path: "/lien-he"
});

export default async function ContactPage() {
  const settings = await getSettings();
  const { zalo_numbers: zalo, telegram_username: telegram, phone, email, support_hours: hours } = settings;
  const card = "panel p-6";

  return (
    <div>
      <div className="container-page max-w-3xl py-8 md:py-16">
        <h1 className="section-title">Liên hệ</h1>
        <p className="mt-2 text-zinc-400">Nhắn shop để được báo giá và hỗ trợ cài đặt.</p>

        <div className={`${card} mt-6 flex items-start gap-3`}>
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
          <div>
            <p className="font-bold">Giờ trực: {formatHours(hours)}</p>
            <p className="mt-1 text-[15px] text-zinc-400">
              Ngoài giờ bạn vẫn nhắn được. {offHoursNotice(hours)}.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {zalo.length ? (
            <section className={card}>
              <h2 className="text-lg font-bold">Zalo</h2>
              <ul className="mt-3 space-y-3">
                {zalo.map((item) => (
                  <li key={item.number}>
                    <ContactLink channel="zalo" position="lien_he" number={item.number} className="btn-zalo min-h-12 w-full">
                      Zalo {item.number}
                    </ContactLink>
                    <p className="mt-1 break-all text-[13px] text-zinc-400">
                      {item.from && item.to ? `Trực ${item.from} – ${item.to} · ` : ""}
                      {zaloHref(item.number)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {telegram ? (
            <section className={card}>
              <h2 className="text-lg font-bold">Telegram</h2>
              <ContactLink
                channel="telegram"
                position="lien_he"
                className="btn-telegram mt-3 min-h-12 w-full whitespace-normal [overflow-wrap:anywhere]"
              >
                <span className="sr-only">Nhắn Telegram </span>@{telegram}
              </ContactLink>
              <p className="mt-1 break-all text-[13px] text-zinc-400">https://t.me/{telegram}</p>
            </section>
          ) : null}
        </div>

        {!zalo.length && !telegram && !phone && !email ? (
          <div className={`${card} mt-4 text-center`}>
            <p className="font-bold">Kênh liên hệ đang được cập nhật</p>
            <p className="mt-1 text-[15px] text-zinc-400">Bạn vui lòng quay lại sau ít phút hoặc xem trang Chính sách trong lúc chờ.</p>
          </div>
        ) : null}

        {phone || email ? (
          <div className={`${card} mt-4 space-y-1`}>
            {phone ? (
              <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex min-h-11 items-center gap-3 font-semibold">
                <Phone className="h-5 w-5 text-gold-400" aria-hidden="true" />
                {phone}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="flex min-h-11 items-center gap-3 break-all font-semibold">
                <Mail className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
                {email}
              </a>
            ) : null}
          </div>
        ) : null}

        <p className="mt-6 text-[15px] text-zinc-400">
          Điều kiện bảo hành, hoàn tiền và thanh toán:{" "}
          <Link href="/chinh-sach" className="font-semibold text-gold-300 underline">
            trang Chính sách
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
