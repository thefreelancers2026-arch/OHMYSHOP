-- ohmyshop Migration 0003: Permanent Sales Ledger (No invoices, PDFs, or archive pruning)

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.order_requests(id) on delete set null,
  customer_name text not null check (char_length(trim(customer_name)) between 1 and 80),
  customer_phone text not null default '' check (char_length(customer_phone) <= 24),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 50),
  subtotal_inr numeric(12, 2) not null check (subtotal_inr >= 0),
  adjustment_inr numeric(12, 2) not null default 0,
  total_inr numeric(12, 2) not null check (total_inr >= 0),
  payment_method text not null default 'UPI' check (payment_method in ('UPI', 'Bank Transfer', 'Cash', 'COD', 'Card')),
  payment_status text not null default 'paid' check (payment_status in ('paid', 'pending', 'partial', 'refunded')),
  sale_status text not null default 'recorded' check (sale_status in ('recorded', 'void')),
  notes text not null default '' check (char_length(notes) <= 1000),
  sold_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sales_sold_at_idx on public.sales (sold_at desc);
create index if not exists sales_status_idx on public.sales (sale_status, sold_at desc);
create index if not exists sales_request_idx on public.sales (request_id) where request_id is not null;

drop trigger if exists trg_sales_updated_at on public.sales;
create trigger trg_sales_updated_at
  before update on public.sales
  for each row execute function public.touch_updated_at();

alter table public.sales enable row level security;

drop policy if exists "sales_admin_all" on public.sales;
create policy "sales_admin_all"
  on public.sales for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
