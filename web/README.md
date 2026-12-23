# Diamengundang frontend

React 19 + Vite + TypeScript, Tailwind v4, shadcn-style Button (Radix Slot + CVA), lucide-react icons, Plus Jakarta Sans via `@fontsource/plus-jakarta-sans`. Visual spec: `../DESIGN.md` and `../sales-PRD.md` §13A.

## Run

```powershell
cd E:\Aplikasi\salespage\web
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

```powershell
npm run lint        # oxlint
npm run typecheck   # tsc -b
npm run build       # tsc -b && vite build
node scripts/verify.mjs
```

`scripts/verify.mjs` needs Microsoft Edge and the dev server on port 5174. It screenshots the 9 test widths into `verification/`, fails on horizontal overflow, wrapped or clipped floating labels, labels overlapping the heading (or closer than 28px), description, CTAs, diagram card/crops, pills or photo, or each other; it also checks hub dots stay on their paths, the reduced-motion static diagram and hidden dots, then checks the menu, dropdown (hover and keyboard), routes, skip link, and ticker.

## Structure

- `src/components/Hero.tsx`: static hero (copy is code-managed per PRD); right column renders the hub diagram (`components/HubDiagram.tsx`, geometry in `components/hub-geometry.ts`, assets `src/assets/hub-phones-640.webp` & `hub-phones-420.webp`; visual source `../wireframes/hub-diagram/index.html`).
- `src/components/hero-features.ts`: hand-placed floating label coordinates per breakpoint (Musik, Google Maps, Countdown Timer, Love Story, Photo Gallery, Dresscode). Edit here, then rerun `verify.mjs`.
- `src/components/FloatingFeature.tsx`: decorative label; positions come from CSS variables set per breakpoint.
- `src/components/Navbar.tsx`: static navigation, dropdown opens on hover (≥900px pointer), click, or keyboard.
- `src/components/AnnouncementBar.tsx`: CMS slot, colors `dark` | `blue`; renders nothing without text.
- `src/lib/analytics.ts`: optional gtag/fbq `lead_cta_click`, `lead_form_start`, `lead_form_submit`; no provider scripts loaded.
- `src/lib/lead.ts`: lead types, messages, phone normalisation, validation, `submitLead` (POST to `VITE_LEAD_ENDPOINT` or `{VITE_API_URL}/api/leads`, 10s timeout; dev simulation when unset; production returns `not-configured`). Dev-only `/?leadFail=1` forces the failure path.
- `src/components/bukutamu/` + `src/data/bukutamu-hero.ts` + `src/components/ui/beui-before-after-slider.tsx`: the `/bukutamu` page: hero (centered copy and a before/after comparison slider in a browser-window frame), then feature showcases from `src/data/bukutamu-showcase.ts` (QR Check-in: animated check-in scene, 4 benefits, field-photo carousel; add photos to its `photos` array), the Kirim Undangan WhatsApp comparison, the landing 10-feature `GuestbookShowcase` (`variant="page"`), and "Cara Check-in" (3 tabbed methods with a Portal Usher demo; data in `src/data/bukutamu-checkin.ts`), a pricing section (`BukutamuPricing.tsx` + `components/ui/pricing.tsx`; sample data in `src/data/bukutamu-pricing.ts`, set `PRICING_IS_PLACEHOLDER = false` once real packages are filled in, otherwise production hides it), and a closing CTA (`BukutamuCta.tsx`) before the footer. While the owner's two images are not set in `data/bukutamu-hero.ts`, the slider shows decorative CSS mocks (paper guestbook vs Bukutamu Digital). Kirim Undangan follows QR Check-in in a muted band: Official (included in package, automatic bulk sending from the dashboard) versus Manual (personal number, one-by-one), with illustrative native-dialog message examples and `wa_example_view` `{kind: 'official' | 'manual'}` once per open. Facts confirmed by owner on 22 December 2026; spec in PRD §13A.7n, CSS prefix `bkw-`. Checks live in `scripts/verify-bukutamu.mjs`; verify nine widths (1920 to 320px), semantics, motion/reduced motion, modal behavior and analytics before reporting a pass.
- `src/components/booking/` + `src/lib/booking.ts` + `src/data/booking.ts`: booking slot popup on `/` (>=30% scroll) and the `/booking` page (quota, countdown, recent bookings, form → auto WhatsApp redirect). Data is a placeholder seed: dev shows it, production builds hide the popup/quota/countdown/feed until CMS data exists. Dev-only hooks: `?bookingPopup=off|before|after|full|low|unset`, `?bookingEnd=none`; `window.__DM_BOOKING_POPUP__ = 'off'` disables the popup (used by `scripts/verify.mjs`; booking checks live in `scripts/verify-booking.mjs`).
- `src/components/LeadForm.tsx`: `#form-lead` section (Varian A; visual source `../wireframes/form-lead/`): form, error summary, success panel with `/tema` link, failure banner, honeypot.
- `src/components/Footer.tsx`: site footer rendered once in `App.tsx` after `<main>` on every route; seed data in `src/data/footer.ts` (CMS-managed per PRD §5.4 later).
- `src/components/LegalPage.tsx`: static `/privacy-policy` and `/terms-and-conditions` drafts; copy in `src/data/legal.ts` (visible draft notice, `[Perlu diisi: ...]` markers).
- `src/index.css`: all design tokens and layout (lead form styles are the `.lf-*` block after FAQ; `.site-footer`/`.ft-*` and `.legal-*` follow at the end).
- `src/App.tsx`: router; Testimoni is still an honest placeholder. `components/GoogleReviews.tsx` (`#ulasan`, data `data/google-reviews.ts`), `components/Faq.tsx` (`#faq`, data `data/faqs.ts`) and `components/LeadForm.tsx` (`#form-lead`) render real sections. Keep section IDs.

## Env

- `VITE_API_URL`: base URL of the Laravel API (`https://api.diamengundang.id`; `npm run dev:api` uses `http://127.0.0.1:8020`). Set → content comes from `GET /api/site/content` and `/api/site/reviews` (`src/lib/site-content.ts`) and leads go to `/api/leads`. With it set, local placeholder data is never shown: a failed request leaves CMS sections empty/hidden. Unset → the seeds in `src/data/*` (plain `npm run dev`, `scripts/verify.mjs`).
- `VITE_LEAD_ENDPOINT`: optional override of the lead endpoint (Laravel `POST` JSON). Neither it nor `VITE_API_URL` set: dev → simulated success (~900 ms); production build → submit shows the "belum terkirim" error and never fakes success. Only non-secret values belong in `VITE_*`; StarSender/Mailketing/Google keys stay server-side.

## Scope

With `VITE_API_URL` the site renders CMS data (themes, packages, activity, testimonials, features, FAQ, footer, product page hero/SEO, announcement, booking popup/quota/feed, Google reviews, WhatsApp number, GA4/Pixel, logo). Legal pages are still code drafts needing owner approval. The Laravel endpoint persists the lead before calling StarSender (PRD §6.2). Production hosting must rewrite unknown routes to `index.html`.
