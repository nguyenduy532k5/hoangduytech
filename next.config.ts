import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Không stream thẻ meta: trang /san-pham luôn có sẵn tiêu đề, mô tả, ảnh chia sẻ trong <head>
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  // Ảnh OG đọc font từ đĩa lúc chạy
  outputFileTracingIncludes: {
    "/og/[slug]": ["./src/assets/fonts/*.ttf"],
  },
};

export default nextConfig;
