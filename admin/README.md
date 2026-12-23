# Admin CMS (admin.diamengundang.id)

Separate Vite + React 19 + TypeScript + Tailwind v4 app for the Diamengundang CMS (PRD §4.4, §5.4, §9.6).
Visual source: `wireframes/admin/` (approved 23 Dec 2026). The public site lives in `../web/`.

## Status

| Group | Scope | State |
|---|---|---|
| 1 | Login, lupa password, reset password | Done |
| 2 | App shell (sidebar, header, account menu, mobile sheet) + Dashboard | Done |
| 3 | Leads: list (search name/WhatsApp, status chips with counts, received-date range, 20 per page, filters in the URL), row menu (status, delete), Excel (.xlsx) export, detail (data, manual status, WhatsApp history, resend, delete) | Done (built without a wireframe, owner decision 23 Dec 2026) |
| 4 | Tema Undangan: list in site order (category filter, search, up/down reorder, delete), create/edit form (category rule, cover upload, price + live preview, Best Seller, features, checkout/demo URL, unsaved-changes guard) | Done (no wireframe) |
| 5 | Paket Bukutamu: per usher mode (Tanpa/Pakai Usher, mode in the URL), reorder within the mode, create/edit (name, mode, short description, price + preview, Terlaris, features, approximate card preview), move a package to the other mode, delete; notes when a mode does not have exactly 3 packages (site fan layout) or has more than one Terlaris | Done (no wireframe) |
| 6 | Konten: Aktivitas Terkini (`/content/activity`, active toggle, note when <3 active, consent note), Testimoni (`/content/testimonials`, Instagram permalink validated + normalized like the site, handle/name/quote, optional 9:16 poster ≤1 MB with approximate card preview, note when >6 active), Fitur (`/content/features`, icon from the site whitelist, optional mini-UI RSVP/Countdown/QR unique per feature, "tanpa batas" warning), FAQ (`/content/faq`, page context chips in `?context=`, order per context, move context, notes that /tema and /bukutamu don't show FAQ yet), Footer (`/content/footer`, single document: tagline, contacts, socials, link groups ≤4 × ≤8 links, copyright with `{year}`)., Halaman Produk (`/content/pages` + `/content/pages/:key` for `tema`/`bukutamu`, owner decision 23 Dec 2026: hero title line 1 + optional line 2 (≤24 chars each, the site keeps them `nowrap`), optional highlighted words that must appear verbatim, subtitle, SEO title ≤60, optional meta description ≤160 with length hint, optional 1200 × 630 share image ≤1 MB, hero + Google previews). Lists share `pages/content/content-list.tsx` + `content-form.tsx` | Done (no wireframe) |
| 7 | Promo: Announcement Bar (`/promotions/announcement`, single document: text ≤120, optional `/path`/`#anchor`/https link, colour Gelap/Biru, active, optional WIB start/end, live state badge + bar preview) and Popup Booking (`/promotions/popup`: schedule with live state, end = /booking countdown; monthly quota cards incl. current/next month placeholders, add/edit dialog with filled ≤ quota, delete, full/unset notes; "Booking terbaru" newest first with source Form/Manual, per-entry consent switch (only consented entries are public), manual add with required consent, delete). Dashboard promo stats now come from the same mock state | Done (no wireframe) |
| 8 | Pengaturan (`/settings`, PRD §9.8): lead recipient WhatsApp (08…, warning when it changes), site WhatsApp button number (owner decision 23 Dec 2026: every wa.me button on the site — custom design, Bukutamu packages, "Chat WhatsApp", /booking redirect — reads it instead of the hard-coded 085924540663; "Samakan dengan nomor penerima lead" shortcut + change warning), GA4 Measurement ID (`G-…`) and Meta Pixel ID (15–16 digits), both optional (empty = not installed), logo upload PNG/WebP/SVG ≤512 KB with light/dark preview and "Pakai teks" fallback to the wordmark; links to Footer/Promo for contacts, socials and promos; read-only note that secrets live in server env | Done (no wireframe) |

## Commands

```bash
npm install
npm run dev -- --host 127.0.0.1   # http://127.0.0.1:5175 (strict port; web/ uses 5174)
npm run lint                      # oxlint
npm run typecheck                 # tsc -b
npm run build
node scripts/verify.mjs           # needs the dev server + Edge; run `npm run build` first for the bundle-leak check
```

## API

The Laravel backend lives in `../api` (stages 1–3 built: auth, Leads, dashboard, Settings, Themes, Packages,
Konten incl. Footer and Halaman Produk, Promo — see `../api/README.md`). A /booking form lead also appears under
"Booking terbaru" with the switch off; turn it on only after the customer agreed to show their name. `npm run dev:api -- --host 127.0.0.1` serves this app on port 5176 against the local API
(`http://127.0.0.1:8020`); `node scripts/verify-api.mjs` is the browser E2E across site, API and admin.
Leads from the /booking form have `origin: 'booking'`, an optional `theme`, and `eventDate`/`city`/`source` may be `null`
(shown as "Booking slot" / "—"). `src/lib/api/` exposes one `AdminApi` interface (`types.ts`) with:

- `VITE_ADMIN_API_URL` set: `http.ts` (Laravel Sanctum SPA cookie auth, `credentials: 'include'`, `X-XSRF-TOKEN`).
- Unset, dev server: `mock.ts`, in-memory sample data. It is dynamically imported only when `import.meta.env.DEV`, so it is
  never in a production bundle (`verify.mjs` greps `dist/` for its credentials and sample names).
- Unset, production build: every call fails with `not_configured`. Login is never faked.

Dev mock login: `admin@diamengundang.id` / `admin12345` (shown on the login page only in mock mode).
Dev hooks on any page: `?mock=empty`, `?mock=error`, `?mock=slow`, `?mock=resendfail` (resend fails and logs a failed attempt).
Reset link test: `/reset-password?token=abc&email=admin%40diamengundang.id` (`token=expired` returns the expired state).
Mock state (62 sample leads, 10 sample themes, the 6 sample packages from `web/src/data/bukutamu-pricing.ts`, and the site's placeholder activity/testimonial/feature/FAQ/footer seeds) lives in memory: edits survive client-side navigation but reset on a full reload.

### Laravel contract (built in `../api`)

| Method | Path | Notes |
|---|---|---|
| GET | `/sanctum/csrf-cookie` | before login / forgot / reset |
| POST | `/api/admin/login` | `{ email, password, remember }` → `{ user }`; 422/401 = generic "Email atau password salah" |
| POST | `/api/admin/logout` | |
| GET | `/api/admin/me` | `{ user }` or 401 |
| POST | `/api/admin/forgot-password` | always 200 for any email (no enumeration); Mailketing SMTP sends the link |
| POST | `/api/admin/reset-password` | `{ token, email, password, password_confirmation }`; invalid/expired token = 422 with `errors.token` |
| GET | `/api/admin/dashboard` | `DashboardData` in `types.ts` |
| GET | `/api/admin/leads?q=&status=&from=&to=&page=` | `LeadPage`: 20 per page, newest first; `q` matches name or WhatsApp digits; `from`/`to` = received date (WIB, inclusive); `counts` per status ignore the status filter |
| GET | `/api/admin/leads/export?q=&status=&from=&to=` | `.xlsx` of every match (owner decision 23 Dec 2026: Excel, not CSV). One sheet "Leads", bold frozen header, columns Nama, WhatsApp, Tanggal acara, Kota, Sumber, Sumber lainnya, Status, Masuk (WIB). Write every cell as **text** (keeps the leading `0` of `08…` and never evaluates a formula typed into the public form), e.g. Laravel Excel / PhpSpreadsheet. Dev mock: `src/lib/api/xlsx.ts` (tiny writer, dev only) |
| GET | `/api/admin/leads/{id}` | `LeadDetail` incl. `messages` (`lead_message_logs`, every attempt) |
| PATCH | `/api/admin/leads/{id}` | `{ status: 'baru' \| 'dihubungi' \| 'selesai' }` (`gagal_kirim` is system-only) → `LeadDetail` |
| DELETE | `/api/admin/leads/{id}` | deletes the lead and its message logs |
| POST | `/api/admin/leads/{id}/resend` | re-sends failed StarSender message(s), logs each attempt; success → `baru` (PRD §6.2) → `LeadDetail`; failure → 5xx with message |
| GET | `/api/admin/themes` | `AdminTheme[]` sorted by `order` |
| GET | `/api/admin/themes/{id}` | `AdminTheme` |
| POST | `/api/admin/themes` | multipart: `name, category, normal_price, discount_price ('' = none), best_seller (0/1), description, features[i], checkout_url, demo_url, cover?` → `AdminTheme`, appended last |
| POST | `/api/admin/themes/{id}` | same multipart + `_method=PUT`; `remove_cover=1` clears the cover |
| DELETE | `/api/admin/themes/{id}` | renumbers `order` |
| PUT | `/api/admin/themes/order` | `{ ids: string[] }` full list → `order` 1..n |
| GET | `/api/admin/guestbook-packages` | `AdminPackage[]` (both modes) sorted by mode, then `order` |
| GET | `/api/admin/guestbook-packages/{id}` | `AdminPackage` |
| POST | `/api/admin/guestbook-packages` | JSON `{ name, usher_mode: 'tanpa' \| 'pakai', description, normal_price, discount_price \| null, popular, features[] }` → appended last in its mode |
| PUT | `/api/admin/guestbook-packages/{id}` | same body; a changed `usher_mode` moves the package to the end of the other mode and renumbers both |
| DELETE | `/api/admin/guestbook-packages/{id}` | renumbers its mode |
| PUT | `/api/admin/guestbook-packages/order` | `{ usher_mode, ids }` full list of one mode → `order` 1..n |

Content lists: `{list}` = `recent-activities` | `testimonials` | `features` | `faqs` (records = `ContentRecord<K>` in `types.ts`, JSON snake_case).

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/{list}` | all records sorted by `order` (FAQ: per `context`) |
| GET/PUT/DELETE | `/api/admin/{list}/{id}` | testimonials update = multipart `POST` + `_method=PUT` (`poster` file or `remove_poster=1`); a changed FAQ `context` moves it last in the new context |
| POST | `/api/admin/{list}` | appended last (FAQ: last in its context); testimonials multipart |
| PATCH | `/api/admin/{recent-activities\|testimonials}/{id}` | `{ active }` |
| PUT | `/api/admin/{list}/order` | `{ ids }` full list of one scope (FAQ: one context) → `order` 1..n |
| GET/PUT | `/api/admin/footer` | single document (`FooterContent`); `copyright` must contain `{year}` |
| GET | `/api/admin/pages` | `ProductPage[]` (`tema`, `bukutamu`) |
| GET | `/api/admin/pages/{key}` | `ProductPage` |
| GET | `/api/admin/settings` | `SiteSettings` (`lead_recipient_whatsapp`, `site_whatsapp`, `ga4_id`, `meta_pixel_id`, `logo_url`) |
| POST | `/api/admin/settings` | multipart `_method=PUT`; `logo` file or `remove_logo=1`. Sanitize SVG uploads server-side (strip scripts/event handlers) or rasterize them |
| GET/PUT | `/api/admin/announcement` | `Announcement` (`text`, `url \| null`, `color: dark \| blue`, `active`, `starts_at`, `ends_at`); end must be after start |
| GET/PUT | `/api/admin/booking/popup` | `{ active, starts_at, ends_at }` (`ends_at` = /booking countdown target) |
| GET | `/api/admin/booking/quotas` | `BookingQuota[]` ascending by month |
| PUT/DELETE | `/api/admin/booking/quotas/{YYYY-MM}` | upsert `{ quota ≥ 1, filled ≤ quota }` / delete |
| GET | `/api/admin/booking/feed` | `BookingFeedItem[]` newest first (`source: form \| manual`, `consent`) |
| POST | `/api/admin/booking/feed` | manual entry `{ name, event_date \| null, booked_at, consent: true }` |
| PATCH/DELETE | `/api/admin/booking/feed/{id}` | `{ consent }` / delete (deleting a feed entry never deletes the lead) |
| POST | `/api/admin/pages/{key}` | multipart `_method=PUT`: `hero_title`, `hero_title_line2`, `hero_highlight` (must appear in the title), `hero_subtitle`, `seo_title`, `seo_description`, `og_image` file or `remove_og_image=1` |

The public site must only render booking feed entries with `consent = true` (names are public, PRD §16).
Server rules: testimonial `instagram_url` normalized to `https://www.instagram.com/<p|reel|tv>/<id>/` or rejected; feature `feature_key` ∈ `rsvp|countdown|qr|null`, unique; FAQ question unique per context.

Packages have **no checkout URL**: every package CTA on /bukutamu opens admin WhatsApp with the package name and usher mode
(owner decision 22 Dec 2026). `guestbook_packages` needs an `usher_mode` column; name unique per mode.

Validation (422 `errors`, snake_case keys are mapped in `http.ts`): theme name unique, `discount_price` < `normal_price`,
URLs `http(s)`, cover JPG/PNG/WebP ≤ 2 MB, **10:13, 1000 × 1300 px** (owner's cover format, confirmed 23 Dec 2026; the site catalog card and modal render covers 10:13).

The reset email link must point to `https://admin.diamengundang.id/reset-password?token=…&email=…`.
Secrets (StarSender, Mailketing, Google) stay in the server env, never in `VITE_*` (PRD §9.7).

## Conventions

- Tailwind utilities with brand tokens in `src/index.css` (`@theme`, shadcn-style names: `primary`, `muted`, `border`, …).
  Default Tailwind palette is available but prefer tokens. No `@/` alias: relative imports only.
- Shared edit-form pieces in `src/components/form/form-kit.tsx` (`RecordStates`, `UnsavedGuard`, `FormBar`, `ChoiceCards`,
  `SwitchRow`, `PriceFields`, `FeatureEditor`) and `src/lib/form.ts` (`useRecord`, price digit helpers, feature rows). New CRUD
  modules should reuse them. Build splits third-party code into a `vendor` chunk (`vite.config.ts`).
- UI primitives in `src/components/ui/` (button, card, badge, field, feedback, toast); Radix for Dialog (mobile sheet) and
  DropdownMenu (account menu).
- Routes: `src/lib/nav.ts` is the single list (sidebar, breadcrumb, document title, placeholder routes). Set `ready: true`
  and add a real route in `App.tsx` when a module is built.
- Router is a data router (`createBrowserRouter`) so forms can use `useBlocker` for unsaved changes; module pages are
  route-level `lazy` chunks. Lists with a table use a container query (`@container`, table at `@3xl` ≥ 768px of card width,
  cards below) because the sidebar changes the available width.
- Times are shown in WIB (`Asia/Jakarta`) via `src/lib/utils.ts`.
- `index.html` has `noindex, nofollow`.
