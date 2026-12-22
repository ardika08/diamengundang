import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type FocusEvent as ReactFocusEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  DOORPRIZE_NAMES, DOORPRIZE_WINNER, GUESTBOOK_COPY, GUESTBOOK_FEATURES, GUESTBOOK_TURN_MS, WA_GUESTS,
} from '../data/guestbook-features'
import { trackLeadClick } from '../lib/analytics'
import { GuestbookDemo } from './guestbook/GuestbookDemo'
import { GbIcon } from './guestbook/guestbook-ui'

const COUNT = GUESTBOOK_FEATURES.length
const nn = (i: number) => String(i + 1).padStart(2, '0')
function setText(el: HTMLElement, value: string) {
  if (el.textContent !== value) el.textContent = value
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

type Counter = { el: HTMLElement; from: number; to: number; delay: number; dur: number }
type ActiveMotion = { counters: Counter[]; dz: HTMLElement | null; dzName: string; dzWin: boolean; dzNext: number }

/** `page` = on /bukutamu itself: no self-link to /bukutamu, a single "Konsultasi" CTA. */
export function GuestbookShowcase({ variant = 'landing' }: { variant?: 'landing' | 'page' }) {
  const rootRef = useRef<HTMLElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const tablistRef = useRef<HTMLDivElement | null>(null)
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([])
  const indexRef = useRef(0)
  const autoScrollRef = useRef(false)
  const activeRef = useRef<ActiveMotion>({ counters: [], dz: null, dzName: '', dzWin: false, dzNext: 0 })
  const stateRef = useRef({
    elapsed: 0, running: false, hover: false, focus: false,
    inView: !supportsIntersectionObserver(), pageVisible: typeof document === 'undefined' || !document.hidden,
    waTurn: 0,
  })

  const reduced = usePrefersReducedMotion()
  const reducedRef = useRef(reduced)
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches)
  const [index, setIndex] = useState(0)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767.98px)')
    const sync = () => setCompact(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  // Toggle the single running gate (.is-running) from pointer/focus/viewport/visibility/reduced-motion state.
  const syncRunning = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const st = stateRef.current
    const on = !reducedRef.current && st.inView && !st.hover && !st.focus && st.pageVisible
    if (on !== st.running) {
      st.running = on
      root.classList.toggle('is-running', on)
    }
  }, [])

  // Prepare the freshly mounted demo: counters start at `from`, doorprize shuffles, WA guest rotates.
  // Under reduced motion the markup's base state is already the final frame.
  const prepareActive = useCallback(() => {
    const vp = viewportRef.current
    if (!vp) return
    const can = !reducedRef.current
    const counters: Counter[] = Array.from(vp.querySelectorAll<HTMLElement>('[data-cnt]')).map(el => ({
      el, from: Number(el.dataset.from ?? 0), to: Number(el.dataset.to ?? 0), delay: Number(el.dataset.delay ?? 0), dur: Number(el.dataset.dur ?? 1200),
    }))
    for (const c of counters) setText(c.el, can ? String(c.from) : String(c.to))

    const dz = vp.querySelector<HTMLElement>('[data-dz]')
    let dzName = '', dzWin = false, dzNext = 0
    if (dz) {
      const nameEl = dz.querySelector<HTMLElement>('.dz-name')
      if (can) {
        dz.classList.remove('is-win')
        dzName = DOORPRIZE_NAMES[Math.floor(Math.random() * DOORPRIZE_NAMES.length)]
        if (nameEl) nameEl.textContent = dzName
      } else {
        dz.classList.add('is-win')
        dzWin = true
        if (nameEl) nameEl.textContent = dz.dataset.winner || DOORPRIZE_WINNER
      }
    }

    const waName = vp.querySelector<HTMLElement>('[data-wa-name]')
    const waLink = vp.querySelector<HTMLElement>('[data-wa-link]')
    if (waName && waLink && can) {
      const k = stateRef.current.waTurn % WA_GUESTS.length
      stateRef.current.waTurn = (k + 1) % WA_GUESTS.length
      const guest = WA_GUESTS[k]
      waName.textContent = guest.name
      waLink.textContent = `diamengundang.id/sekar-bima/${guest.slug}`
    }

    activeRef.current = { counters, dz, dzName, dzWin, dzNext }
  }, [])

  const select = useCallback((i: number, auto = false) => {
    const next = ((i % COUNT) + COUNT) % COUNT
    autoScrollRef.current = auto
    stateRef.current.elapsed = 0
    rootRef.current?.style.setProperty('--p', '0')
    if (next === indexRef.current) {
      setNonce(n => n + 1)
    } else {
      indexRef.current = next
      setIndex(next)
    }
  }, [])

  // JS-driven demo parts share the autoplay clock, so pause/resume freezes counters and the doorprize shuffle too.
  const updateMotion = useCallback((elapsed: number) => {
    const active = activeRef.current
    for (const c of active.counters) {
      const t = Math.max(0, Math.min(1, (elapsed - c.delay) / c.dur))
      const v = Math.round(c.from + (c.to - c.from) * (1 - Math.pow(1 - t, 3)))
      setText(c.el, String(v))
    }
    if (active.dz) {
      const nameEl = active.dz.querySelector<HTMLElement>('.dz-name')
      if (elapsed < 3400) {
        if (elapsed >= active.dzNext) {
          let name = DOORPRIZE_NAMES[Math.floor(Math.random() * DOORPRIZE_NAMES.length)]
          if (name === active.dzName) name = DOORPRIZE_NAMES[(DOORPRIZE_NAMES.indexOf(name) + 1) % DOORPRIZE_NAMES.length]
          active.dzName = name
          if (nameEl) nameEl.textContent = name
          active.dzNext = elapsed + 70
        }
      } else if (!active.dzWin) {
        active.dzWin = true
        if (nameEl) nameEl.textContent = active.dz.dataset.winner || DOORPRIZE_WINNER
        active.dz.classList.add('is-win')
      }
    }
  }, [])

  // Single rAF clock for the whole section; no per-frame React state. Runs only while .is-running.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - last))
      last = now
      const st = stateRef.current
      if (st.running) {
        st.elapsed += dt
        if (st.elapsed >= GUESTBOOK_TURN_MS) {
          select(indexRef.current + 1, true)
        } else {
          rootRef.current?.style.setProperty('--p', Math.min(1, st.elapsed / GUESTBOOK_TURN_MS).toFixed(4))
          updateMotion(st.elapsed)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [select, updateMotion])

  // New demo (or reduced-motion remount): prepare its animated parts before paint, and center the active chip after autoplay advances.
  useLayoutEffect(() => {
    indexRef.current = index
    prepareActive()
    if (!autoScrollRef.current) return
    autoScrollRef.current = false
    const list = tablistRef.current
    const tab = tabsRef.current[index]
    if (!list || !tab || list.scrollWidth <= list.clientWidth + 1) return
    const lr = list.getBoundingClientRect(), tr = tab.getBoundingClientRect()
    const max = list.scrollWidth - list.clientWidth
    const left = Math.max(0, Math.min(max, list.scrollLeft + (tr.left - lr.left) - (list.clientWidth - tab.offsetWidth) / 2))
    list.scrollTo({ left, behavior: reducedRef.current ? 'auto' : 'smooth' })
  }, [index, nonce, reduced, prepareActive])

  // Reduced motion: stop autoplay, reset clock, and remount the demo so base markup shows the final static frame.
  useEffect(() => {
    const was = reducedRef.current
    reducedRef.current = reduced
    stateRef.current.elapsed = 0
    rootRef.current?.style.setProperty('--p', '0')
    if (was !== reduced) setNonce(n => n + 1)
    syncRunning()
  }, [reduced, syncRunning])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (!supportsIntersectionObserver()) {
      stateRef.current.inView = true
      syncRunning()
      return
    }
    stateRef.current.inView = false
    syncRunning()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        stateRef.current.inView = entry.isIntersecting
        syncRunning()
      }
    }, { threshold: 0.12 })
    observer.observe(root)
    return () => observer.disconnect()
  }, [syncRunning])

  useEffect(() => {
    const sync = () => {
      stateRef.current.pageVisible = !document.hidden
      syncRunning()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [syncRunning])

  const onPointerEnter = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    stateRef.current.hover = true
    syncRunning()
  }
  const onPointerLeave = () => {
    stateRef.current.hover = false
    syncRunning()
  }
  const onFocus = () => {
    stateRef.current.focus = true
    syncRunning()
  }
  const onBlur = (e: ReactFocusEvent<HTMLElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
    stateRef.current.focus = false
    syncRunning()
  }
  const onTablistKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = tabsRef.current
    const cur = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (cur < 0) return
    let next = cur
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (cur + 1) % tabs.length
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (cur - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    else return
    e.preventDefault()
    select(next, false)
    tabs[next]?.focus()
  }

  const active = GUESTBOOK_FEATURES[index]
  const activeTabId = `bt-tab-${active.key}`
  const panelId = 'bt-panel'

  return (
    <section
      ref={rootRef} id="bukutamu" className="band bt-section" tabIndex={-1} aria-labelledby="bukutamu-title"
      data-autoplay="1" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onFocus={onFocus} onBlur={onBlur}
    >
      <div className="container bt-in">
        <header className="bt-head">
          <div>
            <p className="bt-eyebrow">{GUESTBOOK_COPY.eyebrow}</p>
            <h2 id="bukutamu-title">{GUESTBOOK_COPY.h2}</h2>
          </div>
          <div>
            <p className="bt-lead">{GUESTBOOK_COPY.lead}</p>
            <div className="bt-ctas">
              {variant === 'landing'
                ? <>
                  <Link className="bt-btn bt-btn-primary" to="/bukutamu">{GUESTBOOK_COPY.cta1}<GbIcon name="arrow" sw={2.2} /></Link>
                  <Link className="bt-btn bt-btn-ghost" to="/#form-lead" onClick={() => trackLeadClick('bukutamu')}>{GUESTBOOK_COPY.cta2}</Link>
                </>
                : <Link className="bt-btn bt-btn-primary" to="/#form-lead" onClick={() => trackLeadClick('bukutamu')}>{GUESTBOOK_COPY.cta2}<GbIcon name="arrow" sw={2.2} /></Link>}
            </div>
          </div>
        </header>

        <div className="bt-layout">
          <div ref={tablistRef} className="bt-tabs" role="tablist" aria-label="Fitur Bukutamu Digital" aria-orientation={compact ? 'horizontal' : 'vertical'} onKeyDown={onTablistKeyDown}>
            {GUESTBOOK_FEATURES.map((f, i) => {
              const on = i === index
              return (
                <button
                  key={f.key} ref={el => { tabsRef.current[i] = el }} type="button" role="tab"
                  id={`bt-tab-${f.key}`} aria-selected={on} aria-controls={panelId} tabIndex={on ? 0 : -1}
                  className={`bt-tab${on ? ' is-active' : ''}`} data-idx={i} onClick={() => select(i, false)}
                >
                  <span className="bt-num">{nn(i)}</span>
                  <span className="bt-ico"><GbIcon name={f.icon} /></span>
                  <span className="bt-tit">{f.title}</span>
                  <span className="bt-prog" aria-hidden="true"><i /></span>
                </button>
              )
            })}
          </div>

          <div className="bt-panel" role="tabpanel" id={panelId} aria-labelledby={activeTabId} tabIndex={0}>
            <div className="bt-card">
              <div className="bt-stage">
                <div ref={viewportRef} className="bt-viewport" aria-hidden="true">
                  <GuestbookDemo key={`${active.key}-${nonce}`} feature={active} />
                </div>
              </div>
              <div className="bt-cap-slot">
                <div className="bt-cap" key={active.key}>
                  <div className="bt-cap-main">
                    <p className="bt-cap-eye">{nn(index)} · {active.tag}</p>
                    <h3 className="bt-cap-title">{active.title}</h3>
                    <p className="bt-cap-desc">{active.desc}</p>
                  </div>
                  <div className="bt-cap-side">
                    <span className="bt-avail"><i />Tersedia</span>
                    <span className="bt-step"><b>{nn(index)}</b> / {String(COUNT).padStart(2, '0')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
