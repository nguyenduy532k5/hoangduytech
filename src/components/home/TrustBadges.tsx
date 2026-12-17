import { ShieldCheck, UserRound, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";

const BADGES = [
  { icon: ShieldCheck, label: "Bảo hành theo gói" },
  { icon: Wrench, label: "Hỗ trợ cài đặt" },
  { icon: UserRound, label: "Người thật trả lời" }
];

export function TrustBadges({ variant = "plain", className }: { variant?: "plain" | "chips"; className?: string }) {
  const chips = variant === "chips";

  return (
    <ul
      className={cn(
        "flex flex-wrap",
        chips ? "gap-3" : "mt-6 justify-center gap-x-6 gap-y-2 md:mt-10",
        className
      )}
    >
      {BADGES.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className={cn(
            "flex items-center gap-2 text-[13px] font-semibold text-zinc-200",
            chips && "rounded-full border border-white/10 bg-black/40 px-4 py-2 backdrop-blur-md"
          )}
        >
          <Icon className="h-5 w-5 text-gold-400" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
