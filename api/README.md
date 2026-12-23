# API Diamengundang (api.diamengundang.id)

Laravel 13 (PHP 8.3+) backend for the public site (`../web`) and the admin CMS (`../admin`). Requirements: `../sales-PRD.md`.
Local database is SQLite; production is MySQL 8 on a VPS (owner decision 23 Dec 2026).

## Status (built in stages)

| Stage | Scope | State |
|---|---|---|
| 1 | Foundation, admin auth (Sanctum SPA cookies, forgot/reset via SMTP), public lead endpoint (honeypot, rate limit, server validation = `web/src/lib/lead.ts`), StarSender WhatsApp via queue (customer + admin message, per-channel logs, `gagal_kirim`, resend), Leads admin (list/filter/counts/detail/status/delete/xlsx export), dashboard (lead parts), Pengaturan (`site_settings`, logo with SVG sanitizer) | Done |
| 2 | Themes (cover 10:13 ≤ 2 MB, reorder), guestbook packages (per usher mode, move mode, reorder), content lists (activity, testimonials with Instagram normalizer + 9:16 poster, features with icon whitelist + unique mini-UI, FAQ per context), footer document, product pages (hero/SEO/share image 1200 × 630), public bundle `GET /api/site/content` | Done |
| 3 | Announcement, booking popup/quotas/feed (form bookings auto-added hidden until consent), dashboard promo stats, Google reviews proxy, public settings + promo in the bundle, site reads CMS data (`VITE_API_URL`) | Done |

Seeds: `ContentSeeder` (every environment, fills empty tables only) = copy the site already shows: footer, product pages,
the 9 approved FAQ answers, the 10 feature tiles. `SampleDataSeeder` (APP_ENV=local only) = invented sample themes, packages,
activity names, testimonials, a live booking popup for the current month with a 30/18 quota and 4 feed entries (one without consent).
Production starts with an empty catalog until the owner's data is entered; the site then hides or empties those sections.

## Local setup

```bash
composer install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite          # PowerShell: New-Item database/database.sqlite
php artisan migrate --seed              # local seed: admin@diamengundang.id / admin12345 (APP_ENV=local only)
php artisan storage:link
php artisan serve --host 127.0.0.1 --port 8020
php artisan queue:work --tries=1        # sends the WhatsApp messages
```

Port 8020 (not 8000) avoids clashing with other local Laravel apps. Frontends against this API:
`npm run dev:api -- --host 127.0.0.1` in `admin/` (port 5176) and `web/` (port 5177).

## Checks

```bash
php artisan test        # feature tests (SQLite in memory, StarSender faked)
vendor/bin/pint         # code style
node ../admin/scripts/verify-api.mjs   # browser E2E: site form → API → queue → admin, CMS edits → site (needs the 4 servers above)
```

`verify-api.mjs` submits test leads with made-up numbers and expects them to end as `gagal_kirim`. Run it only while
`STARSENDER_API_KEY` is empty: with a real key the queue worker sends real WhatsApp messages to those numbers and to the lead recipient.

## Secrets (.env only, never in `VITE_*`, the CMS, or API responses — PRD §9.7)

- `STARSENDER_API_KEY`: device API key (StarSender dashboard › Device). `POST https://api.starsender.online/api/send`,
  header `Authorization: <key>`, body `{ messageType: "text", to, body }`, success = `success: true`. Empty key = every
  message is logged as failed with "STARSENDER_API_KEY belum diatur di server." and the lead becomes `gagal_kirim` (never a fake success).
- `MAIL_*`: Mailketing SMTP for the admin password reset (link → `ADMIN_URL/reset-password?token=…&email=…`).
- `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID`: "Ulasan Google" via Places API (New) Place Details (`X-Goog-Api-Key`,
  field mask `displayName,rating,userRatingCount,reviews,googleMapsUri`, `languageCode=id`). Cached `GOOGLE_REVIEWS_CACHE_HOURS`
  (default 6); if Google fails, the last good copy is served (re-tried after 10 min). Either value empty → `/api/site/reviews`
  returns `null` and the site shows its "Lihat di Google Maps" fallback. The Place ID is still unknown (PRD §16).

## Production (VPS)

- `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.diamengundang.id`, MySQL `DB_*`,
  `SESSION_DOMAIN=.diamengundang.id`, `SESSION_SECURE_COOKIE=true`, `SANCTUM_STATEFUL_DOMAINS=admin.diamengundang.id`,
  `CORS_ALLOWED_ORIGINS=https://diamengundang.id,https://www.diamengundang.id,https://admin.diamengundang.id`, `ADMIN_URL=https://admin.diamengundang.id`.
- `php artisan migrate --force && php artisan storage:link && php artisan config:cache && php artisan route:cache`.
- Admin account: `php artisan admin:create admin@diamengundang.id` (asks for the password; the local seed account is never created in production).
- After any `.env` change: `php artisan config:cache && php artisan queue:restart`. A running worker keeps the config it started
  with (locally: stop and start `queue:work` again), otherwise e.g. a newly filled `STARSENDER_API_KEY` is not used.
- Queue worker under Supervisor/systemd: `php artisan queue:work --tries=1 --max-time=3600`. `--tries=1` on purpose: a retry could message the customer twice; failures are resent from the admin.
- Frontend builds: `VITE_ADMIN_API_URL=https://api.diamengundang.id` (admin), `VITE_API_URL=https://api.diamengundang.id` (web: CMS bundle,
  reviews, and the lead form at `/api/leads` unless `VITE_LEAD_ENDPOINT` overrides it).

