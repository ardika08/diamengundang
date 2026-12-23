import { useEffect, useRef } from 'react'
import { useSiteContent } from './lib/site-content'
import { loadGa4, loadMetaPixel } from './lib/tracking-scripts'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { AnnouncementBar } from './components/AnnouncementBar'
import { CursorDot } from './components/CursorDot'
import { Hero } from './components/Hero'
import { ActivityTicker } from './components/ActivityTicker'
import { Testimonials } from './components/Testimonials'
import { ThemeCatalog } from './components/ThemeCatalog'
import { Features } from './components/Features'
import { GuestbookShowcase } from './components/GuestbookShowcase'
import { GoogleReviews } from './components/GoogleReviews'
import { Faq } from './components/Faq'
import { LeadForm } from './components/LeadForm'
import { TemaPage } from './components/TemaPage'
import { BukutamuPage } from './components/bukutamu/BukutamuPage'
import { LegalPage } from './components/LegalPage'
import { BookingPopup } from './components/booking/BookingPopup'
import { BookingPage } from './components/booking/BookingPage'
import { Button } from './components/ui/button'

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Undangan pernikahan digital',
  '/tema': 'Tema undangan',
  '/bukutamu': 'Bukutamu digital',
  '/booking': 'Booking slot undangan',
  '/privacy-policy': 'Kebijakan Privasi',
  '/terms-and-conditions': 'Syarat & Ketentuan',
}

/** index.html description, restored on routes without their own SEO description. */
const DEFAULT_DESCRIPTION = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? null

function setMeta(attr: 'name' | 'property', key: string, value: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!value) { el?.remove(); return }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/** Document title + meta per route (SEO title/description/share image from Admin › Halaman Produk), GA4/Pixel from Pengaturan. */
function SiteMeta() {
  const { pathname } = useLocation()
  const content = useSiteContent()
  const firstPath = useRef(pathname)
  useEffect(() => {
    const page = content ? Object.values(content.pages).find(p => p.path === pathname) : undefined
    document.title = page?.seoTitle || `${ROUTE_TITLES[pathname] ?? 'Halaman tidak ditemukan'} | Diamengundang`
    setMeta('name', 'description', page?.seoDescription || DEFAULT_DESCRIPTION)
    setMeta('property', 'og:title', page ? document.title : null)
    setMeta('property', 'og:description', page?.seoDescription || null)
    setMeta('property', 'og:image', page?.ogImageUrl || null)
  }, [pathname, content])
  useEffect(() => {
    if (!content) return
    if (content.settings.ga4Id) loadGa4(content.settings.ga4Id)
    if (content.settings.metaPixelId) loadMetaPixel(content.settings.metaPixelId)
  }, [content])
  useEffect(() => {
    // GA4 tracks history changes itself (enhanced measurement); the Pixel needs a PageView per route.
    if (pathname !== firstPath.current) (window as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'PageView')
  }, [pathname])
  return null
}

function RouteFocus() {
  const { pathname, hash, key } = useLocation()
  // Decided once per navigation (location key), so StrictMode's double effect run can't flip it.
  const nav = useRef<{ key: string; path: string | null; samePage: boolean }>({ key: '', path: null, samePage: false })
  useEffect(() => {
    if (nav.current.key !== key) nav.current = { key, path: pathname, samePage: nav.current.path === pathname }
    const { samePage } = nav.current
    const target = hash ? document.getElementById(hash.slice(1)) : null
    const smooth = samePage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!target) {
      // Unknown #id on the same page: stay put. "Home" clicked on / glides to the top.
      if (!samePage || !hash) window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
      return
    }
    // In-page anchor (e.g. navbar "Order Sekarang" on /): smooth scroll. New route or first load: jump.
    const align = () => target.scrollIntoView(smooth ? { behavior: 'smooth', block: 'start' } : undefined)
    align()
    target.focus({ preventScroll: true })
    // Landing sections above the target load async (FAQ, reviews, catalog, lazy images), which pushes the
    // target down after the scroll started. Re-aim whenever the document height changes; stop once height and
    // scroll position have both been still for ~400ms, as soon as the visitor scrolls, or after ~4s.
    let lastHeight = document.documentElement.scrollHeight
    let lastY = window.scrollY
    let stable = 0
    let elapsed = 0
    let timer = 0
    const stop = () => {
      window.clearInterval(timer)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    timer = window.setInterval(() => {
      elapsed += 80
      const height = document.documentElement.scrollHeight
      const y = window.scrollY
      if (height !== lastHeight) { lastHeight = height; stable = 0; align() }
      else if (y !== lastY) stable = 0
      else stable += 1
      lastY = y
      if (stable >= 5 || elapsed >= 4000) stop()
    }, 80)
    return stop
  }, [pathname, hash, key])
  return null
}
function PendingSections() {
  // TODO: remaining CMS sections.
  return <>
    <Testimonials />
    <ThemeCatalog variant="landing" />
    <Features />
    <GuestbookShowcase />
    <GoogleReviews />
    <Faq />
    <LeadForm />
  </>
}
function ProductPlaceholder({ title }: { title: string }) {
  // TODO: Connect product content to the CMS when its API is available.
  return <section className="container placeholder"><h1>{title}</h1><p className="lead-text">Halaman sedang disiapkan. Katalog dan rincian layanan belum tersedia.</p><Button asChild variant="outline"><Link to="/">Kembali ke beranda</Link></Button></section>
}
export default function App() {
  return <BrowserRouter><SiteMeta /><RouteFocus /><CursorDot /><a href="#utama" className="skip-link">Lewati navigasi</a><AnnouncementBar /><Navbar /><main id="utama" tabIndex={-1}><Routes><Route path="/" element={<><BookingPopup /><Hero /><ActivityTicker /><PendingSections /></>} /><Route path="/tema" element={<TemaPage />} /><Route path="/booking" element={<BookingPage />} /><Route path="/bukutamu" element={<BukutamuPage />} /><Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} /><Route path="/terms-and-conditions" element={<LegalPage slug="terms-and-conditions" />} /><Route path="*" element={<ProductPlaceholder title="Halaman tidak ditemukan" />} /></Routes></main><Footer /></BrowserRouter>
}
