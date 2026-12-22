import { useEffect, useRef, useState } from 'react'
import { Check, Eye, MessageCircle, Pause, Play, X } from 'lucide-react'
import { WhatsappFanout, WhatsappGlyph } from './WhatsappFanout'
import { WHATSAPP_FEATURES, WHATSAPP_METHODS, type WhatsappKind } from '../../data/bukutamu-whatsapp'
import { trackWhatsappExampleView } from '../../lib/analytics'
import { WhatsappExampleDialog } from './WhatsappExampleDialog'
import './bukutamu-whatsapp.css'
import './bukutamu-whatsapp-scene.css'

function useSectionState(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(typeof IntersectionObserver === 'undefined')
  const [entered, setEntered] = useState(typeof IntersectionObserver === 'undefined')
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting)
      if (entry.isIntersecting && entry.intersectionRatio > 0.12) setEntered(true)
    }, { threshold: [0, 0.12] })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  useEffect(() => {
    const sync = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  return { live: onScreen && visible, entered }
}

export function WhatsappSection() {
  const ref = useRef<HTMLElement>(null)
  const { live, entered } = useSectionState(ref)
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (ref.current && ref.current.getBoundingClientRect().top > innerHeight * 0.88) setArmed(true)
  }, [])
  const [paused, setPaused] = useState(false)
  const [example, setExample] = useState<{ kind: WhatsappKind; opener: HTMLButtonElement } | null>(null)
  return <section ref={ref} id="kirim-undangan" className={`band band-muted bkw-section${armed ? ' is-armed' : ''}${entered ? ' is-in' : ''}${live && !paused && !example ? ' is-live' : ''}`} aria-labelledby="bkw-title">
    <div className="container">
      <header className="bkw-head">
        <span className="bkw-pill"><MessageCircle size={16} aria-hidden="true" />Kirim Undangan</span>
        <h2 id="bkw-title">Sebar undangan lewat <span>WhatsApp</span>, pilih caranya</h2>
        <p>Kirim otomatis ke banyak tamu sekaligus lewat WhatsApp Official, atau kirim sendiri satu per satu dari nomor pribadimu.</p>
      </header>
      <div className="bkw-cards">
        {WHATSAPP_METHODS.map(method => <article key={method.kind} className={`bkw-card bkw-${method.kind}`} data-kind={method.kind}>
          <header className="bkw-card-header">
            <div className="bkw-method-title"><WhatsappGlyph /><h3>{method.title}</h3></div>
            <p className="bkw-description">{method.description}</p>
            <WhatsappFanout kind={method.kind} />
            <svg className="bkw-wave" viewBox="0 0 500 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 Q125 0 250 24 T500 24 V40 H0Z" /></svg>
          </header>
          <div className="bkw-card-body">
            <div className="bkw-chip-slot">{method.kind === 'official' && <span className="bkw-chip">Sudah termasuk dalam paket</span>}</div>
            <ul className="bkw-features" role="list">{WHATSAPP_FEATURES.map((feature, i) => <li key={feature} className="bkw-row" style={{ '--i': i } as React.CSSProperties}>
              <span className="bkw-mark" aria-hidden="true">{method.kind === 'official' ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}</span>
              <span><span className="sr-only">{method.kind === 'official' ? 'Tersedia: ' : 'Tidak tersedia: '}</span>{feature}</span>
            </li>)}</ul>
            <button type="button" className="bkw-example" aria-haspopup="dialog" aria-label={`Lihat Contoh ${method.title}`} onClick={event => {
              setExample({ kind: method.kind, opener: event.currentTarget })
              trackWhatsappExampleView(method.kind)
            }}><Eye size={18} aria-hidden="true" />Lihat Contoh</button>
          </div>
        </article>)}
      </div>
      <div className="bkw-motion"><button type="button" onClick={() => setPaused(!paused)}>{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}{paused ? 'Putar animasi' : 'Jeda animasi'}</button></div>
    </div>
    {example && <WhatsappExampleDialog kind={example.kind} opener={example.opener} onClosed={() => setExample(null)} />}
  </section>
}
