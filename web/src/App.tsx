import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { AnnouncementBar } from './components/AnnouncementBar'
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

function RouteFocus() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = `${ROUTE_TITLES[pathname] ?? 'Halaman tidak ditemukan'} | Diamengundang`
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (!target) { window.scrollTo(0, 0); return }
    target.scrollIntoView()
    target.focus({ preventScroll: true })
    // Landing sections above the target load async (FAQ, reviews, catalog), which pushes the target
    // down after the first scroll. Keep it aligned while the document height settles; stop as soon
    // as the visitor scrolls or ~3.2s pass.
    let lastHeight = document.documentElement.scrollHeight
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
      if (height !== lastHeight) { lastHeight = height; stable = 0; target.scrollIntoView() }
      else stable += 1
      if (stable >= 5 || elapsed >= 3200) stop()
    }, 80)
    return stop
  }, [pathname, hash])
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
  return <BrowserRouter><RouteFocus /><a href="#utama" className="skip-link">Lewati navigasi</a><AnnouncementBar /><Navbar /><main id="utama" tabIndex={-1}><Routes><Route path="/" element={<><BookingPopup /><Hero /><ActivityTicker /><PendingSections /></>} /><Route path="/tema" element={<TemaPage />} /><Route path="/booking" element={<BookingPage />} /><Route path="/bukutamu" element={<BukutamuPage />} /><Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} /><Route path="/terms-and-conditions" element={<LegalPage slug="terms-and-conditions" />} /><Route path="*" element={<ProductPlaceholder title="Halaman tidak ditemukan" />} /></Routes></main><Footer /></BrowserRouter>
}
