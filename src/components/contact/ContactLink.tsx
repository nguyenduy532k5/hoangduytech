"use client";

import { MessageCircle, Send } from "lucide-react";
import { useContact } from "@/components/contact/ContactProvider";
import { copyText } from "@/lib/clipboard";
import { telegramHref, zaloHref, type Channel, type ContactProduct } from "@/lib/contact";
import { trackContact, type Position } from "@/lib/tracking";

type Props = {
  channel: Channel;
  position: Position;
  product?: ContactProduct | null;
  aiName?: string | null;
  /** Chỉ định đúng số Zalo (trang Liên hệ liệt kê từng số) */
  number?: string;
  className?: string;
  children?: React.ReactNode;
};

/** Mọi nút Zalo / Telegram trên web đều là thẻ <a> thường để trình duyệt trong app không chặn */
export function ContactLink({ channel, position, product, aiName, number, className, children }: Props) {
  const { zaloId, telegramUsername, messageFor, showToast } = useContact();
  const message = messageFor(product, aiName);

  const zalo = number ?? zaloId;
  const href =
    channel === "zalo"
      ? zalo && zaloHref(zalo)
      : telegramUsername && telegramHref(telegramUsername, message);
  if (!href) return null;

  const Icon = channel === "zalo" ? MessageCircle : Send;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-channel={channel}
      data-position={position}
      className={className}
      onClick={(event) => {
        if (channel === "zalo") {
          // Zalo không điền sẵn tin nhắn được nên copy trước khi chuyển
          const dialog = event.currentTarget.closest("dialog");
          void copyText(message, dialog).then((copied) =>
            showToast(
              copied
                ? `Đã copy ${product?.code ? "mã gói" : "tin nhắn"}, dán vào Zalo để shop báo giá nhanh`
                : "Chưa copy được tin nhắn, bạn gõ tên gói khi nhắn shop nhé"
            )
          );
        }
        trackContact({ channel, position, code: product?.code, name: product?.name ?? aiName });
      }}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {children}
    </a>
  );
}
