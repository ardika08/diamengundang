import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from './ui/button'
import { BorderBeam } from './ui/border-beam'
import { FloatingFeature } from './FloatingFeature'
import { HubDiagram } from './HubDiagram'
import { heroFeatures } from './hero-features'
import { trackLeadClick } from '../lib/analytics'

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null)

  // Grid spotlight (desktop only): cursor drives --mx/--my in [-1, 1],
  // eased in a rAF loop and reset on leave. No per-frame React state.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px) and (prefers-reduced-motion: no-preference)').matches) return
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = false
    const write = () => {
      hero.style.setProperty('--mx', cx.toFixed(4))
      hero.style.setProperty('--my', cy.toFixed(4))
    }
    const step = () => {
      cx += (tx - cx) * 0.16
      cy += (ty - cy) * 0.16
      if (Math.abs(tx - cx) < 0.0004 && Math.abs(ty - cy) < 0.0004) {
        cx = tx; cy = ty; write(); running = false; return
      }
      write()
      raf = requestAnimationFrame(step)
    }
    const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(step) } }
    const onMove = (event: PointerEvent) => {
      const r = hero.getBoundingClientRect()
      tx = ((event.clientX - r.left) / r.width) * 2 - 1
      ty = ((event.clientY - r.top) / r.height) * 2 - 1
      kick()
    }
    const onEnter = () => { hero.dataset.pointer = 'true' }
    const onLeave = () => { tx = 0; ty = 0; delete hero.dataset.pointer; kick() }
    hero.addEventListener('pointermove', onMove, { passive: true })
    hero.addEventListener('pointerenter', onEnter)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerenter', onEnter)
      hero.removeEventListener('pointerleave', onLeave)
      hero.style.removeProperty('--mx')
      hero.style.removeProperty('--my')
    }
  }, [])

  return <section className="hero" ref={heroRef} aria-labelledby="hero-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="hero-grid-spot" aria-hidden="true" />
    <div className="container hero-inner">
      <div className="float-layer float-layer-hero" aria-hidden="true">
        {heroFeatures.map(feature => <FloatingFeature key={feature.label} feature={feature} breakpoints={['desktop', 'tablet']} />)}
      </div>
      <div className="hero-copy">
        <h1 id="hero-title">
          <span className="hero-line"><span className="hero-line-inner">Undangan Digital</span></span>
          <span className="hero-line"><span className="hero-line-inner">untuk <span className="hero-mark">Momen</span></span></span>
          <span className="hero-line"><span className="hero-line-inner"><span className="hero-mark">Tak Terlupakan</span></span></span>
        </h1>
        <div className="hero-actions">
          <Button asChild className="has-beam"><Link to="/tema"><BorderBeam />Lihat Koleksi Tema<ArrowRight size={18} strokeWidth={2} aria-hidden="true" className="cta-arrow" /></Link></Button>
          <Button asChild variant="outline" className="has-beam"><Link to="/#form-lead" onClick={() => trackLeadClick('hero')}><BorderBeam delay="-2.5s" />Konsultasi Sekarang</Link></Button>
        </div>
        <p className="hero-description">Undangan website dan buku tamu digital untuk merayakan hari istimewamu dengan lebih praktis dan berkesan.</p>
      </div>
      <div className="hero-visual">
        <HubDiagram />
        <p className="sr-only">Undangan dikirim lewat WhatsApp; RSVP, hadiah, dan check-in tamu tercatat otomatis.</p>
      </div>
    </div>
  </section>
}
