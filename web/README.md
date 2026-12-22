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
- `src/lib/lead.ts`: lead types, messages, phone normalisation, validation, `submitLead` (POST to `VITE_LEAD_ENDPOINT`, 10s timeout; dev simulation when unset; production returns `not-configured`). Dev-only `/?leadFail=1` forces the failure path.
- `src/components/booking/` + `src/lib/booking.ts` + `src/data/booking.ts`: booking slot popup on `/` (>=30% scroll) and the `/booking` page (quota, countdown, recent bookings, form → auto WhatsApp redirect). Data is a placeholder seed: dev shows it, production builds hide the popup/quota/countdown/feed until CMS data exists. Dev-only hooks: `?bookingPopup=off|before|after|full|low|unset`, `?bookingEnd=none`; `window.__DM_BOOKING_POPUP__ = 'off'` disables the popup (used by `scripts/verify.mjs`; booking checks live in `scripts/verify-booking.mjs`).
- `src/components/LeadForm.tsx`: `#form-lead` section (Varian A; visual source `../wireframes/form-lead/`): form, error summary, success panel with `/tema` link, failure banner, honeypot.
- `src/components/Footer.tsx`: site footer rendered once in `App.tsx` after `<main>` on every route; seed data in `src/data/footer.ts` (CMS-managed per PRD §5.4 later).
- `src/components/LegalPage.tsx`: static `/privacy-policy` and `/terms-and-conditions` drafts; copy in `src/data/legal.ts` (visible draft notice, `[Perlu diisi: ...]` markers).
- `src/index.css`: all design tokens and layout (lead form styles are the `.lf-*` block after FAQ; `.site-footer`/`.ft-*` and `.legal-*` follow at the end).
- `src/App.tsx`: router; Testimoni is still an honest placeholder. `components/GoogleReviews.tsx` (`#ulasan`, data `data/google-reviews.ts`), `components/Faq.tsx` (`#faq`, data `data/faqs.ts`) and `components/LeadForm.tsx` (`#form-lead`) render real sections. Keep section IDs.

## Env

- `VITE_LEAD_ENDPOINT`: optional build-time URL of the lead endpoint (Laravel `POST` JSON). Unset in dev → simulated success (~900 ms); unset in a production build → submit shows the "belum terkirim" error and never fakes success. Only non-secret values belong in `VITE_*`; StarSender/Mailketing/Google keys stay server-side.

## Scope

UI only. No backend or CMS yet (catalog, footer and legal copy are seed placeholders; legal pages are drafts needing owner approval). Lead submission targets `VITE_LEAD_ENDPOINT` when configured; the Laravel endpoint must persist the lead before calling StarSender (PRD §6.2). Production hosting must rewrite unknown routes to `index.html`.
