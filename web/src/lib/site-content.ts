import { useEffect, useSyncExternalStore } from 'react'
import type { Theme } from '../data/themes'
import type { GuestbookPackage, UsherMode } from '../data/bukutamu-pricing'
import type { RecentActivity } from '../data/recent-activity'
import type { Testimonial } from '../data/testimonials'
import type { Feature } from '../data/features'
import type { Faq, FaqContext } from '../data/faqs'
import type { BookingFeedItem, MonthlyQuota } from '../data/booking'
import type { GoogleReviewsData } from '../data/google-reviews'

/**
 * CMS content from the Laravel API (`GET {VITE_API_URL}/api/site/content`, one cached bundle).
 * `VITE_API_URL` unset (dev, verify scripts) → CMS_ENABLED is false and every module keeps its local data exactly as before.
 * Set → modules use only CMS data; a failed request yields empty sections, never the local placeholders.
 */
export const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').trim().replace(/\/$/, '')
export const CMS_ENABLED = API_BASE !== ''

export type CmsFooter = {
  tagline: string
  whatsapp: string
  email: string
  address: string
  mapsUrl: string
  instagramUrl: string
  tiktokUrl: string
  groups: Array<{ id: string; title: string; links: Array<{ label: string; url: string }> }>
  copyright: string
}

export type CmsPage = {
  key: 'tema' | 'bukutamu'
  path: string
  heroTitle: string
  heroTitleLine2: string
  heroHighlight: string
  heroSubtitle: string
  seoTitle: string
  seoDescription: string
  ogImageUrl: string | null
}

export type CmsAnnouncement = { text: string; url: string | null; color: 'dark' | 'blue'; startsAt: string | null; endsAt: string | null }

export type SiteContent = {
  settings: { siteWhatsapp: string; ga4Id: string; metaPixelId: string; logoUrl: string | null }
  announcement: CmsAnnouncement | null
  booking: { popup: { active: boolean; startsAt: string | null; endsAt: string | null }; quotas: MonthlyQuota[]; feed: BookingFeedItem[] }
  themes: Theme[]
  packages: Record<UsherMode, GuestbookPackage[]>
  activities: RecentActivity[]
  testimonials: Testimonial[]
  features: Feature[]
  faqs: Record<FaqContext, Faq[]>
  footer: CmsFooter
  pages: Record<'tema' | 'bukutamu', CmsPage>
}

const TIMEOUT_MS = 10_000

let data: SiteContent | null = null
let settled = false
let pending: Promise<SiteContent | null> | null = null
const listeners = new Set<() => void>()

async function fetchJson<T>(path: string): Promise<T | null> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' }, signal: ctrl.signal })
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** The bundle (memoized), or null when the CMS is off or unreachable. */
export function loadSiteContent(): Promise<SiteContent | null> {
  if (!CMS_ENABLED) return Promise.resolve(null)
  pending ??= fetchJson<SiteContent>('/api/site/content').then(result => {
    data = result
    settled = true
    listeners.forEach(fn => fn())
    return result
  })
  return pending
}

/** Google reviews proxied by the API (null = not configured / none → Maps fallback). */
export function loadGoogleReviews(): Promise<GoogleReviewsData | null> {
  return CMS_ENABLED ? fetchJson<GoogleReviewsData | null>('/api/site/reviews') : Promise.resolve(null)
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

/** Current bundle for render code (null until loaded, or when the CMS is off). Starts the request on first use. */
export function useSiteContent(): SiteContent | null {
  useEffect(() => { void loadSiteContent() }, [])
  return useSyncExternalStore(subscribe, () => data, () => null)
}

/** True once the CMS request finished (successfully or not). Always true with the CMS off. */
export function useSiteContentSettled(): boolean {
  useEffect(() => { void loadSiteContent() }, [])
  return useSyncExternalStore(subscribe, () => !CMS_ENABLED || settled, () => !CMS_ENABLED)
}

/**
 * Landing sections that hide themselves without CMS data. Links to them (navbar, footer) are dropped meanwhile so a
 * click never lands nowhere. Only with the CMS loaded; without it (or before the bundle arrives) every link stays.
 */
export function isHiddenAnchor(url: string, content: SiteContent | null, settled: boolean): boolean {
  if (!CMS_ENABLED || (url !== '/#testimoni' && url !== '/#katalog')) return false
  // Request failed: those sections render nothing, so their links go too.
  if (!content) return settled
  return url === '/#testimoni' ? content.testimonials.length === 0 : content.themes.length === 0
}

/** Local "08…" → "628…" for wa.me. */
export function toWaDigits(local: string): string {
  const digits = local.replace(/\D/g, '')
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

/** wa.me number used until (or without) the CMS: the number the site has always used. */
export const DEFAULT_WA_NUMBER = '6285924540663'

/** wa.me digits for every WhatsApp button: Pengaturan › "Nomor tombol WhatsApp di situs" (owner decision 23 Dec 2026). */
export function useWaNumber(): string {
  const content = useSiteContent()
  const local = content?.settings.siteWhatsapp
  return local ? toWaDigits(local) : DEFAULT_WA_NUMBER
}
