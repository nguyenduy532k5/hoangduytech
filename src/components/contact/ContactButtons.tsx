import { ContactLink } from "@/components/contact/ContactLink";
import { cn } from "@/lib/cn";
import type { Position } from "@/lib/tracking";

/** Cặp nút Zalo + Telegram dùng chung */
export function ContactButtons({
  position,
  aiName,
  className
}: {
  position: Position;
  aiName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap", className)}>
      <ContactLink channel="zalo" position={position} aiName={aiName} className="btn-zalo min-h-12 px-6">
        Nhắn Zalo
      </ContactLink>
      <ContactLink channel="telegram" position={position} aiName={aiName} className="btn-telegram min-h-12 px-6">
        Nhắn Telegram
      </ContactLink>
    </div>
  );
}
