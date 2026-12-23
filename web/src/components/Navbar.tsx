import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Button } from './ui/button'
import { trackLeadClick } from '../lib/analytics'
import { isHiddenAnchor, useSiteContent, useSiteContentSettled } from '../lib/site-content'

const canHover = () => window.matchMedia('(hover: hover) and (min-width: 900px)').matches

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [products, setProducts] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const productToggle = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement | null>(null)
  const content = useSiteContent()
  const settled = useSiteContentSettled()
  const logoUrl = content?.settings.logoUrl
  function close() { setOpen(false); setProducts(false) }

  // Thin bottom border fades in once scrolled past 8px (rAF-throttled).
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    let raf = 0
    const apply = () => header.classList.toggle('is-scrolled', window.scrollY > 8)
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => { raf = 0; apply() })
    }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [])

  return <header className="site-header" ref={headerRef} onKeyDown={event => {
    if (event.key !== 'Escape') return
    if (products) { setProducts(false); productToggle.current?.focus() }
    else if (open) { setOpen(false); toggle.current?.focus() }
  }}>
    <div className="container nav-row">
      <Link className="wordmark" to="/" onClick={close} aria-label="Diamengundang, beranda">
        {/* Admin › Pengaturan logo when uploaded; the text wordmark otherwise. */}
        {logoUrl ? <img className="wordmark-logo" src={logoUrl} alt="" /> : <>diamengundang<span aria-hidden="true">.</span></>}
      </Link>
      <button className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="navigation" aria-label={open ? 'Tutup' : 'Menu'} onClick={() => setOpen(!open)}>
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>
      <nav id="navigation" className={open ? 'navigation is-open' : 'navigation'} aria-label="Navigasi utama">
        <div className="nav-links">
          <Link to="/" onClick={close}>Home</Link>
          <div className="product-nav"
            onMouseEnter={() => { if (canHover()) setProducts(true) }}
            onMouseLeave={() => { if (canHover()) setProducts(false) }}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProducts(false) }}>
            <button ref={productToggle} aria-expanded={products} aria-controls="product-links" onClick={() => setProducts(!products)}>
              Produk &amp; Layanan <ChevronDown size={16} aria-hidden="true" className={products ? 'chevron is-open' : 'chevron'} />
            </button>
            {products && <div id="product-links" className="dropdown">
              <Link to="/tema" onClick={close}>Undangan Digital</Link>
              <Link to="/bukutamu" onClick={close}>Bukutamu Digital</Link>
            </div>}
          </div>
          {!isHiddenAnchor('/#testimoni', content, settled) && <Link to="/#testimoni" onClick={close}>Testimoni</Link>}
          <Link to="/#faq" onClick={close}>FAQ</Link>
        </div>
        <Button asChild variant="dark"><Link to="/#form-lead" onClick={() => { trackLeadClick('navbar'); close() }}>Order Sekarang</Link></Button>
      </nav>
    </div>
  </header>
}
