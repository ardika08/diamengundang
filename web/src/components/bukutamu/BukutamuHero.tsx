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
import { useSiteContent } from '../../lib/site-content'
import './bukutamu-hero.css'

function layer(image: CompareImage | null, mock: ReactNode) {
  if (!image) return <div aria-hidden="true">{mock}</div>
  return <img className="bkh-img" src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false} decoding="async" />
}

/** Wraps the first occurrence of `highlight` in the blue mark. */
function marked(line: string, highlight: string): ReactNode {
  const i = highlight ? line.indexOf(highlight) : -1
  if (i < 0) return line
  return <>{line.slice(0, i)}<span className="hero-mark">{highlight}</span>{line.slice(i + highlight.length)}</>
}

export function BukutamuHero() {
  const { before, after, labels, windowTitle } = bukutamuCompare
  // Admin › Halaman Produk › Bukutamu once the bundle is in; the code copy (same text as the CMS default) until then.
  const page = useSiteContent()?.pages.bukutamu
  const line1 = page?.heroTitle ?? 'Bukutamu digital,'
  const line2 = page ? page.heroTitleLine2 : 'tamu datang tanpa antre'
  const highlight = page ? page.heroHighlight : 'tanpa antre'
  const subtitle = page?.heroSubtitle ?? 'Catat kehadiran lewat QR atau selfie, pantau tamu yang hadir, dan atur meja dalam satu tempat.'
  return <section className="hero bkh" aria-labelledby="bkh-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="container hero-inner">
      <div className="hero-copy bkh-head">
        <div className="float-layer float-layer-hero" aria-hidden="true">
          {bukutamuHeroFeatures.map(feature => <FloatingFeature key={feature.label} feature={feature} breakpoints={['desktop', 'tablet']} />)}
        </div>
        <p className="eyebrow">Bukutamu Digital</p>
        <h1 id="bkh-title">
          <span className="hero-line"><span className="hero-line-inner">{line2 ? line1 : marked(line1, highlight)}</span></span>
          {line2 && <span className="hero-line"><span className="hero-line-inner">{marked(line2, highlight)}</span></span>}
        </h1>
        <p className="hero-description">{subtitle}</p>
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
