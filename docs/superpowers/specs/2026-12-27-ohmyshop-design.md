# ohmyshop — Architectural Design Specification

**Date:** 2026-12-27
**Brand:** ohmyshop
**Positioning:** Handpicked statement jewellery — curated, limited-run pieces with effortless WhatsApp ordering
**Reference Blueprint:** `D:/Vettiver` (Akash Vetiver Export) — matching its page flow, section choreography, interaction polish, and full-stack Worker + Supabase architecture, adapted specifically for jewellery with a streamlined Admin Studio (products & sales only).

---

## 1. Visual System & Typography

### Color Palette — Warm Alabaster & Deep Espresso
Minimal, calm, warm editorial palette designed to make gold, silver, pearl, and stone jewellery pop without visual noise.

| Token | Hex | Usage |
|---|---|---|
| `--canvas` | `#FAF8F5` | Primary page background |
| `--surface` | `#F1ECE4` | Alternating section surface (story, footer, cards) |
| `--surface-deep` | `#E6DDD1` | Secondary surface / skeletons / subtle frames |
| `--ink` | `#1E1815` | Primary headings, buttons, wordmark |
| `--umber` | `#3A2F29` | Button hover state, deep accents |
| `--body` | `#5C4F46` | Paragraph copy |
| `--muted` | `#78695E` | Meta labels, captions, secondary hints |
| `--line` | `#D8CEC1` | Thin editorial dividers |
| `--accent` | `#8C6B4A` | Focus rings (`3px` outline, `5px` offset), active indicators |
| `--highlight` | `#EBD9BE` | Text selection highlight |
| `--white` | `#FFFFFF` | Primary button text, modal card surfaces |

### Typography — Strictly 2 Font Families
No additional font families anywhere in the app (including preloader, storefront, and admin).

1. **Cormorant Garamond** (self-hosted or Google Fonts `400`, `500`, `600`, italic `400`) — display headings, hero title, editorial wordmark, product names on feature cards, sunrise preloader caption.
2. **Plus Jakarta Sans** (self-hosted or Google Fonts `400`, `500`, `600`) — navigation, body copy, prices, buttons, form labels, admin UI, badges.

### Visual Rules
- Flat tonal depth; zero heavy drop shadows on product cards (subtle `0 5px 20px rgb(30 24 21 / .05)` only on scrolled sticky header).
- Images use `12px` radius; buttons/inputs use `6px` radius.
- Minimum functional text size `12px`; touch targets `>= 44px`; mobile form inputs `16px`.
- Respect `prefers-reduced-motion` across preloader, Lenis, GSAP, and Framer Motion.

---

## 2. Storefront Pages & Sections

Mirrors `D:/Vettiver` section-for-section:

### A. Homepage (`index.html`)
1. **Sunrise Brand Preloader** — Minimal alabaster/espresso sunrise disc with radiating rings, custom `ohmyshop` monogram crest, curved SVG `OHMYSHOP` wordmark letters, subtle grain texture, "Handpicked for you." caption, Escape / click-to-skip, fail-open guard, reduced-motion safe.
2. **Editorial Sticky Header** — Custom SVG monogram crest + `OHMYSHOP` wordmark, desktop nav (`Home`, `Collection`, `Custom & Bulk`, `Our Story`, `Reviews`), compact `Let’s talk` email button, native `<dialog>` mobile menu drawer.
3. **Full-Bleed Cinematic Hero (`#home`)** — Studio jewellery hero image (responsive desktop/mobile crops), two-line Cormorant Garamond headline (semibold + light italic/regular), concise statement copy, primary CTA (`Explore the collection`), secondary link (`Custom & bulk orders`), bottom scroll prompt (`Discover the edit`).
4. **Featured Product Showcase (`#products`)** — React section (`ProductShowcase`): curated large feature card + interactive carousel/strip of handpicked pieces, quick-view trigger, link to `products.html`.
5. **Custom & Bulk Orders Band (`#contact`)** — React section (`AnimatedMarqueeHero`): scrolling jewellery imagery strip with editorial headline ("More sparkle. / One thoughtful gesture.") and CTA opening the reservation/enquiry dialog.
6. **Curated Journey — "Our Story" (`#about`)** — Curved SVG ribbon trail winding through 5 alternating numbered stages (`01 The Eye`, `02 Hand-Selected`, `03 Inspected & Finished`, `04 Gift-Ready Packaging`, `05 Delivered to You`) with bespoke generated editorial photos and ScrollTrigger reveals.
7. **Customer Stories (`#reviews`)** — React section (`LiveReviews` + `FeedbackForm`): shows approved reviews from `/api/reviews` (honest empty state if none yet) and lets customers submit a review (name, city/district, rating/story) saved as `pending`.
8. **FAQ — "Good to know."** — Split layout with native `<details>/<summary>` accordion covering authenticity/care, ordering via WhatsApp, custom/bridal/bulk orders, payment timing, sizing, and shipping across India.
9. **Beam Wordmark Footer** — Tagline, navigation columns, "Back to the beginning", giant animated `OHMYSHOP` wordmark, copyright, location placeholder, and link to `legal.html`.

