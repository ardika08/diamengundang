import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { ArrowRight, ScanLine, UserPlus, UserSearch } from 'lucide-react'
import { CHECKIN_COPY, CHECKIN_METHODS, CHECKIN_TURN_MS, type CheckinKey } from '../../data/bukutamu-checkin'
import { CheckinTablet } from './CheckinDemos'
import './bukutamu-checkin.css'

const ICONS: Record<CheckinKey, typeof ScanLine> = { scan: ScanLine, cari: UserSearch, manual: UserPlus }
const COUNT = CHECKIN_METHODS.length

/**
 * "Cara Check-in": 3 tabs (roving tabindex, Arrow/Home/End) + Portal Usher demo. Autoplay = the active tab's
 * progress bar (CSS, CHECKIN_TURN_MS); its `animationend` advances the tab. Demo and progress share one gate
 * (`.is-running`: on screen, tab visible, not hovered/focused, no reduced motion), so pausing freezes both.
 */
export function CheckinMethods() {
  const ref = useRef<HTMLElement | null>(null)
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([])
  const [index, setIndex] = useState(0)
  const [nonce, setNonce] = useState(0)
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined')
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', sync)
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const rm = () => setReduced(mq.matches)
    mq.addEventListener('change', rm)
    return () => { document.removeEventListener('visibilitychange', sync); mq.removeEventListener('change', rm) }
  }, [])

  const running = inView && pageVisible && !hover && !focus && !reduced
  const select = (i: number) => { setIndex(((i % COUNT) + COUNT) % COUNT); setNonce(n => n + 1) }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = tabsRef.current.indexOf(document.activeElement as HTMLButtonElement)
    if (cur < 0) return
    const next = { ArrowDown: cur + 1, ArrowRight: cur + 1, ArrowUp: cur - 1, ArrowLeft: cur - 1, Home: 0, End: COUNT - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const n = ((next % COUNT) + COUNT) % COUNT
    select(n)
    tabsRef.current[n]?.focus()
  }
  const onBlur = (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false) }

  const active = CHECKIN_METHODS[index]
  const { title } = CHECKIN_COPY
  return (
    <section id="cara-checkin" ref={ref} className={`band band-muted bkc-section${running ? ' is-running' : ''}`} aria-labelledby="bkc-title"
      style={{ '--bkc-turn': `${CHECKIN_TURN_MS}ms` } as React.CSSProperties}
      onPointerEnter={e => { if (e.pointerType !== 'touch') setHover(true) }} onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)} onBlur={onBlur}>
      <div className="container bkc-in">
        <div className="bkc-side">
          <p className="bkc-eyebrow">{CHECKIN_COPY.eyebrow}</p>
          <h2 id="bkc-title">{title.before}<span className="bkc-nowrap">{title.keep}</span> <span className="bkc-accent">{title.accent}</span></h2>
          <p className="bkc-lead">{CHECKIN_COPY.lead}</p>
          <div className="bkc-tabs" role="tablist" aria-label="Cara check-in" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {CHECKIN_METHODS.map((m, i) => {
              const on = i === index
              const Icon = ICONS[m.key]
              return <button key={m.key} ref={el => { tabsRef.current[i] = el }} type="button" role="tab" id={`bkc-tab-${m.key}`}
                aria-selected={on} aria-controls="bkc-panel" tabIndex={on ? 0 : -1} className={`bkc-tab${on ? ' is-active' : ''}`} onClick={() => select(i)}>
                <span className="bkc-tab-ico"><Icon strokeWidth={2.2} aria-hidden="true" /></span>
                <span className="bkc-tab-title">{m.title}</span>
                <span className="bkc-tab-num" aria-hidden="true">{i + 1}</span>
                <ArrowRight className="bkc-tab-arrow" strokeWidth={2.2} aria-hidden="true" />
                {on && !reduced && <span className="bkc-prog" aria-hidden="true"><i key={nonce} onAnimationEnd={() => select(index + 1)} /></span>}
              </button>
            })}
          </div>
        </div>
        <div className="bkc-panel" role="tabpanel" id="bkc-panel" aria-labelledby={`bkc-tab-${active.key}`} tabIndex={0}>
          <div className="bkc-stage" aria-hidden="true">
            <div className="bkc-demo" key={`${active.key}-${nonce}`}><CheckinTablet active={active.key} /></div>
          </div>
          <div className="bkc-cap" key={active.key}>
            <p className="bkc-cap-eye">Cara {index + 1} dari {COUNT}</p>
            <h3>{active.title}</h3>
            <p>{active.desc}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
