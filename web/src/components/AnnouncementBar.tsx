export type AnnouncementColor = 'dark' | 'blue'

export type AnnouncementConfig = {
  text: string
  url?: string
  color: AnnouncementColor
  /** Only render the bar when true. */
  active: boolean
  /** ISO date-time; bar is hidden before this moment. Omit for no start bound. */
  start?: string
  /** ISO date-time; bar is hidden after this moment. Omit for no end bound. */
  end?: string
}

/**
 * Local placeholder until the CMS API exists (PRD §6.9). The bar renders only
 * when `active` is true, within `start`/`end`, and `text` is non-empty. Keep
 * `active: false` to leave it off; no backend is invented here.
 */
const announcement: AnnouncementConfig = {
  text: '',
  url: undefined,
  color: 'dark',
  active: false,
  start: undefined,
  end: undefined,
}

function withinSchedule(start?: string, end?: string, now: Date = new Date()): boolean {
  const t = now.getTime()
  if (start) {
    const s = new Date(start).getTime()
    if (Number.isNaN(s) || t < s) return false
  }
  if (end) {
    const e = new Date(end).getTime()
    if (Number.isNaN(e) || t > e) return false
  }
  return true
}

export function AnnouncementBar() {
  if (!announcement.active || !announcement.text?.trim() || !withinSchedule(announcement.start, announcement.end)) return null
  const safeUrl = announcement.url && /^(https?:\/\/|\/(?!\/)|#)/i.test(announcement.url) ? announcement.url : undefined
  return <aside className={`announcement announcement-${announcement.color}`} aria-label="Pengumuman">{safeUrl ? <a href={safeUrl}>{announcement.text}</a> : <p>{announcement.text}</p>}</aside>
}
