import { useEffect, useRef, useState } from 'react'
import { Check, QrCode } from 'lucide-react'
import type { BukutamuShowcase } from '../../data/bukutamu-showcase'
import { QrScanScene } from './QrScanScene'
import { PhotoCarousel } from './PhotoCarousel'
import './bukutamu-showcase.css'

const PILL_ICONS = { qr: QrCode } as const

/**
 * One feature section of /bukutamu. `live` = on screen and tab visible (drives the scene loop and carousel
 * autoplay); `in` = has entered once (benefit cards fade up). Without IntersectionObserver both are on.
 */
function useSectionState(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(typeof IntersectionObserver === 'undefined')
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible')
  const [entered, setEntered] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting)
      if (entry.isIntersecting && entry.intersectionRatio > 0.12) setEntered(true)
    }, { threshold: [0, 0.12] })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  useEffect(() => {
    const sync = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  return { live: onScreen && visible, entered }
}

export function FeatureShowcase({ data }: { data: BukutamuShowcase }) {
  const ref = useRef<HTMLElement | null>(null)
  const { live, entered } = useSectionState(ref)
  const [armed, setArmed] = useState(false)
  // Hide the cards for the entrance only when JS + IO run and the section is still below the fold.
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top > innerHeight * 0.88) setArmed(true)
  }, [])
  const Icon = PILL_ICONS[data.scene]
  const showPhotos = data.photos.length > 0 || !import.meta.env.PROD
  const titleId = `${data.id}-title`

  return (
    <section id={data.id} ref={ref} className={`band bks${armed ? ' is-armed' : ''}${entered ? ' is-in' : ''}`} aria-labelledby={titleId}>
      <div className="container bks-inner">
        <header className="bks-head">
          <span className="bks-pill"><Icon size={16} strokeWidth={2.2} aria-hidden="true" />{data.pill}</span>
          <h2 id={titleId}>{data.title.before}<span className="bks-accent">{data.title.accent}</span>{data.title.after}</h2>
        </header>

        <QrScanScene live={live} />

        <p className="bks-lead">{data.lead}</p>
        <ul className="bks-benefits">
          {data.benefits.map((b, i) => (
            <li key={b.title} className="bks-card" style={{ '--i': i } as React.CSSProperties}>
              <span className="bks-check"><Check strokeWidth={3} aria-hidden="true" /></span>
              <span className="bks-card-copy"><b>{b.title}</b><span>{b.desc}</span></span>
            </li>
          ))}
        </ul>

        {showPhotos && <PhotoCarousel photos={data.photos} label={data.photosLabel} live={live} />}
      </div>
    </section>
  )
}
