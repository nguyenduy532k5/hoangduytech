# Triển khai web v1

## 1. Thứ tự triển khai

1. Sao lưu database Supabase.
2. Chạy `supabase/migrations/v1_storefront.sql` trong Supabase SQL Editor. File này chỉ thêm cột/bảng, chạy lại được, và web cũ vẫn hoạt động sau khi chạy.
3. Deploy code mới.
4. Đăng nhập `/admin`, rà lại giá, mã gói, loại gói, thời hạn của từng sản phẩm và gán đúng AI.

Nếu deploy trước khi chạy SQL, trang bán hàng vẫn hiện (đọc dữ liệu cũ) nhưng admin chưa lưu được.

Database mới hoàn toàn: chạy `schema.sql`, `storage.sql`, hai file `add_*.sql` rồi `v1_storefront.sql`.

## 2. Việc cần làm trên Supabase

- **Tắt đăng ký tự do**: Authentication → Sign In / Providers → tắt "Allow new users to sign up". Hiện đang bật, nên người lạ tự tạo được tài khoản. RLS mới đã chặn họ ghi dữ liệu web, nhưng bảng chấm công vẫn cho họ ghi bản ghi của chính họ.
- **Cấp quyền sửa web cho staff cũ**: `/admin` → Tài khoản staff → tick "Quyền sửa web". Staff tạo mới được cấp sẵn.

## 3. Đăng nhập `/admin`

| Tài khoản | Cách đăng nhập | Được làm |
|---|---|---|
| Chủ shop | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Toàn bộ |
| Staff có quyền sửa web | Email / mật khẩu Supabase Auth | Sản phẩm, AI, cài đặt web, ảnh phản hồi |

## 4. Biến môi trường thêm mới

| Biến | Ghi chú |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Tên miền thật, dùng cho canonical, sitemap, ảnh OG. Trên Vercel nếu để trống thì dùng tên miền của project; chạy local là `http://localhost:3000` |
| `NEXT_PUBLIC_ZALO_NUMBERS`, `NEXT_PUBLIC_TELEGRAM_USERNAME` | Dự phòng khi không đọc được database, để trang lỗi vẫn có nút liên hệ |
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager |
| `NEXT_PUBLIC_GA4_ID` | GA4 |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | TikTok Pixel |
| `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL` | Chuyển đổi Google Ads |

Biến `NEXT_PUBLIC_*` được đóng vào lúc build: đổi xong phải deploy lại.

**Tránh đếm đôi:** mỗi công cụ chỉ cấu hình một nơi, hoặc bằng biến môi trường hoặc bên trong GTM. Nếu cấu hình trong GTM, dùng các sự kiện `PageView`, `ViewContent`, `Contact` trên `dataLayer`.

## 5. Chủ shop cần chốt (sửa trong Admin → Cài đặt web)

Nội dung dưới đây đang là bản tạm, viết trung tính, không hứa điều gì thêm:

- [ ] Chính sách bảo hành, hoàn tiền, bảo mật
- [ ] Một câu điều kiện thanh toán (web cũ ghi hai kiểu khác nhau)
- [ ] 6–8 câu FAQ
- [ ] Giờ trực (đang tạm 8:00–23:00)
- [ ] Số Zalo (đang chỉ có số lấy từ cấu hình cũ; thêm số thứ hai nếu muốn chia khách)
- [ ] Slogan (đang dùng "Mọi công cụ AI, trong một chạm")
- [ ] Tiêu đề trang chủ (đang ghi "ChatGPT, Claude, Gemini"; sửa nếu chưa bán Gemini)
- [ ] Số liệu thật (để trống thì web ẩn)
- [ ] Ảnh phản hồi thật đã che tên, link Facebook/TikTok
- [ ] Logo SVG từng AI (chưa có thì web hiện chữ cái đầu)
- [ ] Quà tặng: nếu đang là dữ liệu thử thì xoá (`[]`)

## 6. Nghiệm thu sau khi deploy (cần thiết bị và tài khoản thật)

- [ ] Telegram trên iOS, Android, Desktop: mở đúng chat, tin nhắn điền sẵn
- [ ] Zalo: mở đúng chat, dán được tin nhắn
- [ ] Hai nút chạy trong trình duyệt của app Facebook, TikTok, Zalo
- [ ] Meta Events Manager, TikTok Events nhận `Contact` kèm mã gói
- [ ] Dán link vào Zalo và Facebook: đúng ảnh, tiêu đề
- [ ] PageSpeed Insights mobile ≥ 85, LCP < 2,5 giây
