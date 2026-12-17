import Image from "next/image";
import { cn } from "@/lib/cn";

type LocalLogo = {
  src: string;
  /** cover: ảnh phủ kín ô; contain: giữ trọn hình, dùng cho logo nền trong suốt */
  fit?: "cover" | "contain";
  /** Thu nhỏ (logo sát mép ảnh) hoặc phóng to (ảnh chừa lề rộng) */
  scale?: number;
  /** Nền trắng phía sau, dùng cho ảnh logo nền trắng */
  white?: boolean;
};

// Logo có sẵn trong public/images, tra theo slug của AI (danh mục)
const LOCAL_LOGOS: Record<string, LocalLogo> = {
  chatgpt: { src: "/images/chatgpt.jpg", scale: 0.82, white: true },
  claude: { src: "/images/claude.jpg" },
  google: { src: "/images/google-one.jpg" },
  grok: { src: "/images/grok.jpg" },
  canva: { src: "/images/canva.jpg" },
  capcut: { src: "/images/capcut.jpg" },
  "phan-mem-khac": { src: "/images/hd-mark.png", fit: "contain" }
};

// Màu nền khi AI chưa có logo (đủ tương phản với chữ trắng)
const COLORS: Record<string, string> = {
  gemini: "#1D4ED8",
  midjourney: "#4338CA",
  copilot: "#0369A1"
};

/** Logo AI: ưu tiên ảnh admin tải lên, rồi ảnh có sẵn, cuối cùng là chữ cái đầu */
export function AiLogo({
  name,
  slug,
  logoUrl,
  size = 40,
  className
}: {
  name: string;
  slug?: string | null;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  // Bo góc theo cỡ ô để che phần góc trắng / đen của ảnh icon
  const box = { width: size, height: size, borderRadius: Math.round(size * 0.28) };

  if (logoUrl) {
    // SVG không cần tối ưu; ảnh ngoài Supabase thì next/image không được phép xử lý
    const optimizable = /^https:\/\/[^/]+\.supabase\.co\//.test(logoUrl) && !/\.svg($|\?)/i.test(logoUrl);
    return (
      <Image
        src={logoUrl}
        alt=""
        width={size}
        height={size}
        unoptimized={!optimizable}
        className={cn("shrink-0 object-contain", className)}
        style={box}
      />
    );
  }

  const local = LOCAL_LOGOS[slug ?? ""];
  if (local) {
    const contain = local.fit === "contain";
    return (
      <span
        aria-hidden="true"
        className={cn(
          "relative block shrink-0 overflow-hidden",
          !contain && "ring-1 ring-inset ring-white/15",
          local.white && "bg-white",
          className
        )}
        style={box}
      >
        <Image
          src={local.src}
          alt=""
          fill
          // Gấp đôi cỡ ô để ảnh ngang (16:9) vẫn nét sau khi cắt vuông
          sizes={`${size * 2}px`}
          className={contain ? "object-contain" : "object-cover"}
          style={local.scale ? { transform: `scale(${local.scale})` } : undefined}
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center font-bold text-white", className)}
      style={{ ...box, fontSize: Math.round(size * 0.42), backgroundColor: COLORS[slug ?? ""] ?? "#475569" }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
