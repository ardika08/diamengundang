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
| 5–8 | Paket Bukutamu, Konten, Promo, Pengaturan | Routes exist and show an honest "sedang dibangun" placeholder |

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

The Laravel backend does not exist yet. `src/lib/api/` exposes one `AdminApi` interface (`types.ts`) with:

- `VITE_ADMIN_API_URL` set: `http.ts` (Laravel Sanctum SPA cookie auth, `credentials: 'include'`, `X-XSRF-TOKEN`).
- Unset, dev server: `mock.ts`, in-memory sample data. It is dynamically imported only when `import.meta.env.DEV`, so it is
  never in a production bundle (`verify.mjs` greps `dist/` for its credentials and sample names).
- Unset, production build: every call fails with `not_configured`. Login is never faked.

Dev mock login: `admin@diamengundang.id` / `admin12345` (shown on the login page only in mock mode).
Dev hooks on any page: `?mock=empty`, `?mock=error`, `?mock=slow`, `?mock=resendfail` (resend fails and logs a failed attempt).
Reset link test: `/reset-password?token=abc&email=admin%40diamengundang.id` (`token=expired` returns the expired state).
Mock state (62 sample leads, 10 sample themes) lives in memory: edits survive client-side navigation but reset on a full reload.

### Proposed Laravel contract (adjust `http.ts` when the backend is built)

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

Validation (422 `errors`, snake_case keys are mapped in `http.ts`): theme name unique, `discount_price` < `normal_price`,
URLs `http(s)`, cover JPG/PNG/WebP ≤ 2 MB, **10:13, 1000 × 1300 px** (owner's cover format, confirmed 23 Dec 2026; the site catalog card and modal render covers 10:13).

The reset email link must point to `https://admin.diamengundang.id/reset-password?token=…&email=…`.
Secrets (StarSender, Mailketing, Google) stay in the server env, never in `VITE_*` (PRD §9.7).

## Conventions

- Tailwind utilities with brand tokens in `src/index.css` (`@theme`, shadcn-style names: `primary`, `muted`, `border`, …).
  Default Tailwind palette is available but prefer tokens. No `@/` alias: relative imports only.
- UI primitives in `src/components/ui/` (button, card, badge, field, feedback, toast); Radix for Dialog (mobile sheet) and
  DropdownMenu (account menu).
- Routes: `src/lib/nav.ts` is the single list (sidebar, breadcrumb, document title, placeholder routes). Set `ready: true`
  and add a real route in `App.tsx` when a module is built.
- Router is a data router (`createBrowserRouter`) so forms can use `useBlocker` for unsaved changes; module pages are
  route-level `lazy` chunks. Lists with a table use a container query (`@container`, table at `@3xl` ≥ 768px of card width,
  cards below) because the sidebar changes the available width.
- Times are shown in WIB (`Asia/Jakarta`) via `src/lib/utils.ts`.
- `index.html` has `noindex, nofollow`.
