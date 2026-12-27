-- ohmyshop Migration 0001: Catalog, Admin Membership & Product Media Storage
-- Strictly scoped to product handling (no campaigns, combos, or free gifts).
-- PostgreSQL 13+ (and Supabase) provides gen_random_uuid() natively.

create table if not exists public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_members enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_members
    where user_id = auth.uid()
  );
$$;

drop policy if exists "admin_members_read_self" on public.admin_members;
create policy "admin_members_read_self"
  on public.admin_members for select
  to authenticated
  using (user_id = auth.uid());

create table if not exists public.products (
  id text primary key check (id ~ '^product-[a-z0-9-]{2,80}$'),
  category text not null check (category in ('earrings', 'necklaces', 'bangles', 'rings', 'bridal', 'hair')),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null default '' check (char_length(description) <= 1200),
  alt text not null default '' check (char_length(alt) <= 300),
  image text not null check (char_length(trim(image)) > 0),
  thumbnail text not null check (char_length(trim(thumbnail)) > 0),
  price numeric(10, 2) check (price is null or (price >= 0 and price <= 10000000)),
  price_is_sample boolean not null default false,
  pricing_unit text not null default 'piece' check (pricing_unit in ('piece', 'pair', 'set')),
  size_options jsonb not null default '[]'::jsonb check (jsonb_typeof(size_options) = 'array'),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 100,
  featured_order integer check (featured_order is null or featured_order >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_public_order_idx
  on public.products (status, featured_order nulls last, sort_order, name);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

drop policy if exists "products_public_read_published" on public.products;
create policy "products_public_read_published"
  on public.products for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- Storage bucket for compressed WebP product photos (max 512 KiB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 524288, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_write" on storage.objects;
create policy "product_images_admin_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
