-- ohmyshop Migration 0002: Customer Order Enquiries, Reviews & Notification Queue

create table if not exists public.order_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('OMS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  idempotency_key text not null unique,
  customer_name text not null check (char_length(trim(customer_name)) between 1 and 80),
  whatsapp text not null check (char_length(trim(whatsapp)) between 7 and 24),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 25),
  custom_details text not null default '' check (char_length(custom_details) <= 1500),
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_note text not null default '' check (char_length(admin_note) <= 1000),
  requester_hash text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists order_requests_created_idx on public.order_requests (created_at desc);
create index if not exists order_requests_status_idx on public.order_requests (status, created_at desc);

drop trigger if exists trg_order_requests_updated_at on public.order_requests;
create trigger trg_order_requests_updated_at
  before update on public.order_requests
  for each row execute function public.touch_updated_at();

alter table public.order_requests enable row level security;

drop policy if exists "order_requests_admin_all" on public.order_requests;
create policy "order_requests_admin_all"
  on public.order_requests for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  name text not null check (char_length(trim(name)) between 1 and 80),
  city text not null default '' check (char_length(city) <= 80),
  rating integer not null check (rating between 1 and 5),
  content text not null check (char_length(trim(content)) between 1 and 1200),
  consent_to_publish boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  requester_hash text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_reviews_status_idx on public.customer_reviews (status, created_at desc);

drop trigger if exists trg_customer_reviews_updated_at on public.customer_reviews;
create trigger trg_customer_reviews_updated_at
  before update on public.customer_reviews
  for each row execute function public.touch_updated_at();

alter table public.customer_reviews enable row level security;

drop policy if exists "customer_reviews_public_approved" on public.customer_reviews;
create policy "customer_reviews_public_approved"
  on public.customer_reviews for select
  to anon, authenticated
  using (status = 'approved' or public.is_admin());

drop policy if exists "customer_reviews_admin_manage" on public.customer_reviews;
create policy "customer_reviews_admin_manage"
  on public.customer_reviews for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Durable rate-limit log (used by Worker RPC).
create table if not exists public.submission_rate_limits (
  id bigserial primary key,
  scope text not null check (scope in ('request', 'feedback')),
  requester_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists submission_rate_limits_lookup_idx
  on public.submission_rate_limits (scope, requester_hash, created_at desc);

alter table public.submission_rate_limits enable row level security;

-- Optional email notification queue for owner alerts (no invoice emails).
create table if not exists public.notification_queue (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('new_request', 'new_review')),
  reference_id text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'expired')),
  attempts integer not null default 0,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notification_queue enable row level security;

drop policy if exists "notification_queue_admin_read" on public.notification_queue;
create policy "notification_queue_admin_read"
  on public.notification_queue for select
  to authenticated
  using (public.is_admin());
