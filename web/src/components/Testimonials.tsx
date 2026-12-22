import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from 'lucide-react'
import { getTestimonials, MAX_TESTIMONIALS, type Testimonial } from '../data/testimonials'
import { loadInstagramEmbed, normalizeInstagramUrl } from '../lib/instagram'
import { BRAND_INSTAGRAM_URL } from '../config/instagram'

const EMBED_TIMEOUT_MS = 8000
const pad2 = (n: number) => String(n).padStart(2, '0')

// lucide-react no longer ships brand icons, so the Instagram glyph is inlined from the wireframe.
function InstagramGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
}

// Native modal locks page scroll; padding-right compensates the removed scrollbar so nothing shifts.
function lockScroll() {
  const root = document.documentElement
  if (root.classList.contains('tst-modal-open')) return
  root.style.setProperty('--tst-scrollbar', `${Math.max(0, window.innerWidth - root.clientWidth)}px`)
  root.classList.add('tst-modal-open')
}
function unlockScroll() {
  const root = document.documentElement
  root.classList.remove('tst-modal-open')
  root.style.removeProperty('--tst-scrollbar')
}

type View = { index: number; atStart: boolean; atEnd: boolean; progress: number }
type Phase = 'loading' | 'embed' | 'fallback'

export function Testimonials() {
  const [items, setItems] = useState<Testimonial[] | null>(null)
  const [fits, setFits] = useState(false)
  const [view, setView] = useState<View>({ index: 0, atStart: true, atEnd: false, progress: 0.04 })
  const [active, setActive] = useState<{ item: Testimonial; url: string } | null>(null)
  const [phase, setPhase] = useState<Phase>('loading')

  const layoutRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const embedHostRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    let alive = true
    getTestimonials()
      .then(list => { if (alive) setItems(list.slice(0, MAX_TESTIMONIALS)) })
      .catch(() => { if (alive) setItems([]) })
    return () => { alive = false }
  }, [])

  // Indicator = leftmost visible card; progress = share of content in view. Values are written to state only when changed.
  const readView = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const cards = track.children
    const total = cards.length
    if (!total) return
    const max = Math.max(0, track.scrollWidth - track.clientWidth)
    const sl = track.scrollLeft
    const stride = total > 1 ? (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft : (cards[0] as HTMLElement).offsetWidth
    const index = Math.min(total - 1, Math.max(0, Math.round(sl / Math.max(1, stride))))
    const progress = max > 0 ? Math.max(0.04, Math.min(1, (sl + track.clientWidth) / track.scrollWidth)) : 1
    setView(v => (v.index === index && v.atStart === (sl <= 1) && v.atEnd === (sl >= max - 1) && Math.abs(v.progress - progress) < 0.0005 ? v : { index, atStart: sl <= 1, atEnd: sl >= max - 1, progress }))
  }, [])

  // Fits = every card fits once the bleed padding collapses (wireframe .fits): hides controls and stops scrolling.
  // Desktop (≥1280) has no right peek padding, so its collapsed right padding is 0; tablet/mobile collapse it to the left padding.
  useLayoutEffect(() => {
    const layout = layoutRef.current
    const track = trackRef.current
    if (!layout || !track) return
    const measure = () => {
      const cards = [...track.children] as HTMLElement[]
      if (!cards.length) { setFits(false); readView(); return }
      const cs = getComputedStyle(track)
      const gap = parseFloat(cs.columnGap) || 0
      const pl = parseFloat(cs.paddingLeft) || 0
      const pr = window.matchMedia('(max-width: 1279.98px)').matches ? pl : 0
      const need = pl + pr + cards.reduce((sum, card) => sum + card.getBoundingClientRect().width, 0) + gap * (cards.length - 1)
      const next = need <= track.clientWidth + 1
      setFits(prev => (prev === next ? prev : next))
      readView()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    ro.observe(layout)
    window.addEventListener('resize', measure)
    let alive = true
    document.fonts?.ready.then(() => { if (alive) measure() })
    return () => { alive = false; ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [items, readView])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let raf = 0
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(readView) }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => { track.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [items, readView])

  // Moves exactly one card (stride = card + gap), clamped to the scroll ends.
  const go = useCallback((dir: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const cards = [...track.children] as HTMLElement[]
    if (cards.length < 2) return
    const stride = cards[1].offsetLeft - cards[0].offsetLeft
    const max = Math.max(0, track.scrollWidth - track.clientWidth)
    const sl = track.scrollLeft
    const target = dir > 0 ? Math.min(max, Math.ceil((sl + 2) / stride) * stride) : Math.max(0, Math.floor((sl - 2) / stride) * stride)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' })
  }, [])

  const onTrackKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
  }

  const openVideo = (item: Testimonial, url: string, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger
    setPhase('loading')
    setActive({ item, url })
  }
  const closeDialog = () => { dialogRef.current?.close() }
  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => { if (event.target === event.currentTarget) event.currentTarget.close() }

  const handleDialogClose = () => {
    unlockScroll()
    embedHostRef.current?.replaceChildren()
    setActive(null)
    setPhase('loading')
    const trigger = triggerRef.current
    triggerRef.current = null
    trigger?.focus()
  }

  // Modal lifecycle: embed.js loads lazily on the first open; the blockquote lives outside React's
  // reconciliation because embed.js replaces it with an iframe. Timeout or script error -> PRD §16 fallback.
  useEffect(() => {
    const dialog = dialogRef.current
    const host = embedHostRef.current
    if (!active || !dialog || !host) return
    if (!dialog.open) dialog.showModal()
    lockScroll()
    host.replaceChildren()

    const blockquote = document.createElement('blockquote')
    blockquote.className = 'instagram-media'
    blockquote.setAttribute('data-instgrm-permalink', active.url)
    blockquote.setAttribute('data-instgrm-captioned', '')
    blockquote.setAttribute('data-instgrm-version', '14')
    blockquote.style.cssText = 'background:#FFF;border:0;border-radius:3px;box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15);margin:1px auto;max-width:540px;min-width:326px;padding:0;width:calc(100% - 2px);'
    const source = document.createElement('a')
    source.href = active.url
    source.target = '_blank'
    source.rel = 'noopener noreferrer'
    source.textContent = 'Lihat postingan ini di Instagram'
    blockquote.appendChild(source)
    host.appendChild(blockquote)

    let cancelled = false
    let finished = false
    let raf = 0
    const started = performance.now()
    const fail = () => {
      if (cancelled || finished) return
      finished = true
      host.replaceChildren()
      setPhase('fallback')
    }
    const timer = window.setTimeout(fail, EMBED_TIMEOUT_MS)
    const watch = () => {
      if (cancelled || finished) return
      if (dialog.querySelector('iframe')) {
        finished = true
        window.clearTimeout(timer)
        setPhase('embed')
        return
      }
      if (performance.now() - started >= EMBED_TIMEOUT_MS) { fail(); return }
      raf = requestAnimationFrame(watch)
    }
    loadInstagramEmbed().then(() => {
      if (cancelled || finished) return
      const api = window.instgrm?.Embeds
      if (!api?.process) { fail(); return }
      try { api.process() } catch { fail(); return }
      watch()
    }).catch(fail)

    return () => { cancelled = true; cancelAnimationFrame(raf); window.clearTimeout(timer) }
  }, [active])

  useEffect(() => () => unlockScroll(), [])

  // Zero active testimonials -> the section is not rendered at all (wireframe anatomy).
  if (items && items.length === 0) return null

  const list = items ?? []
  const total = list.length

  return <section id="testimoni" className="band band-muted tst" tabIndex={-1} aria-labelledby="testimoni-title">
    <div ref={layoutRef} className={`tst-layout${fits ? ' fits' : ''}`}>
      <div className="tst-head">
        <p className="tst-eyebrow">Testimoni</p>
        <h2 id="testimoni-title">Dipercaya pasangan &amp; artis untuk hari istimewa mereka.</h2>
        <p className="tst-lead">Tonton cerita mereka langsung dari Instagram — geser untuk melihat yang lain.</p>
      </div>

      <div className="tst-carousel" role="region" aria-roledescription="carousel" aria-label="Testimoni video Instagram">
        <div id="tst-track" ref={trackRef} className="tst-track" tabIndex={0} role="group"
          aria-label="Daftar testimoni, geser horizontal atau gunakan panah kiri dan kanan" onKeyDown={onTrackKeyDown}>
          {list.map((item, i) => {
            const url = normalizeInstagramUrl(item.instagramUrl)
            const label = item.name ?? item.handle ?? 'Testimoni'
            return <article key={item.id} className={`tst-card tone-${i % 3} ${url ? 'is-playable' : 'is-static'}`}
              tabIndex={0} role="group" aria-roledescription="slide" aria-label={`${i + 1} dari ${total}: ${label}`}>
              <div className="card-in">
                <div className="poster">
                  <span className="poster-art" aria-hidden="true"><i /><i /><i /></span>
                  <span className="poster-mark" aria-hidden="true">”</span>
                  {item.poster && <img className="tst-poster-img" src={item.poster} alt="" loading="lazy" width={296} height={526} />}
                  <div className="poster-scrim-top" aria-hidden="true" />
                  <div className="poster-top">
                    {item.handle && <span className="chip-handle"><InstagramGlyph />{item.handle}</span>}
                    <span className="chip-reel">Reel</span>
                  </div>
                  {url && <button type="button" className="tst-play" aria-label={`Putar video testimoni ${label}`} aria-haspopup="dialog"
                    onClick={event => openVideo(item, url, event.currentTarget)}>
                    <Play size={22} fill="currentColor" stroke="none" aria-hidden="true" />
                  </button>}
                  <div className="poster-scrim" aria-hidden="true" />
                  {(item.name || item.quote) && <div className="poster-bottom">
                    {item.name && <p className="tst-name">{item.name}</p>}
                    {item.quote && <p className="tst-quote">“{item.quote}”</p>}
                  </div>}
                </div>
              </div>
            </article>
          })}
        </div>
      </div>

      <div className="tst-foot">
        <div className="tst-controls">
          <button type="button" className="tst-ctl" aria-label="Testimoni sebelumnya" aria-controls="tst-track" disabled={view.atStart} onClick={() => go(-1)}>
            <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" className="tst-ctl" aria-label="Testimoni berikutnya" aria-controls="tst-track" disabled={view.atEnd} onClick={() => go(1)}>
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <span className="tst-pos" aria-hidden="true"><b>{pad2(total ? view.index + 1 : 0)}</b> / <span>{pad2(total)}</span></span>
          <span className="tst-prog" aria-hidden="true"><i style={{ transform: `scaleX(${view.progress.toFixed(4)})` }} /></span>
        </div>
        <a className="tst-ig" href={BRAND_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Lihat di Instagram <ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
      </div>
    </div>

    <dialog ref={dialogRef} className="tst-dialog" aria-labelledby="tst-dialog-title" onClose={handleDialogClose} onClick={onDialogClick}>
      {active && <div className="tst-dialog-inner">
        <div className="tst-dialog-head">
          <div>
            <p className="tst-dialog-eyebrow">{active.item.handle ?? 'Instagram'}</p>
            <h2 id="tst-dialog-title" className="tst-dialog-title">{active.item.name ? `Testimoni ${active.item.name}` : 'Testimoni Instagram'}</h2>
          </div>
          <button type="button" className="tst-dialog-close" aria-label="Tutup video" onClick={closeDialog}>
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <div className="tst-dialog-body">
          <div ref={embedHostRef} className="tst-embed-host" hidden={phase === 'fallback'} />
          {phase === 'loading' && <div className="tst-skeleton" aria-hidden="true">
            <div className="tst-skel-head"><span className="tst-skel-avatar" /><span className="tst-skel-line tst-skel-short" /></div>
            <div className="tst-skel-media" />
            <span className="tst-skel-line" />
            <span className="tst-skel-line tst-skel-short" />
          </div>}
          {phase === 'fallback' && <div className="tst-fb-panel">
            <span className="tst-fb-ico" aria-hidden="true"><AlertCircle size={24} strokeWidth={2} /></span>
            <p className="tst-fb-title">Video tidak dapat dimuat.</p>
            <p className="tst-fb-sub">Postingan mungkin dihapus, dibatasi, atau embed Instagram gagal dimuat.</p>
            <a className="tst-fb-link" href={active.url} target="_blank" rel="noopener noreferrer">Buka di Instagram <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" /></a>
          </div>}
        </div>
        {phase === 'loading' && <p className="sr-only" role="status">Memuat video Instagram…</p>}
      </div>}
    </dialog>
  </section>
}
