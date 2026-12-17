-- Trang chủ mới: mỗi gói có thể ghi bảo hành và còn/hết hàng.
-- Chạy trong Supabase SQL Editor SAU v1_storefront.sql. An toàn khi chạy lại.

alter table public.products add column if not exists warranty text null;
alter table public.products add column if not exists in_stock boolean not null default true;

-- 8 AI trên hàng logo ở trang chủ. Đã có thì giữ nguyên, không ghi đè.
-- Logo: vào Admin -> AI (danh mục) -> tải file SVG của hãng.
insert into public.categories (name, slug, sort_order, is_active) values
  ('ChatGPT',    'chatgpt',    10, true),
  ('Claude',     'claude',     20, true),
  ('Gemini',     'gemini',     30, true),
  ('Grok',       'grok',       40, true),
  ('CapCut',     'capcut',     50, true),
  ('Canva',      'canva',      60, true),
  ('Midjourney', 'midjourney', 70, true),
  ('Perplexity', 'perplexity', 80, true)
on conflict (slug) do nothing;
