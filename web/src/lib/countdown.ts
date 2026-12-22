// Sample countdown target for the decorative Fitur mini-UI. Derived from today so the demo never
// expires: the next Saturday at 09.00 WIB, about four months ahead. The real invitation date comes
// from each couple's CMS data, not from this landing-page placeholder.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const MONTHS_AHEAD = 4

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const
const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] as const

export type CountdownParts = readonly [days: number, hours: number, minutes: number, seconds: number]

export function getCountdownTarget(now: Date = new Date()): Date {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS)
  const base = new Date(Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth() + MONTHS_AHEAD, wib.getUTCDate()))
  const daysUntilSaturday = (6 - base.getUTCDay() + 7) % 7
  // 02.00 UTC = 09.00 WIB (UTC+7, no DST).
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + daysUntilSaturday, 2, 0, 0))
}

export function countdownParts(target: Date, now: Date = new Date()): CountdownParts {
  const totalSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000))
  return [
    Math.floor(totalSeconds / 86400),
    Math.floor((totalSeconds % 86400) / 3600),
    Math.floor((totalSeconds % 3600) / 60),
    totalSeconds % 60,
  ]
}

export function formatCountdownLabel(target: Date): string {
  const wib = new Date(target.getTime() + WIB_OFFSET_MS)
  return `${DAY_NAMES[wib.getUTCDay()]}, ${wib.getUTCDate()} ${MONTH_NAMES[wib.getUTCMonth()]} ${wib.getUTCFullYear()} · 09.00 WIB`
}
