# Hoàng Duy Tech

Web bán tài khoản AI (ChatGPT, Claude, Gemini, Grok, CapCut, Canva, Midjourney, Perplexity). Khách chọn công cụ trên trang chủ để xem gói, giá, bảo hành, tình trạng hàng, rồi nhắn Zalo hoặc Telegram để chốt đơn.

## Công nghệ
- Next.js 15 (App Router), React 19, Tailwind, Framer Motion
- Supabase: database, đăng nhập staff, lưu ảnh
- Deploy: Vercel

## Chạy local
1. `cp docs/env.example .env.local` rồi điền giá trị của project Supabase của bạn.
2. Tạo database theo `docs/SETUP.md` và `docs/V1_SETUP.md`, sau đó chạy `supabase/migrations/add_stock_warranty.sql`.
3. Bỏ ảnh nhân vật vào `public/images/hero-person.png` (hoặc `.webp`, `.jpg`, tỉ lệ 16:9).
4. `npm install` rồi `npm run dev`.

## Trang quản trị
Đăng nhập tại `/admin` bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Tên và logo AI nằm ở mục AI (danh mục), gói, giá, bảo hành, còn/hết hàng nằm ở mục Sản phẩm.