## Endpoints (stage 1)

JSON responses are camelCase and match `admin/src/lib/api/types.ts`; request bodies are snake_case where the admin sends them so.
Validation errors: 422 `{ message: "Periksa isian yang ditandai.", errors: { field: [msg] } }`.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/leads` | public; throttle 5/min + 30/day per IP; honeypot `website` → 201 without saving; `origin: booking` needs only name + WhatsApp; saves first, then queues `SendLeadMessages` |
| GET | `/sanctum/csrf-cookie` | before login/forgot/reset |
| POST | `/api/admin/login` | 401 "Email atau password salah." for any failure; throttle 5/min per email+IP |
| POST | `/api/admin/logout`, GET `/api/admin/me` | |
| POST | `/api/admin/forgot-password` | always 200 |
| POST | `/api/admin/reset-password` | invalid/expired token → 422 `errors.token` |
| GET | `/api/admin/dashboard` | lead stats + failed leads + promo stats (current WIB month quota, live announcement/popup, next month quota set) |
| GET | `/api/admin/leads`, `/leads/export`, `/leads/{id}` | see `admin/README.md` |
| PATCH/DELETE | `/api/admin/leads/{id}` | status `baru`/`dihubungi`/`selesai` only |
| POST | `/api/admin/leads/{id}/resend` | resends failed channels only; success → `baru`; failure → 502 with the StarSender reason |
| GET, POST(`_method=PUT`) | `/api/admin/settings` | logo PNG/WebP/SVG ≤ 512 KB, detected by content; SVG passes an allowlist sanitizer |

## Endpoints (stage 2)

Contract details in `admin/README.md`. Ids are numeric strings. Images are checked by content (JPG/PNG/WebP) and aspect ratio (±2%)
and stored on the `public` disk (`covers/`, `posters/`, `share/`); replaced or removed files are deleted.
Stale reorder lists → 422 with only a message ("… berubah. Muat ulang halaman.").

| Method | Path | Notes |
|---|---|---|
| GET | `/api/site/content` | public, `Cache-Control: public, max-age=60`, throttle 120/min: `{ settings, announcement, booking, themes, packages: { tanpa, pakai }, activities (active), testimonials (active), features, faqs: { landing, tema, bukutamu }, footer, pages: { tema, bukutamu } }` in the site's data shapes, no timestamps (stage 3 parts below) |
| GET/POST | `/api/admin/themes` | multipart create; name unique (case-insensitive), discount < normal, http(s) URLs, cover 10:13 ≤ 2 MB |
| GET/PUT(POST+`_method`)/DELETE | `/api/admin/themes/{id}` | `remove_cover=1`; delete renumbers |
| PUT | `/api/admin/themes/order` | `{ ids }` full list |
| GET/POST, GET/PUT/DELETE | `/api/admin/guestbook-packages[/{id}]` | JSON; name unique per mode; changed mode = last in the other mode |
| PUT | `/api/admin/guestbook-packages/order` | `{ usher_mode, ids }` |
| GET/POST, GET/PUT/DELETE | `/api/admin/{recent-activities\|testimonials\|features\|faqs}[/{id}]` | testimonials multipart (`poster` 9:16 ≤ 1 MB / `remove_poster`); FAQ question unique per context, changed context = last there |
| PATCH | `/api/admin/{recent-activities\|testimonials}/{id}` | `{ active }` |
| PUT | `/api/admin/{list}/order` | `{ ids }` of one scope (FAQ: one context) |
| GET/PUT | `/api/admin/footer` | errors keyed like the form (`g0`, `g0l1label`, `g0l1url`, camelCase) |
| GET | `/api/admin/pages`, `/api/admin/pages/{tema\|bukutamu}` | |
| POST(`_method=PUT`) | `/api/admin/pages/{key}` | highlight must appear in the title; `og_image` 1200 × 630 ≤ 1 MB / `remove_og_image` |

## Endpoints (stage 3)

Announcement and popup are `site_documents` (`announcement`, `booking_popup`, both off by default); times are returned as ISO 8601 in WIB.
Quotas are per WIB booking month and typed in by the admin (`filled ≤ quota`). Feed names are public, so only `consent = true`
entries reach the site; a `/booking` form lead creates a `source: form` entry with `consent = false`. Deleting an entry keeps the lead;
deleting the lead keeps an approved entry (`lead_id` → null).

| Method | Path | Notes |
|---|---|---|
| GET/PUT | `/api/admin/announcement` | text ≤ 120 (required when active), url `/…`, `#…` or `http(s)://…`, color `dark`/`blue`, `ends_at` after `starts_at` |
| GET/PUT | `/api/admin/booking/popup` | `{ active, starts_at, ends_at }` |
| GET | `/api/admin/booking/quotas` | sorted by month |
| PUT/DELETE | `/api/admin/booking/quotas/{YYYY-MM}` | upsert `{ quota ≥ 1, filled 0..quota }` |
| GET/POST | `/api/admin/booking/feed` | manual entry needs `consent: true` ("Tampilkan nama hanya bila pelanggan sudah setuju.") |
| PATCH/DELETE | `/api/admin/booking/feed/{id}` | `{ consent }` |
| GET | `/api/site/reviews` | public, throttle 60/min, `max-age=600`: Google reviews in `web/src/data/google-reviews.ts` shape, or literal `null` |

Bundle additions: `settings` (siteWhatsapp, ga4Id, metaPixelId, logoUrl; never the lead recipient or keys), `announcement`
(only when active with text; the site checks the schedule), `booking` (popup schedule, current + next month quotas, last 10 consented feed entries).
