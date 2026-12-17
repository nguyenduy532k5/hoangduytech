-- Hoàng Duy Tech - nâng cấp web v1
-- Chạy file này trong Supabase SQL Editor TRƯỚC khi deploy code mới.
-- An toàn khi chạy lại nhiều lần. Không xoá cột/bảng cũ nên bản web cũ vẫn chạy được.

begin;

-- 1) Staff: chỉ tài khoản có app_metadata.role = 'staff' mới được ghi.
-- app_metadata chỉ sửa được bằng service role, người dùng tự đăng ký không tự cấp được.
create or replace function public.is_staff()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'staff', false);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2) categories (mỗi AI là 1 dòng)
do $$
declare
  first_run boolean;
begin
  select not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'categories' and column_name = 'sort_order'
  ) into first_run;

  alter table public.categories add column if not exists logo_url text null;
  alter table public.categories add column if not exists sort_order int not null default 100;
  alter table public.categories add column if not exists is_active boolean not null default true;

  if first_run then
    update public.categories set sort_order = case slug
      when 'chatgpt' then 10
      when 'claude' then 20
      when 'gemini' then 30
      when 'google' then 40
      when 'grok' then 50
      when 'midjourney' then 60
      when 'copilot' then 70
      else 100
    end;
  end if;
end $$;

-- 3) products
do $$
declare
  first_run boolean;
begin
  select not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'price_from_vnd'
  ) into first_run;

  alter table public.products add column if not exists code text null;
  alter table public.products add column if not exists plan_type text null;
  alter table public.products add column if not exists duration_label text null;
  alter table public.products add column if not exists price_from_vnd bigint null;
  alter table public.products add column if not exists original_price_vnd bigint null;
  alter table public.products add column if not exists highlights jsonb not null default '[]'::jsonb;
  alter table public.products add column if not exists badge text null;
  alter table public.products add column if not exists is_featured boolean not null default false;
  alter table public.products add column if not exists is_active boolean not null default true;
  alter table public.products add column if not exists sort_order int not null default 100;

  -- Cột cũ không còn dùng nên cần giá trị mặc định để thêm sản phẩm mới
  alter table public.products alter column price_vnd set default 0;

  alter table public.products drop constraint if exists products_plan_type_check;
  alter table public.products add constraint products_plan_type_check
    check (plan_type is null or plan_type in ('private', 'shared', 'api'));

  alter table public.products drop constraint if exists products_price_check;
  alter table public.products add constraint products_price_check
    check (
      (price_from_vnd is null or price_from_vnd > 0)
      and (original_price_vnd is null or original_price_vnd > 0)
    );

  -- Chuyển dữ liệu cũ sang cột mới (chỉ lần chạy đầu, để không ghi đè giá staff đã sửa)
  if first_run then
    update public.products set
      price_from_vnd = case
        when price_vnd > 0 and discount_percent < 100
          then nullif(round(price_vnd * (100 - discount_percent) / 100.0)::bigint, 0)
        else null
      end,
      original_price_vnd = case when price_vnd > 0 and discount_percent > 0 then price_vnd else null end,
      duration_label = case
        when quantity <= 0 then null
        when quantity = 365 then '1 năm'
        when quantity % 30 = 0 then (quantity / 30)::text || ' tháng'
        else quantity::text || ' ngày'
      end,
      highlights = coalesce(
        (
          select jsonb_agg(f.value order by f.ord)
          from jsonb_array_elements(
            case when jsonb_typeof(features) = 'array' then features else '[]'::jsonb end
          ) with ordinality as f(value, ord)
          where f.ord <= 3
        ),
        '[]'::jsonb
      );
  end if;
end $$;

create unique index if not exists products_code_unique
  on public.products (code) where code is not null;

-- 4) site_settings (một dòng duy nhất)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  zalo_numbers jsonb not null default '[]'::jsonb,      -- [{"number":"09...","from":"08:00","to":"15:00"}]
  telegram_username text null,
  support_hours jsonb not null default '{"start":"08:00","end":"23:00"}'::jsonb,
  message_template text null,
  message_template_general text null,
  stats jsonb not null default '[]'::jsonb,             -- [{"value":"...","label":"..."}]
  slogan text null,
  hero_title text null,
  phone text null,
  email text null,
  facebook_url text null,
  tiktok_url text null,
  faq jsonb not null default '[]'::jsonb,               -- [{"question":"...","answer":"..."}]
  policies jsonb not null default '{}'::jsonb,          -- {"warranty":"","refund":"","payment":"","privacy":""}
  gifts_html jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Lấy lại cấu hình đang dùng ở bảng settings cũ
insert into public.site_settings (
  id, zalo_numbers, telegram_username, facebook_url, tiktok_url, gifts_html, phone, email
)
select
  1,
  case
    when substring(s.zalo_url from 'zalo\.me/([^/?#]+)') is not null
      then jsonb_build_array(jsonb_build_object('number', substring(s.zalo_url from 'zalo\.me/([^/?#]+)')))
    else '[]'::jsonb
  end,
  substring(s.telegram_url from 't\.me/([^/?#]+)'),
  s.facebook_url,
  s.tiktok_url,
  case when jsonb_typeof(s.gifts_html) = 'array' then s.gifts_html else '[]'::jsonb end,
  null,
  null
from public.settings s
where s.id = 1
on conflict (id) do nothing;

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- 5) testimonials (ảnh chụp phản hồi thật)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text null,
  sort_order int not null default 100,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6) RLS: khách chỉ đọc dòng is_active, chỉ staff được ghi
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.testimonials enable row level security;

drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public" on public.categories
  for select to anon, authenticated
  using (is_active or public.is_staff());

drop policy if exists "categories_staff_write" on public.categories;
create policy "categories_staff_write" on public.categories
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "products_select_public" on public.products;
create policy "products_select_public" on public.products
  for select to anon, authenticated
  using (is_active or public.is_staff());

drop policy if exists "products_staff_write" on public.products;
create policy "products_staff_write" on public.products
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "site_settings_select_public" on public.site_settings;
create policy "site_settings_select_public" on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists "site_settings_staff_write" on public.site_settings;
create policy "site_settings_staff_write" on public.site_settings
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "testimonials_select_public" on public.testimonials;
create policy "testimonials_select_public" on public.testimonials
  for select to anon, authenticated
  using (is_active or public.is_staff());

drop policy if exists "testimonials_staff_write" on public.testimonials;
create policy "testimonials_staff_write" on public.testimonials
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

grant select on public.site_settings, public.testimonials to anon, authenticated;
grant insert, update, delete on public.site_settings, public.testimonials to authenticated;
grant all on public.site_settings, public.testimonials to service_role;

commit;

-- Báo PostgREST nạp lại schema ngay
notify pgrst, 'reload schema';
