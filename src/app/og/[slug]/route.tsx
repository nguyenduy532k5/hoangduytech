import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { formatPrice, minMonthlyPrice } from "@/lib/catalog/format";
import { getCatalog, getSettings } from "@/lib/catalog/server";
import { BRAND } from "@/lib/site/config";

export const revalidate = 60;

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return [{ slug: "home" }, ...categories.map((c) => ({ slug: c.slug }))];
}

const asset = (path: string) => readFile(join(process.cwd(), "src/assets", path));
const font = (file: string) => asset(`fonts/${file}`);

/** Ảnh chia sẻ 1200×630 cho trang chủ (/og/home) và từng trang AI (/og/<slug>) */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ categories, products, failed }, settings, regular, extraBold] = await Promise.all([
    getCatalog(),
    getSettings(),
    font("BeVietnamPro-Regular.ttf"),
    font("BeVietnamPro-ExtraBold.ttf")
  ]);
  const category = categories.find((c) => c.slug === slug);
  if (slug !== "home" && !category && !failed) return new Response("Not found", { status: 404 });

  const min = minMonthlyPrice(category ? products.filter((p) => p.category_id === category.id) : products);
  const title = category ? `Gói ${category.name}` : settings.hero_title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#000000",
          color: "#FFFFFF",
          fontFamily: "Be Vietnam Pro"
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 72px",
            borderTop: "12px solid #F2B705",
            background: "linear-gradient(90deg, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0.35) 100%)"
          }}
        >
          <div style={{ display: "flex", fontSize: 36, fontWeight: 800, color: "#FFD012" }}>{BRAND}</div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 940 }}>
            <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.2 }}>{title}</div>
            <div style={{ display: "flex", marginTop: 20, fontSize: 44, color: "#FFE13D" }}>
              {min ? `Chỉ từ ${formatPrice(min)}/tháng` : "Nhắn shop để được báo giá"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
            <div style={{ display: "flex", background: "#0068FF", borderRadius: 14, padding: "14px 32px" }}>Zalo</div>
            <div style={{ display: "flex", background: "#229ED9", borderRadius: 14, padding: "14px 32px", marginLeft: 16 }}>
              Telegram
            </div>
            <div style={{ display: "flex", marginLeft: 28, color: "#D4D4D8" }}>Báo giá và hỗ trợ cài đặt</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Be Vietnam Pro", data: regular, weight: 400 },
        { name: "Be Vietnam Pro", data: extraBold, weight: 800 }
      ]
    }
  );
}
