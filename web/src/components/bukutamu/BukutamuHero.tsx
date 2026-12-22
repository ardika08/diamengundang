import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '../ui/button'
import { BorderBeam } from '../ui/border-beam'
import { BeforeAfterSlider } from '../ui/beui-before-after-slider'
import { FloatingFeature } from '../FloatingFeature'
import { PaperGuestbookMock } from './PaperGuestbookMock'
import { DigitalGuestbookMock } from './DigitalGuestbookMock'
import { bukutamuHeroFeatures } from './bukutamu-hero-features'
import { bukutamuCompare, type CompareImage } from '../../data/bukutamu-hero'
import { trackLeadClick } from '../../lib/analytics'
import './bukutamu-hero.css'

function layer(image: CompareImage | null, mock: ReactNode) {
  if (!image) return <div aria-hidden="true">{mock}</div>
  return <img className="bkh-img" src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false} decoding="async" />
}

export function BukutamuHero() {
  const { before, after, labels, windowTitle } = bukutamuCompare
  return <section className="hero bkh" aria-labelledby="bkh-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="container hero-inner">
      <div className="hero-copy bkh-head">
        <div className="float-layer float-layer-hero" aria-hidden="true">
          {bukutamuHeroFeatures.map(feature => <FloatingFeature key={feature.label} feature={feature} breakpoints={['desktop', 'tablet']} />)}
        </div>
        <p className="eyebrow">Bukutamu Digital</p>
        <h1 id="bkh-title">
          <span className="hero-line"><span className="hero-line-inner">Bukutamu digital,</span></span>
          <span className="hero-line"><span className="hero-line-inner">tamu datang <span className="hero-mark">tanpa antre</span></span></span>
        </h1>
        <p className="hero-description">Catat kehadiran lewat QR atau selfie, pantau tamu yang hadir, dan atur meja dalam satu tempat.</p>
        <div className="hero-actions">
          <Button asChild className="has-beam"><Link to="/#form-lead" onClick={() => trackLeadClick('bukutamu')}><BorderBeam />Konsultasi Sekarang<ArrowRight size={18} strokeWidth={2} aria-hidden="true" className="cta-arrow" /></Link></Button>
          <Button asChild variant="outline" className="has-beam"><Link to="/bukutamu#bukutamu"><BorderBeam delay="-2.5s" />Lihat Fitur</Link></Button>
        </div>
      </div>
      <div className="hero-visual bkh-visual">
        <div className="bkh-window">
          <div className="bkh-window-bar" aria-hidden="true">
            <span className="bkh-window-dots"><i /><i /><i /></span>
            <span className="bkh-window-title">{windowTitle}</span>
          </div>
          <BeforeAfterSlider className="bkh-frame rounded-none" labels={labels} before={layer(before, <PaperGuestbookMock />)} after={layer(after, <DigitalGuestbookMock />)} />
        </div>
        {!(before && after) && <p className="bkh-caption">Ilustrasi tampilan, bukan data tamu sungguhan.</p>}
      </div>
    </div>
  </section>
}
