import fs from "node:fs"
import path from "node:path"
import { PGlite } from "@electric-sql/pglite"

const root = process.cwd()
const db = new PGlite()

// Minimal Supabase auth/storage shims so migrations run cleanly in PGlite
await db.exec(`
  create schema if not exists auth;
  create table if not exists auth.users (id uuid primary key, email text);
  create or replace function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  create schema if not exists storage;
  create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  end $$;
`)

const migrations = fs.readdirSync(path.join(root, "supabase/migrations")).filter(f => f.endsWith(".sql")).sort()
for (const file of migrations) {
  const sql = fs.readFileSync(path.join(root, "supabase/migrations", file), "utf8")
  await db.exec(sql)
  console.log("Applied migration:", file)
}

const seedSql = fs.readFileSync(path.join(root, "supabase/seed.sql"), "utf8")
await db.exec(seedSql)

const { rows: prodRows } = await db.query("select count(*)::int as n from public.products")
if (prodRows[0].n !== 9) throw new Error(`Expected 9 seeded products, got ${prodRows[0].n}`)

// Insert & read back a sample sale to verify constraints
await db.exec(`
  insert into public.sales (customer_name, customer_phone, items, subtotal_inr, adjustment_inr, total_inr, payment_method, payment_status)
  values ('Ananya', '9876543210', '[{"name":"Molten Gold Hoops","quantity":1,"unitPrice":1450}]'::jsonb, 1450, 0, 1450, 'UPI', 'paid');
`)
const { rows: saleRows } = await db.query("select total_inr::float as t from public.sales")
if (saleRows[0].t !== 1450) throw new Error("Sale total mismatch")

// Ensure NO invoice or campaign tables exist
const { rows: tables } = await db.query("select table_name from information_schema.tables where table_schema='public' order by table_name")
const names = tables.map(r => r.table_name)
console.log("Public tables:", names.join(", "))
for (const banned of ["invoices", "campaigns", "combos", "offers"]) {
  if (names.includes(banned)) throw new Error(`Banned table present: ${banned}`)
}
await db.close()
console.log("DB verification passed!")
