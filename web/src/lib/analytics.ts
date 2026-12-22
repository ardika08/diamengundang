import type { LeadSource } from './lead'

type EventParams = Record<string, string | number>

declare global {
  interface Window {
    gtag?: (command: 'event', event: string, params: EventParams) => void
    fbq?: (command: 'trackCustom', event: string, params: EventParams) => void
  }
}

function send(event: string, params: EventParams) {
  try { window.gtag?.('event', event, params) } catch { /* Tracking must not block navigation. */ }
  try { window.fbq?.('trackCustom', event, params) } catch { /* Providers fail independently. */ }
}

export function trackLeadClick(source: 'hero' | 'navbar' | 'bukutamu' | 'faq' | 'footer') {
  send('lead_cta_click', { source })
}

let leadFormStarted = false

/** Once per page load, on the first focus/input in a real form field. Never carries PII. */
export function trackLeadFormStart() {
  if (leadFormStarted) return
  leadFormStarted = true
  send('lead_form_start', { form_variant: 'a' })
}

/** Only after the lead endpoint returned ok; never for the honeypot path, never carries PII. */
export function trackLeadFormSubmit({ source }: { source: LeadSource }) {
  send('lead_form_submit', { source })
}

/** Booking slot popup (PRD §12 names kept from the promo popup). `quota` is the quota state, never PII. */
export function trackPromoPopupView(quota: string) {
  send('promo_popup_view', { popup: 'booking_slot', quota })
}

export function trackPromoPopupCtaClick(quota: string) {
  send('promo_popup_cta_click', { popup: 'booking_slot', quota })
}

export function trackBookingPageView() {
  send('booking_page_view', { page: 'booking' })
}

let bookingFormStarted = false

/** Once per page load for the /booking form; separate from the landing form's flag. */
export function trackBookingFormStart() {
  if (bookingFormStarted) return
  bookingFormStarted = true
  send('lead_form_start', { form: 'booking' })
}

/** Only after the lead endpoint returned ok. Flags only, never name/phone/city. */
export function trackBookingFormSubmit({ hasDate, hasTheme }: { hasDate: boolean; hasTheme: boolean }) {
  send('lead_form_submit', { form: 'booking', has_date: hasDate ? 1 : 0, has_theme: hasTheme ? 1 : 0 })
}

export function trackWhatsAppRedirect(via: 'auto' | 'manual' | 'fallback') {
  send('whatsapp_redirect', { form: 'booking', via })
}

/** /tema "Konsultasi Desain Custom" (WhatsApp admin, new tab). */
export function trackCustomDesignClick() {
  send('custom_design_click', { page: 'tema' })
}

export function trackWhatsappExampleView(kind: 'official' | 'manual') {
  send('wa_example_view', { kind })
}

/** /bukutamu pricing card → admin WhatsApp (new tab). `value` = the main price shown. */
export function trackGuestbookPackageClick(p: { id: string; name: string; usher: 'tanpa' | 'pakai'; price: number }) {
  send('guestbook_package_click', { package_id: p.id, package_name: p.name, usher: p.usher, value: p.price, currency: 'IDR' })
}

export type ThemeEvent = { id: string; name: string; category: string; price: number }

export function trackCheckoutClick(theme: ThemeEvent) {
  send('checkout_click', { theme_id: theme.id, theme_name: theme.name, category: theme.category, value: theme.price, currency: 'IDR' })
}

export function trackDemoClick(theme: ThemeEvent) {
  send('demo_click', { theme_id: theme.id, theme_name: theme.name, category: theme.category, value: theme.price, currency: 'IDR' })
}
