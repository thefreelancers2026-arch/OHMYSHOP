# ohmyshop — Handpicked Statement Jewellery

Minimal, editorial storefront and streamlined Admin Studio inspired by `D:/Vettiver`, designed specifically for **ohmyshop** statement jewellery.

## Design System
- **Palette:** Warm Alabaster (`#FAF8F5`), Soft Stone (`#F1ECE4`), Deep Espresso (`#1E1815`), Muted Antique Bronze (`#8C6B4A`), Champagne highlight (`#EBD9BE`).
- **Typography (strictly 2 fonts):** `Cormorant Garamond` (display serif) and `Plus Jakarta Sans` (body & UI).

## Local Development
```sh
npm install
npm run images:optimize
npm run build
npm run preview
```
- **Storefront:** http://127.0.0.1:4180/
- **Collection:** http://127.0.0.1:4180/products.html
- **Admin Studio (Local Preview):** http://127.0.0.1:4180/admin.html

Local preview persists products, customer enquiries, recorded sales, and reviews inside `.drafts/admin-preview.json`.

## Admin Studio Scope
Built strictly for **product handling** and **sales handling** — **no** invoices/PDF generators/archiving, and **no** campaigns/combos/free-gift offers.
- **Products:** add/edit/publish/draft/archive, optional size/length variants with per-size prices, featured ordering, automatic client-side WebP compression.
- **Orders & Enquiries:** view storefront WhatsApp order requests, update status, delete spam, and convert any enquiry into a recorded sale in one click.
- **Sales:** permanent INR sales ledger, KPI summary cards, rolling 6-month revenue chart, top-selling pieces, manual sale entry, void/restore toggle, and CSV export.
- **Reviews:** approve, reject, or delete customer-submitted stories.

## Deploy to Vercel (Ready Out of the Box)
1. Push this repo to GitHub and import **`thefreelancers2026-arch/OHMYSHOP`** in [Vercel](https://vercel.com/new).
2. Vercel auto-reads [`vercel.json`](vercel.json):
   - **Framework Preset:** Other (`null`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy** — `/`, `/products`, `/legal`, `/admin`, and all pre-rendered `/pieces/<id>` pages work immediately over Vercel's CDN.
4. *(Optional later)* Connect Supabase for live Admin auth/products/sales/reviews and add your WhatsApp number in `site-config.js`.

## Connecting Live Supabase + Cloudflare Workers
1. Create a Supabase project and run the 3 migrations in `supabase/migrations/`:
   - `0001_catalog_admin.sql`
   - `0002_requests_reviews.sql`
   - `0003_sales_ledger.sql`
2. Optionally run `supabase/seed.sql` to insert the 9 starter pieces.
3. Add your admin user UUID + email to `public.admin_members`.
4. Copy `.dev.vars.example` to `.dev.vars` (or configure Cloudflare Worker variables/secrets: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVER_KEY`, `RATE_LIMIT_SECRET`, `WHATSAPP_NUMBER`, `BUSINESS_EMAIL`, `ENABLE_CATALOG=true`, `ENABLE_SUBMISSIONS=true`).
5. Run `npm run build && npx wrangler deploy`.

## Verification Commands
```sh
npm run typecheck
npm run build
node tools/verify-db.mjs
node tools/verify-worker.mjs
```
