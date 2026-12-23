# API Diamengundang (api.diamengundang.id)

Laravel 13 (PHP 8.3+) backend for the public site (`../web`) and the admin CMS (`../admin`). Requirements: `../sales-PRD.md`.
Local database is SQLite; production is MySQL 8 on a VPS (owner decision 23 Dec 2026).

## Status (built in stages)

| Stage | Scope | State |
|---|---|---|
| 1 | Foundation, admin auth (Sanctum SPA cookies, forgot/reset via SMTP), public lead endpoint (honeypot, rate limit, server validation = `web/src/lib/lead.ts`), StarSender WhatsApp via queue (customer + admin message, per-channel logs, `gagal_kirim`, resend), Leads admin (list/filter/counts/detail/status/delete/xlsx export), dashboard (lead parts), Pengaturan (`site_settings`, logo with SVG sanitizer) | Done |
| 2 | Themes (cover upload), guestbook packages, content (activity, testimonials, features, FAQ, footer, product pages) + public read endpoints | Next |
| 3 | Announcement, booking popup/quotas/feed, dashboard promo stats, Google reviews proxy, public settings, site reads CMS data | Planned |

Admin endpoints not built yet answer 404, so those admin pages show their error state when the admin runs against this API.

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
node ../admin/scripts/verify-api.mjs   # browser E2E: site form → API → queue → admin (needs the 4 servers above)
```

## Secrets (.env only, never in `VITE_*`, the CMS, or API responses — PRD §9.7)

- `STARSENDER_API_KEY`: device API key (StarSender dashboard › Device). `POST https://api.starsender.online/api/send`,
  header `Authorization: <key>`, body `{ messageType: "text", to, body }`, success = `success: true`. Empty key = every
  message is logged as failed with "STARSENDER_API_KEY belum diatur di server." and the lead becomes `gagal_kirim` (never a fake success).
- `MAIL_*`: Mailketing SMTP for the admin password reset (link → `ADMIN_URL/reset-password?token=…&email=…`).

## Production (VPS)

- `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.diamengundang.id`, MySQL `DB_*`,
  `SESSION_DOMAIN=.diamengundang.id`, `SESSION_SECURE_COOKIE=true`, `SANCTUM_STATEFUL_DOMAINS=admin.diamengundang.id`,
  `CORS_ALLOWED_ORIGINS=https://diamengundang.id,https://www.diamengundang.id,https://admin.diamengundang.id`, `ADMIN_URL=https://admin.diamengundang.id`.
- `php artisan migrate --force && php artisan storage:link && php artisan config:cache && php artisan route:cache`.
- Admin account: `php artisan admin:create admin@diamengundang.id` (asks for the password; the local seed account is never created in production).
- Queue worker under Supervisor/systemd: `php artisan queue:work --tries=1 --max-time=3600`. `--tries=1` on purpose: a retry could message the customer twice; failures are resent from the admin.
- Frontend builds: `VITE_ADMIN_API_URL=https://api.diamengundang.id` (admin), `VITE_LEAD_ENDPOINT=https://api.diamengundang.id/api/leads` (web).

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
| GET | `/api/admin/dashboard` | lead stats + failed leads; promo/quota fields are empty until stage 3 |
| GET | `/api/admin/leads`, `/leads/export`, `/leads/{id}` | see `admin/README.md` |
| PATCH/DELETE | `/api/admin/leads/{id}` | status `baru`/`dihubungi`/`selesai` only |
| POST | `/api/admin/leads/{id}/resend` | resends failed channels only; success → `baru`; failure → 502 with the StarSender reason |
| GET, POST(`_method=PUT`) | `/api/admin/settings` | logo PNG/WebP/SVG ≤ 512 KB, detected by content; SVG passes an allowlist sanitizer |
