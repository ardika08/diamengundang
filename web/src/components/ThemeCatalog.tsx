import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowRight, Inbox, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getThemes, THEME_CATEGORIES, type Theme, type ThemeCategory } from '../data/themes'
import { ThemeCard } from './ThemeCard'
import { ThemeModal } from './ThemeModal'

type Variant = 'landing' | 'page'
// Grid breakpoints: ≥1280 desktop (4 cols / 8 initial / +4), 768–1279 tablet (3 / 6 / +3), <768 mobile (2 / 6 / +4).
type CatalogMode = 'desktop' | 'tablet' | 'mobile'
const CFG: Record<CatalogMode, { initial: number; step: number }> = {
  desktop: { initial: 8, step: 4 },
  tablet: { initial: 6, step: 3 },
  mobile: { initial: 6, step: 4 },
}
const getMode = (): CatalogMode => (window.innerWidth >= 1280 ? 'desktop' : window.innerWidth >= 768 ? 'tablet' : 'mobile')
const isRM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const FADE_OUT_MS = 120
const LOAD_MORE_MS = 450
const LOAD_MORE_RM_MS = 250
const keyOf = (category: ThemeCategory) => category.toLowerCase()

export function ThemeCatalog({ variant }: { variant: Variant }) {
  const [themes, setThemes] = useState<Theme[] | null>(null)
  const [mode, setMode] = useState<CatalogMode>(getMode)
  const [cat, setCat] = useState<ThemeCategory>('Aesthetic')
  const [limit, setLimit] = useState(() => CFG[getMode()].initial)
  const [loadingMore, setLoadingMore] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [enterFrom, setEnterFrom] = useState<number | null>(null)
  const [active, setActive] = useState<{ theme: Theme; opener: HTMLElement } | null>(null)

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gridRef = useRef<HTMLDivElement | null>(null)
  const moreRef = useRef<HTMLButtonElement | null>(null)
  const tabRefs = useRef<Partial<Record<string, HTMLButtonElement | null>>>({})
  const modeRef = useRef(mode)
  const timerRef = useRef(0)
  const heightTimerRef = useRef(0)
  const rafRef = useRef(0)
  const pendingOldH = useRef(0)
  const pendingFocus = useRef<number | null>(null)

  useEffect(() => {
    let alive = true
    getThemes()
      .then(list => {
        if (!alive) return
        setThemes(list)
        // Start on the first category that has themes (CMS data may leave Aesthetic empty).
        if (!list.some(theme => theme.category === 'Aesthetic')) {
          const first = THEME_CATEGORIES.find(category => list.some(theme => theme.category === category))
          if (first) setCat(first)
        }
      })
      .catch(() => { if (alive) setThemes([]) })
    return () => { alive = false }
  }, [])

  // Keep the batch config in sync with the CSS grid breakpoints; a breakpoint change resets to the first batch.
  useEffect(() => {
    const sync = () => {
      const next = getMode()
      if (next === modeRef.current) return
      modeRef.current = next
      window.clearTimeout(timerRef.current)
      pendingOldH.current = 0
      pendingFocus.current = null
      setLeaving(false)
      setLoadingMore(false)
      setMode(next)
      setLimit(CFG[next].initial)
      setEnterFrom(null)
    }
    const desktop = window.matchMedia('(min-width: 1280px)')
    const tablet = window.matchMedia('(min-width: 768px)')
    desktop.addEventListener('change', sync)
    tablet.addEventListener('change', sync)
    window.addEventListener('resize', sync)
    return () => {
      desktop.removeEventListener('change', sync)
      tablet.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.clearTimeout(heightTimerRef.current)
    cancelAnimationFrame(rafRef.current)
  }, [])

  // Tab switch height easing: reserve the old grid height, then transition to the natural height.
  useLayoutEffect(() => {
    const grid = gridRef.current
    const oldH = pendingOldH.current
    pendingOldH.current = 0
    if (!grid || !oldH || isRM()) return
    grid.style.minHeight = ''
    const natural = grid.offsetHeight
    grid.style.minHeight = `${oldH}px`
    rafRef.current = requestAnimationFrame(() => {
      if (gridRef.current !== grid) return
      grid.style.minHeight = `${natural}px`
      window.clearTimeout(heightTimerRef.current)
      heightTimerRef.current = window.setTimeout(() => { if (gridRef.current === grid) grid.style.minHeight = '' }, 300)
    })
    return () => { cancelAnimationFrame(rafRef.current); window.clearTimeout(heightTimerRef.current) }
  }, [cat, limit])

  // Focus after "Muat lebih banyak": first new card when everything is shown, otherwise the button again.
  useEffect(() => {
    const from = pendingFocus.current
    if (from === null) return
    pendingFocus.current = null
    const grid = gridRef.current
    if (!grid) return
    const totalNow = grid.querySelectorAll('.kcard').length
    const listLength = grid.dataset.total ? Number(grid.dataset.total) : totalNow
    if (totalNow >= listLength) {
      const target = grid.querySelectorAll<HTMLElement>('.kcard')[from]
      if (!target) return
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'nearest', behavior: isRM() ? 'auto' : 'smooth' })
    } else {
      moreRef.current?.focus({ preventScroll: true })
    }
  }, [limit, cat])

  const counts: Record<ThemeCategory, number> = { Aesthetic: 0, Platinum: 0, Exclusive: 0 }
  if (themes) for (const theme of themes) counts[theme.category]++
  const list = themes ? themes.filter(theme => theme.category === cat) : []
  const total = list.length
  const shown = list.slice(0, Math.min(limit, total))
  const catIndex = THEME_CATEGORIES.indexOf(cat)
  const tabId = (category: ThemeCategory) => `kt-${uid}-${keyOf(category)}`
  const panelId = `kp-${uid}`

  const setCategory = (next: ThemeCategory, focusTab = false) => {
    if (next === cat) {
      if (focusTab) tabRefs.current[keyOf(next)]?.focus()
      return
    }
    window.clearTimeout(timerRef.current)
    const commit = () => {
      const grid = gridRef.current
      pendingOldH.current = grid && themes && !isRM() ? grid.offsetHeight : 0
      setCat(next)
      setLimit(CFG[modeRef.current].initial)
      setLoadingMore(false)
      setEnterFrom(themes && !isRM() ? 0 : null)
      if (focusTab) tabRefs.current[keyOf(next)]?.focus()
    }
    if (isRM() || !themes) { commit(); return }
    setLeaving(true)
    timerRef.current = window.setTimeout(() => { setLeaving(false); commit() }, FADE_OUT_MS)
  }

  const loadMore = () => {
    if (loadingMore || !themes) return
    const before = Math.min(limit, total)
    if (before >= total) return
    window.clearTimeout(timerRef.current)
    setLoadingMore(true)
    setEnterFrom(null)
    timerRef.current = window.setTimeout(() => {
      setLoadingMore(false)
      pendingFocus.current = before
      setLimit(limit + CFG[modeRef.current].step)
      setEnterFrom(isRM() ? null : before)
    }, isRM() ? LOAD_MORE_RM_MS : LOAD_MORE_MS)
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = THEME_CATEGORIES.map(category => tabRefs.current[keyOf(category)]).filter((el): el is HTMLButtonElement => Boolean(el))
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    let next = -1
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    if (next < 0) return
    event.preventDefault()
    setCategory(THEME_CATEGORIES[next], true)
  }

  // No themes at all (e.g. a fresh CMS): the landing drops the section; /tema keeps an honest "being prepared" state.
  const allEmpty = themes !== null && themes.length === 0
  if (allEmpty && variant === 'landing') return null
  const otherCategory = THEME_CATEGORIES.find(category => category !== cat && counts[category] > 0)

  return <>
    <section className={`katalog-root ksec${variant === 'page' ? ' ksec-page' : ''}`} id={variant === 'landing' ? 'katalog' : undefined} aria-label="Katalog tema undangan digital">
      <div className="container">
        <div className="khead">
          <div className="khead-copy">
            <p className="k-eyebrow">Katalog Tema</p>
            <h2>Pilih tema undanganmu.</h2>
            <p className="k-lead">Temukan desain yang paling cocok dengan gaya acaramu. Klik kartu untuk melihat detail dan fiturnya.</p>
          </div>
          {variant === 'landing' && <Link className="k-all" to="/tema">Lihat semua tema <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" /></Link>}
        </div>

        {!allEmpty && <div className="ktabs-row">
          <div className="ktabs-scroll">
            <div className="ktabs" role="tablist" aria-label="Kategori tema" onKeyDown={onTabKeyDown}>
              <span className="ktab-ind" aria-hidden="true" style={{ '--i': catIndex } as CSSProperties} />
              {THEME_CATEGORIES.map(category => {
                const selected = category === cat
                return <button key={category} type="button" role="tab" id={tabId(category)} className="ktab" aria-controls={panelId}
                  aria-selected={selected} tabIndex={selected ? 0 : -1}
                  ref={el => { if (el) tabRefs.current[keyOf(category)] = el; else delete tabRefs.current[keyOf(category)] }}
                  onClick={() => setCategory(category)}>
                  {category} <span className="ktab-count">{counts[category]}</span>
                </button>
              })}
            </div>
          </div>
        </div>}

        <div className="kpanel" id={panelId} {...(allEmpty ? {} : { role: 'tabpanel', 'aria-labelledby': tabId(cat), tabIndex: -1 })}>
          <p className="sr-only" role="status">{themes === null ? 'Memuat tema…' : ''}</p>
          <div ref={gridRef} className={`kgrid${leaving ? ' is-leaving' : ''}`} data-category={cat} data-total={total}
            aria-hidden={themes === null ? 'true' : undefined} aria-busy={themes === null ? 'true' : undefined}>
            {themes === null
              ? Array.from({ length: CFG[mode].initial }, (_, i) => <div key={i} className="kskel" aria-hidden="true">
                <span className="kskel-cover" /><span className="kskel-line kskel-name" /><span className="kskel-line kskel-price" /><span className="kskel-line kskel-old" />
              </div>)
              : allEmpty
                ? <div className="kempty">
                  <span className="kempty-ico"><Inbox size={24} strokeWidth={1.9} aria-hidden="true" /></span>
                  <p className="kempty-title">Katalog tema sedang disiapkan.</p>
                  <p className="kempty-sub">Sementara itu, ceritakan acaramu lewat konsultasi, ya.</p>
                  <Link className="kempty-btn" to="/#form-lead">Konsultasi Sekarang</Link>
                </div>
              : total === 0
                ? <div className="kempty">
                  <span className="kempty-ico"><Inbox size={24} strokeWidth={1.9} aria-hidden="true" /></span>
                  <p className="kempty-title">Belum ada tema di kategori ini.</p>
                  <p className="kempty-sub">Tema baru sedang disiapkan. Sementara itu, lihat kategori lain, ya.</p>
                  {otherCategory && <button type="button" className="kempty-btn" onClick={() => setCategory(otherCategory, true)}>Lihat kategori {otherCategory}</button>}
                </div>
                : shown.map((theme, i) => <ThemeCard key={theme.id} theme={theme} index={i} enterFrom={enterFrom} onOpen={(next, opener) => setActive({ theme: next, opener })} />)}
          </div>
          {themes !== null && <div className="kfoot" hidden={total === 0}>
            <button ref={moreRef} type="button" className="kmore" hidden={total - shown.length <= 0} disabled={loadingMore} aria-busy={loadingMore} onClick={loadMore}>
              {loadingMore ? <><LoaderCircle size={18} strokeWidth={2} className="k-spin" aria-hidden="true" />Memuat…</> : 'Muat lebih banyak'}
            </button>
            <p className="kstatus" role="status" aria-live="polite">Menampilkan <b>{shown.length}</b> dari <b>{total}</b> tema</p>
          </div>}
        </div>
      </div>
    </section>
    <ThemeModal theme={active?.theme ?? null} opener={active?.opener ?? null} onClosed={() => setActive(null)} />
  </>
}