### B. Collection Page (`products.html`)
- Category filter pills (horizontally scrollable on mobile):
  - `All pieces`
  - `Earrings`
  - `Necklaces & Chokers`
  - `Bangles & Bracelets`
  - `Rings`
  - `Bridal & Sets`
  - `Hair & Body Pieces`
- Search input, live announced count, `Share collection` button (native share with copy fallback), `Request a custom piece` action.
- Responsive square-photo grid: `4` cols desktop → `3` cols (`<= 900px`) → `2` cols (`<= 700px`).
- **Product Quick-View `<dialog>`**: full image, category, title, live INR price (`₹`), optional fixed size/length/weight selector buttons right beside price (e.g., `16 in` / `18 in` or `Size 2.4` / `2.6`), `About this piece` details, `Order now` button, `Share this piece`.
- Individual SEO-friendly product page route (`/pieces/:id` via Cloudflare Worker).
- Honest empty state with reset button.

### C. Reservation / Enquiry Dialog (`#bulk-enquiry-dialog`)
- Multi-piece picker (product dropdown synced with live catalog + optional size + quantity + `Add another piece`).
- Custom/bridal notes textarea (shown when `A custom piece` is selected or for bulk notes).
- Customer name + WhatsApp number (India-friendly validation, optional country code).
- Consent line ("By placing this request, you agree to a WhatsApp reply. No payment now.").
- Submits to `/api/requests` with idempotency key and honeypot; gracefully falls back to a pre-formatted email/WhatsApp handoff when running in pure local/offline mode.

### D. Legal Page (`legal.html`)
- Clean editorial privacy, ordering, care, and customer information page using the same header/footer tokens.

---

## 3. Streamlined Admin Studio (`admin.html`)

Built strictly for **product handling** and **sales handling**. Explicitly **EXCLUDES** invoice/PDF generation, invoice numbering/archiving, campaigns, combos, and free-gift offers.

Protected by Supabase Auth email/password sign-in + `admin_members` database check in production (and clearly marked local preview mode with JSON persistence during local dev/preview).

### Four Focused Admin Tabs
1. **Products**
   - List/search/filter by category and status (`published`, `draft`, `archived`).
   - Create/edit modal: name, category, description, INR price, pricing unit (`piece`, `pair`, `set`), optional fixed `size_options` (label + price pairs), status, `featured_order` (homepage showcase control), `sort_order`.
   - Client-side image compression before upload (WebP `<= 1200px / 450 KiB` main image + `320px / 64 KiB` thumbnail).
   - Delete / archive actions with confirmation.
2. **Orders & Enquiries**
   - Inbox of customer requests submitted via the storefront reservation dialog.
   - Status filter (`all`, `new`, `contacted`, `confirmed`, `completed`, `cancelled`).
   - View requested items, sizes, quantities, custom notes, customer name, and one-tap WhatsApp link.
   - Update status, add internal note, delete spam requests.
   - One-click **"Record as Sale"** action that pre-fills a new sale record from the enquiry.
3. **Sales**
   - Permanent sales ledger (no pruning, no invoice PDFs).
   - KPI summary row (INR): Total Revenue, Total Sales, Pieces Sold, Average Order Value.
   - Rolling 6-month revenue bar chart + top-selling pieces breakdown.
   - **Record Sale** form (manual walk-in/WhatsApp/Instagram sale OR pre-filled from an enquiry): customer name, phone, line items (product + size + qty + unit price), discount/shipping optional note, payment method (`UPI`, `Bank Transfer`, `Cash`, `COD`, `Card`), payment status (`paid`, `pending`, `partial`, `refunded`), date, notes.
   - Filter by month/payment status/search + **Export CSV** button.
   - Edit status / void sale (voided sales excluded from revenue KPIs while staying in history).
4. **Reviews**
   - Queue of customer-submitted reviews (`pending`, `approved`, `rejected`).
   - Approve, reject, or delete. Only `approved` reviews appear on the public storefront.

---

## 4. Backend, Database & Security Architecture

### Stack
- **Frontend build:** Vite 7 + React 19 + TypeScript + Tailwind CSS v4 + Radix UI primitives + Lucide icons + Framer Motion + Lenis + GSAP (ScrollTrigger + Flip).
- **Multi-page static output (`dist/`):** `index.html`, `products.html`, `legal.html`, `admin.html`, `404.html`, `robots.txt`, `sitemap.xml`, `manifest.json`, optimized WebP images, compiled React bundles in `assets/react/`.
- **Edge API:** Cloudflare Worker (`server/worker.mjs` + `wrangler.jsonc`) serving static assets + API routes + dynamic `/site-config.js`, `/pieces/:id`, `/sitemap.xml`.
- **Database & Auth:** Supabase PostgreSQL + Auth + Storage (`product-images` bucket, WebP-only, max `512 KiB`, admin-only writes).

