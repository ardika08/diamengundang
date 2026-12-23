import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }

const TZ = 'Asia/Jakarta'

/** "Rabu, 23 Desember 2026" in WIB. */
export function formatLongDate(d: Date) {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).format(d)
}

/** "14 Feb 2027" from an ISO date (YYYY-MM-DD), no timezone shift. */
export function formatShortDate(iso: string | null) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "31 Des 2026, 23.59 WIB". */
export function formatDateTimeWib(iso: string) {
  const s = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(iso))
  return `${s} WIB`
}

/** "10 menit lalu", "2 jam lalu", "Kemarin, 19.20", or a short date. */
export function formatRelative(iso: string, now = new Date()) {
  const t = new Date(iso)
  const min = Math.round((now.getTime() - t.getTime()) / 60000)
  if (min < 1) return 'Baru saja'
  if (min < 60) return `${min} menit lalu`
  if (min < 24 * 60 && dayKey(t) === dayKey(now)) return `${Math.round(min / 60)} jam lalu`
  const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(t)
  if (dayKey(t) === dayKey(new Date(now.getTime() - 864e5))) return `Kemarin, ${time}`
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: TZ }).format(t)
}
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)

/** Greeting by WIB hour. */
export function greeting(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }).format(now))
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 18) return 'Selamat sore'
  return 'Selamat malam'
}

/** Today's date (YYYY-MM-DD) in WIB. */
export function todayWib(now = new Date()) { return dayKey(now) }

/** "Rp 1.299.000". */
export function formatRupiah(amount: number) {
  return 'Rp ' + String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** Same price rule as the site (PRD §6.5): a discount counts only when > 0 and < normal price. */
export function themePricing(normal: number, discount: number | null) {
  if (discount === null || !Number.isFinite(discount) || discount <= 0 || !(normal > 0) || discount >= normal) return { price: normal, compareAt: null, percent: 0, savings: 0 }
  return { price: discount, compareAt: normal, percent: Math.round((1 - discount / normal) * 100), savings: normal - discount }
}

/** "0812-3456-7801" for display. */
export function formatPhone(p: string) {
  return p.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3')
}

/** wa.me link from a local 08… number. */
export function waLink(p: string) {
  return `https://wa.me/${p.replace(/\D/g, '').replace(/^0/, '62')}`
}

export function isHttpUrl(v: string) {
  try { return ['http:', 'https:'].includes(new URL(v).protocol) } catch { return false }
}

const WIB_MS = 7 * 3600_000
/** ISO → value for `<input type="datetime-local">` in WIB ("YYYY-MM-DDTHH:mm"). */
export function toWibInput(iso: string | null) {
  if (!iso) return ''
  const t = Date.parse(iso)
  return Number.isNaN(t) ? '' : new Date(t + WIB_MS).toISOString().slice(0, 16)
}
/** `datetime-local` value typed as WIB → ISO with +07:00 (null when empty). */
export const fromWibInput = (v: string) => (v ? `${v}:00+07:00` : null)
/** Current WIB month "YYYY-MM", optionally shifted. */
export function wibMonth(offset = 0, now = Date.now()) {
  const d = new Date(now + WIB_MS)
  const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1))
  return `${m.getUTCFullYear()}-${String(m.getUTCMonth() + 1).padStart(2, '0')}`
}

export type LiveState = 'live' | 'scheduled' | 'ended' | 'off'
/** Same rule as the site: shown only when active and inside the optional start/end window. */
export function liveState(p: { active: boolean; startsAt: string | null; endsAt: string | null }, now = Date.now()): LiveState {
  if (!p.active) return 'off'
  if (p.startsAt && now < Date.parse(p.startsAt)) return 'scheduled'
  if (p.endsAt && now > Date.parse(p.endsAt)) return 'ended'
  return 'live'
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Same rule as web/src/lib/instagram.ts: post / reel / reels / tv permalinks, query/hash dropped.
const IG_PERMALINK = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(p|reels?|tv)\/([A-Za-z0-9_-]+)\/?(?:[?#].*)?$/i
/** Canonical https://www.instagram.com/<kind>/<id>/ or null when it is not a post/reel permalink. */
export function normalizeInstagramUrl(raw?: string | null) {
  const m = raw?.trim().match(IG_PERMALINK)
  if (!m) return null
  const kind = m[1].toLowerCase() === 'reels' ? 'reel' : m[1].toLowerCase()
  return `https://www.instagram.com/${kind}/${m[2]}/`
}

/** Focus the first invalid control inside a container (after client or server validation). */
export function focusFirstInvalid(root: ParentNode | null) {
  requestAnimationFrame(() => (root?.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus())
}

/** Triggers a browser download for a Blob. */
export function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href, download: filename })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}

/** "Desember 2026" for a YYYY-MM key. */
export function formatMonth(key: string) {
  const [y, m] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)))
}
