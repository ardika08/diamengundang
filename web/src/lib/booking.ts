import { getBookingSeed, type BookingConfig, type BookingFeedItem, type MonthlyQuota } from '../data/booking'
import { CMS_ENABLED, DEFAULT_WA_NUMBER, type SiteContent } from './site-content'

/** Fallback wa.me number; components read the CMS number via `useWaNumber()`. */
export const ADMIN_WHATSAPP = DEFAULT_WA_NUMBER

const WIB_MS = 7 * 3600_000
const pad = (n: number) => String(n).padStart(2, '0')

/** Booking month (`YYYY-MM`) in WIB for a timestamp. */
export function wibMonthKey(ms: number = Date.now()): string {
  const d = new Date(ms + WIB_MS)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`
}

export function nextMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(Date.UTC(y, m, 1))
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`
}

/** "Januari 2027" */
export function formatMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)))
}

/** "14 Maret 2027" from `YYYY-MM-DD` (calendar date, no timezone shift). */
export function formatDateKey(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "22 Des 2026, 12.52 WIB" */
export function formatWibDateTime(ms: number, monthStyle: 'short' | 'long' = 'short'): string {
  const parts = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: monthStyle, year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).formatToParts(new Date(ms))
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return `${get('day')} ${get('month')} ${get('year')}, ${get('hour')}.${get('minute')} WIB`
}

export type QuotaView =
  | { kind: 'unset' }
  | {
      kind: 'open' | 'low' | 'full'
      month: string
      label: string
      quota: number
      filled: number
      remaining: number
      next?: { label: string; remaining: number; quota: number }
    }

const isValidQuota = (q: MonthlyQuota | undefined): q is MonthlyQuota =>
  !!q && Number.isFinite(q.quota) && q.quota > 0 && Number.isFinite(q.filled) && q.filled >= 0

/** Current WIB booking month's quota. Low = at most 15% (min. 3) slots left. */
export function resolveQuota(quotas: MonthlyQuota[], now: number = Date.now()): QuotaView {
  const month = wibMonthKey(now)
  const current = quotas.find(q => q.month === month)
  if (!isValidQuota(current)) return { kind: 'unset' }
  const filled = Math.min(current.filled, current.quota)
  const remaining = current.quota - filled
  const nextKey = nextMonthKey(month)
  const nextRow = quotas.find(q => q.month === nextKey)
  const next = isValidQuota(nextRow)
    ? { label: formatMonthKey(nextKey), quota: nextRow.quota, remaining: Math.max(0, nextRow.quota - Math.min(nextRow.filled, nextRow.quota)) }
    : undefined
  const lowLimit = Math.max(3, Math.floor(current.quota * 0.15))
  const kind = remaining === 0 ? 'full' : remaining <= lowLimit ? 'low' : 'open'
  return { kind, month, label: formatMonthKey(month), quota: current.quota, filled, remaining, next }
}

export type ScheduleState = 'inactive' | 'before' | 'inside' | 'after'

export function scheduleState(popup: BookingConfig['popup'], now: number = Date.now()): ScheduleState {
  if (!popup.active) return 'inactive'
  const start = popup.startsAt ? Date.parse(popup.startsAt) : NaN
  const end = popup.endsAt ? Date.parse(popup.endsAt) : NaN
  if (Number.isFinite(start) && now < start) return 'before'
  if (Number.isFinite(end) && now > end) return 'after'
  return 'inside'
}

export type BookingData = {
  config: BookingConfig
  /** False in a production build while the data is still the placeholder seed: render no quota/feed/countdown/popup. */
  usable: boolean
  /** Popup may open (usable + schedule + not disabled by a dev hook). */
  popupEnabled: boolean
}

type DevWindow = Window & { __DM_BOOKING_POPUP__?: string }

/**
 * Dev-only overrides (ignored in production builds), documented in web/README.md:
 * `?bookingPopup=off|before|after|full|low|unset` and `?bookingEnd=none`; verify.mjs sets
 * `window.__DM_BOOKING_POPUP__ = 'off'` so unrelated landing checks are not interrupted by the popup.
 */
export function getBookingData(now: number = Date.now(), content: SiteContent | null = null): BookingData {
  // CMS on: real data only (popup off until the bundle arrives). CMS off: the local seed (dev preview / verify).
  const config: BookingConfig = CMS_ENABLED
    ? {
        isPlaceholder: false,
        popup: content
          ? { active: content.booking.popup.active, startsAt: content.booking.popup.startsAt ?? undefined, endsAt: content.booking.popup.endsAt ?? undefined }
          : { active: false },
        // Copies: the dev hooks below mutate rows, and the bundle is shared.
        quotas: (content?.booking.quotas ?? []).map(q => ({ ...q })),
        feed: content?.booking.feed ?? [],
      }
    : getBookingSeed(now)
  let popupDisabled = false
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const mode = params.get('bookingPopup')
    const month = wibMonthKey(now)
    const current = config.quotas.find(q => q.month === month)
    if (mode === 'off') config.popup.active = false
    if (mode === 'before') config.popup.startsAt = new Date(now + 86_400_000).toISOString()
    if (mode === 'after') config.popup.endsAt = new Date(now - 86_400_000).toISOString()
    if (mode === 'full' && current) current.filled = current.quota
    if (mode === 'low' && current) current.filled = current.quota - 3
    if (mode === 'unset') config.quotas = []
    if (params.get('bookingEnd') === 'none') delete config.popup.endsAt
    popupDisabled = (window as DevWindow).__DM_BOOKING_POPUP__ === 'off'
  }
  const usable = !config.isPlaceholder || import.meta.env.DEV
  return { config, usable, popupEnabled: usable && !popupDisabled && scheduleState(config.popup, now) === 'inside' }
}

/** Newest first; items booked within the last 24 hours are flagged "Baru". */
export function sortFeed(feed: BookingFeedItem[], now: number = Date.now()) {
  return [...feed]
    .filter(item => Number.isFinite(Date.parse(item.bookedAt)))
    .sort((a, b) => Date.parse(b.bookedAt) - Date.parse(a.bookedAt))
    .slice(0, 8)
    .map(item => ({ ...item, isNew: now - Date.parse(item.bookedAt) < 86_400_000 }))
}

export function countdownParts(endMs: number, now: number = Date.now()) {
  const total = Math.max(0, Math.floor((endMs - now) / 1000))
  return { total, days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 }
}

/** wa.me link to the admin with a prefilled booking message. Never includes the visitor's phone number. */
export function buildBookingWhatsAppUrl({ name, eventDate, theme }: { name: string; eventDate?: string; theme?: string }, number: string = ADMIN_WHATSAPP): string {
  const lines = [
    'Halo Diamengundang, saya ingin booking slot undangan.',
    `Nama: ${name}`,
    `Tanggal acara: ${eventDate ? formatDateKey(eventDate) : 'Belum ditentukan'}`,
    `Tema: ${theme || 'Minta rekomendasi admin'}`,
  ]
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`
}
