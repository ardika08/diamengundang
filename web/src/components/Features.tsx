import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { getFeatures, type Feature } from '../data/features'
import { planBento, type BentoPlacement } from './features-bento'
import { FeatureIcon } from './feature-icons'
import { RsvpMini } from './RsvpMini'
import { CountdownMini } from './CountdownMini'
import { QrMini } from './QrMini'

// Code-managed header copy (approved Varian A). Feature items come from the CMS "Fitur" module.
const COPY = {
  eyebrow: 'Fitur',
  h2: 'Semua yang tamu butuhkan, dalam satu tautan.',
  lead: 'Kirim undangan lewat WhatsApp, terima RSVP dan ucapan, tampilkan lokasi, countdown, hingga QR check-in. Fitur tiap tema tercantum di detail tema.',
}

function supportsIntersectionObserver() {
  return typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function'
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return reduced
}

function Tile({ placement, index, active, reduced }: { placement: BentoPlacement; index: number; active: boolean; reduced: boolean }) {
  const { feature, large, mini, span, rows, cls, lastOdd } = placement
  const className = [
    'fit-tile',
    large ? 'fit-tile-L' : 'fit-tile-S',
    cls,
    lastOdd ? 'is-last-odd' : '',
  ].filter(Boolean).join(' ')
  const style = { '--c': span, '--r': rows, '--i': Math.min(index, 8) } as CSSProperties
  const copy = (
    <div className="fit-copy">
      <span className="fit-ico"><FeatureIcon name={feature.icon} /></span>
      <h3>{feature.title}</h3>
      <p>{feature.description}</p>
    </div>
  )

  if (large) {
    return (
      <li className={className} style={style} data-feature-id={feature.id} data-key={feature.featureKey ?? ''} data-large="true">
        {copy}
        {mini === 'rsvp' && <RsvpMini active={active} reduced={reduced} />}
        {mini === 'countdown' && <CountdownMini active={active} />}
        {mini === 'qr' && <QrMini active={active} />}
      </li>
    )
  }

  return (
    <li className={className} style={style} data-feature-id={feature.id} data-key={feature.featureKey ?? ''}>
      <span className="fit-ico"><FeatureIcon name={feature.icon} /></span>
      <h3>{feature.title}</h3>
      <p>{feature.description}</p>
    </li>
  )
}

function FeaturesSection({ items }: { items: Feature[] }) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const reduced = usePrefersReducedMotion()
  const hasIO = supportsIntersectionObserver()
  const [enteredOnce, setEnteredOnce] = useState(false)
  const [inView, setInView] = useState(() => !hasIO)
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden)

  // Entrance runs once; in-view state keeps the mini-UI loops gated to the visible section.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced || !hasIO) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting) setEnteredOnce(true)
      }
    }, { threshold: 0.06 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [items, reduced, hasIO])

  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])

  const entered = enteredOnce || reduced || !hasIO
  const active = inView && pageVisible && !reduced
  const className = ['fit-section', 'band', 'band-muted', entered ? 'is-in' : 'is-pending', active ? 'is-live' : ''].filter(Boolean).join(' ')
  const placements = planBento(items)

  return (
    <section ref={sectionRef} id="fitur" className={className} aria-labelledby="fitur-title">
      <div className="container">
        <header className="fit-head">
          <p className="fit-eyebrow">{COPY.eyebrow}</p>
          <h2 className="fit-title" id="fitur-title">{COPY.h2}</h2>
          <p className="fit-lead">{COPY.lead}</p>
        </header>
        <ul className="fit-bento" role="list">
          {placements.map((placement, index) => (
            <Tile key={placement.feature.id} placement={placement} index={index} active={active} reduced={reduced} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Features() {
  const [items, setItems] = useState<Feature[] | null>(null)

  useEffect(() => {
    let alive = true
    getFeatures()
      .then(list => { if (alive) setItems(list) })
      .catch(() => { if (alive) setItems([]) })
    return () => { alive = false }
  }, [])

  if (!items || items.length === 0) return null
  return <FeaturesSection items={items} />
}