### API Routes (`server/worker.mjs`)
- `GET /api/health` — runtime capability flags (catalog, submissions, notifications).
- `GET /api/catalog` — published products JSON (15s edge cache).
- `GET /api/reviews` — approved customer reviews JSON (cached).
- `POST /api/requests` — validated enquiry submission (rate-limited, honeypot, idempotency key, max 16 KB body, optional email queue enqueue).
- `POST /api/feedback` — pending review submission (rate-limited, honeypot, idempotency key).
- `GET /site-config.js` — runtime public configuration (never contains service-role keys).
- `GET /pieces/:id` — SSR-injected product metadata & HTML shell for SEO and direct links.
- `GET /sitemap.xml` — dynamic sitemap including main pages + published products.

### Clean Supabase Migrations (`supabase/migrations/`)
1. `0001_catalog_admin.sql` — `admin_members`, `is_admin()`, `products` table (with category check for the 6 jewellery categories, `size_options` JSONB, `pricing_unit`, `price`, `status`, `sort_order`, `featured_order`), RLS policies, `product-images` storage bucket policies.
2. `0002_requests_reviews.sql` — `order_requests`, `customer_reviews`, `request_rate_limits`, `notification_queue`, RLS + safe public submission RPCs.
3. `0003_sales_ledger.sql` — `sales` table (`id`, `request_id` nullable FK, `customer_name`, `customer_phone`, `items` JSONB, `subtotal_inr`, `total_inr`, `payment_method`, `payment_status`, `sale_status` (`recorded`/`void`), `notes`, `sold_at`, `created_at`, `updated_at`), admin-only RLS policies, summary helper indexes.

### Local Preview & Verification
- `npm run build` — generates catalog data/HTML/SEO/intro, typechecks with `tsc --noEmit`, bundles Vite React entries, builds clean `dist/`.
- `npm run preview` — local Node server serving `dist/` plus mock/local API routes backed by `.drafts/admin-preview.json` (gitignored) so the storefront AND Admin Studio (including adding products, recording sales, approving reviews, submitting enquiries) work end-to-end immediately before connecting live Supabase/Cloudflare secrets.

---

## 5. Starter Curated Content & Generated Photography

Generate cohesive, warm alabaster-and-stone editorial studio images via `image-generator` (converted to WebP display + thumbnails in `images/optimized/`):
- **Hero:** Desktop wide + mobile portrait editorial jewellery still life (sculptural gold & pearl statement pieces on warm travertine stone in soft morning light).
- **Starter Catalogue (12 curated pieces across all 6 categories, INR guide prices):**
  - *Earrings:* Sculptural Gold Molten Hoops (`₹1,450`), Freshwater Pearl Drop Studs (`₹1,250`)
  - *Necklaces & Chokers:* Textured Herringbone Statement Collar (`₹2,850`), Antique Brass Coin Choker (`₹2,400`)
  - *Bangles & Bracelets:* Hammered Open Cuff Bracelet (`₹1,650`), Layered Stone & Gold Bangle Set (`₹2,200`)
  - *Rings:* Baroque Pearl Signet Ring (`₹980`), Twisted Dome Statement Ring (`₹850`)
  - *Bridal & Sets:* Heritage Kundan-Inspired Statement Set (`₹5,900`), Minimalist Pearl & Gold Duo Set (`₹3,400`)
  - *Hair & Body Pieces:* Gilded Leaf Hair Comb (`₹1,150`), Delicate Layered Waist Chain (`₹1,850`)
- **5-Step Story Photos:** Curating sketches/moodboard, inspecting clasp & finish, polishing statement piece, linen box & ribbon gift packaging, unboxing moment at doorway.

All starter prices are clearly flagged as editable sample prices (`price_is_sample: true`) so the owner can update them effortlessly in Admin.

---

## 6. Verification Plan
1. `npm run typecheck` passes with zero errors.
2. `npm run build` produces a clean `dist/` containing all pages, assets, optimized WebP imagery, generated SEO/sitemap/CSP headers, and React bundles.
3. Database migration SQL syntax & logic verification (via local PostgreSQL / PGlite check script).
4. Worker route tests (`tools/verify-worker.mjs`) for `/api/health`, `/api/catalog`, `/api/reviews`, `/api/requests`, `/api/feedback`, `/pieces/:id`, and `/sitemap.xml`.
5. Local preview server + browser visual/functional verification across desktop (`1440px`) and mobile (`390px`):
   - Preloader reveal + skip + zero console errors
   - Storefront hero, showcase carousel, bulk marquee, 5-step story trail, reviews, FAQ, footer
   - Collection filtering, search, quick-view size selection, enquiry submission
   - Admin Studio login/preview, product CRUD + image compression, enquiry → record as sale flow, sales KPIs/chart/CSV export, review approval.
