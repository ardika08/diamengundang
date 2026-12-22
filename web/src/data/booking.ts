/**
 * Booking slot data (PRD §6.10). In production all of this comes from the CMS / Laravel API:
 * - popup: active flag + schedule start/end (WIB). The end date also drives the /booking countdown.
 * - quotas: one row per booking month (`YYYY-MM`, WIB); `quota` and `filled` are entered manually by the admin.
 * - feed: "Booking terbaru" entries, either created from real bookings (`source: 'form'`) or typed in by the
 *   admin (`source: 'manual'`, e.g. bookings that arrived via WhatsApp). Names are shown publicly, so every
 *   entry needs the customer's consent (PRD §16).
 *
 * Until the CMS exists this module returns a seed marked `isPlaceholder`. Dates are relative to "now" so the
 * dev preview always has an active schedule; a production build never renders placeholder blocks.
 */

export type MonthlyQuota = {
  /** Booking month in WIB, `YYYY-MM`. */
  month: string
  quota: number
  filled: number
}

export type BookingFeedItem = {
  id: string
  /** Display name as approved by the customer, e.g. "Raka & Nisa". */
  name: string
  /** Event date `YYYY-MM-DD`; optional because the booking form allows "belum fix". */
  eventDate?: string
  /** Booking timestamp, ISO 8601 with offset. */
  bookedAt: string
  source: 'form' | 'manual'
}

export type BookingConfig = {
  isPlaceholder: boolean
  popup: {
    active: boolean
    /** ISO 8601 with +07:00 offset; omitted = no lower bound. */
    startsAt?: string
    /** ISO 8601 with +07:00 offset; omitted = no upper bound and no countdown. */
    endsAt?: string
  }
  quotas: MonthlyQuota[]
  feed: BookingFeedItem[]
}

const WIB_MS = 7 * 3600_000
const pad = (n: number) => String(n).padStart(2, '0')

/** WIB calendar parts for a timestamp. */
function wib(ms: number) {
  const d = new Date(ms + WIB_MS)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

function monthKey(y: number, m: number) {
  const date = new Date(Date.UTC(y, m - 1, 1))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`
}

/** Seed used until the CMS API exists. Names are invented sample data. */
export function getBookingSeed(now: number = Date.now()): BookingConfig {
  const { y, m } = wib(now)
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const eventDate = (offset: number, day: number) => `${monthKey(y, m + offset)}-${pad(day)}`
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString()
  return {
    isPlaceholder: true,
    popup: {
      active: true,
      startsAt: `${monthKey(y, m)}-01T00:00:00+07:00`,
      endsAt: `${monthKey(y, m)}-${pad(lastDay)}T23:59:59+07:00`,
    },
    quotas: [
      { month: monthKey(y, m), quota: 40, filled: 28 },
      { month: monthKey(y, m + 1), quota: 40, filled: 9 },
    ],
    feed: [
      { id: 'contoh-1', name: 'Raka & Nisa', eventDate: eventDate(3, 14), bookedAt: ago(18), source: 'form' },
      { id: 'contoh-2', name: 'Dimas & Laras', eventDate: eventDate(2, 7), bookedAt: ago(104), source: 'form' },
      { id: 'contoh-3', name: 'Fajar & Intan', bookedAt: ago(185), source: 'manual' },
      { id: 'contoh-4', name: 'Bima & Sekar', eventDate: eventDate(5, 21), bookedAt: ago(330), source: 'form' },
      { id: 'contoh-5', name: 'Yoga & Putri', eventDate: eventDate(4, 2), bookedAt: ago(1560), source: 'manual' },
    ],
  }
}
