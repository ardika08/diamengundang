import { useCallback, useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from 'react'
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react'
import { formatRupiah, getThemePricing, type Theme } from '../data/themes'
import { sanitizeHttpUrl } from '../lib/url'
import { trackCheckoutClick, trackDemoClick } from '../lib/analytics'
import { ThemeCover } from './ThemeCover'
import { CheckoutOverlay } from './CheckoutOverlay'

const HOLD_MS = 550
const RM_MS = 600
const SAFETY_MS = 3200
const NAV_AT_MS = 2600
const CLOSE_MS = 190
const SHEET_CLOSE_MS = 200
const CHECKOUT_NOTE = 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk; demo di tab baru.'
const CHECKOUT_NOTE_NO_DEMO = 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk.'

const isRM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function lockScroll() {
  const root = document.documentElement
  if (root.classList.contains('kmodal-open')) return
  root.style.setProperty('--kmodal-scrollbar', `${Math.max(0, window.innerWidth - root.clientWidth)}px`)
  root.classList.add('kmodal-open')
}
function unlockScroll() {
  const root = document.documentElement
  root.classList.remove('kmodal-open')
  root.style.removeProperty('--kmodal-scrollbar')
}

type Props = { theme: Theme | null; opener: HTMLElement | null; onClosed: () => void }
type Run = { token: number; rm: boolean; checkoutUrl: string }

export function ThemeModal({ theme, opener, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [sheet, setSheet] = useState(false)
  const [closing, setClosing] = useState(false)
  const [run, setRun] = useState<Run | null>(null)
  const [done, setDone] = useState(false)

  const sheetRef = useRef(false)
  const closingRef = useRef(false)
  const openerRef = useRef<HTMLElement | null>(null)
  const playingRef = useRef(false)
  const navigatingRef = useRef(false)
  const tokenRef = useRef(0)
  const navTimerRef = useRef(0)
  const safetyTimerRef = useRef(0)
  const closeTimerRef = useRef(0)

  const clearPlayTimers = useCallback(() => {
    window.clearTimeout(navTimerRef.current)
    window.clearTimeout(safetyTimerRef.current)
    navTimerRef.current = 0
    safetyTimerRef.current = 0
  }, [])

  // Esc / X / backdrop during the sequence: cancel the animation AND the pending navigation, keep the modal.
  const cancelPlayback = useCallback(() => {
    clearPlayTimers()
    tokenRef.current++
    playingRef.current = false
    navigatingRef.current = false
    setRun(null)
    setDone(false)
  }, [clearPlayTimers])

  useEffect(() => {
    if (!theme) return
    const dialog = dialogRef.current
    if (!dialog) return
    cancelPlayback()
    const nextSheet = window.innerWidth < 768
    sheetRef.current = nextSheet
    setSheet(nextSheet)
    closingRef.current = false
    setClosing(false)
    openerRef.current = opener
    lockScroll()
    if (!dialog.open) dialog.showModal()
    const info = dialog.querySelector<HTMLElement>('.km-info')
    if (info) info.scrollTop = 0
    dialog.querySelector<HTMLButtonElement>('.km-close')?.focus()
  }, [theme, opener, cancelPlayback])

  // Sequence end = kp-thanks-in `finished` (resolve only); rejection/loss falls through to the 3.2s safety timer.
  // The cleanup clears every timer on cancel, close and unmount, so navigation can never fire afterwards.
  useEffect(() => {
    if (!run) return
    const { token, rm, checkoutUrl } = run
    const go = () => {
      if (token !== tokenRef.current || !playingRef.current || navigatingRef.current) return
      navigatingRef.current = true
      clearPlayTimers()
      window.location.assign(checkoutUrl)
    }
    if (rm) {
      navTimerRef.current = window.setTimeout(go, RM_MS)
      return () => { window.clearTimeout(navTimerRef.current); navTimerRef.current = 0 }
    }
    const t0 = performance.now()
    const thanks = document.querySelector('.kmodal .kp-thanks')?.getAnimations()
      .find(animation => (animation as CSSAnimation).animationName === 'kp-thanks-in')
    const markDone = () => { if (token === tokenRef.current) setDone(true) }
    if (thanks) {
      thanks.finished.then(() => {
        if (token !== tokenRef.current || !playingRef.current || navigatingRef.current) return
        markDone()
        window.clearTimeout(safetyTimerRef.current)
        safetyTimerRef.current = 0
        if (!navTimerRef.current) navTimerRef.current = window.setTimeout(go, Math.max(HOLD_MS, NAV_AT_MS - (performance.now() - t0)))
      }, () => {})
    }
    safetyTimerRef.current = window.setTimeout(() => {
      if (token !== tokenRef.current || !playingRef.current || navigatingRef.current) return
      markDone()
      go()
    }, SAFETY_MS)
    return () => {
      if (navTimerRef.current) { window.clearTimeout(navTimerRef.current); navTimerRef.current = 0 }
      if (safetyTimerRef.current) { window.clearTimeout(safetyTimerRef.current); safetyTimerRef.current = 0 }
    }
  }, [run, clearPlayTimers])

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog?.open || closingRef.current) return
    cancelPlayback()
    if (isRM()) { dialog.close(); return }
    closingRef.current = true
    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      const current = dialogRef.current
      if (current?.open) current.close()
    }, sheetRef.current ? SHEET_CLOSE_MS : CLOSE_MS)
  }, [cancelPlayback])

  const startCheckout = (checkoutUrl: string) => {
    if (!dialogRef.current?.querySelector('.km-play') || playingRef.current) return
    const rm = isRM()
    playingRef.current = true
    navigatingRef.current = false
    const token = ++tokenRef.current
    clearPlayTimers()
    setDone(rm)
    setRun({ token, rm, checkoutUrl })
  }

  const handleClose = () => {
    cancelPlayback()
    window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = 0
    closingRef.current = false
    setClosing(false)
    unlockScroll()
    const lastOpener = openerRef.current
    openerRef.current = null
    if (lastOpener?.isConnected) lastOpener.focus({ preventScroll: true })
    onClosed()
  }

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    if (playingRef.current) { cancelPlayback(); return }
    requestClose()
  }

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement
    if (target === event.currentTarget) {
      if (playingRef.current) { cancelPlayback(); return }
      requestClose()
      return
    }
    if (target.closest('[data-close]')) {
      if (playingRef.current) { cancelPlayback(); return }
      requestClose()
      return
    }
    if (!theme) return
    const pricing = getThemePricing(theme)
    const eventTheme = { id: theme.id, name: theme.name, category: theme.category, price: pricing.price }
    if (target.closest('[data-demo]')) {
      trackDemoClick(eventTheme)
      return
    }
    const checkoutLink = target.closest<HTMLAnchorElement>('[data-checkout]')
    if (!checkoutLink) return
    // Ctrl/Cmd/Shift/Alt/middle-click: untouched browser behaviour, no animation and no checkout_click.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (playingRef.current) return
    const checkoutUrl = sanitizeHttpUrl(theme.checkoutUrl)
    if (!checkoutUrl) return
    trackCheckoutClick(eventTheme)
    startCheckout(checkoutUrl)
  }

  // Back/forward cache: returning via Back resets the overlay so the modal and catalog stay usable.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) cancelPlayback() }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [cancelPlayback])

  useEffect(() => () => {
    window.clearTimeout(closeTimerRef.current)
    window.clearTimeout(navTimerRef.current)
    window.clearTimeout(safetyTimerRef.current)
    unlockScroll()
  }, [])

  const pricing = theme ? getThemePricing(theme) : null
  const demoUrl = theme ? sanitizeHttpUrl(theme.demoUrl) : null
  const checkoutUrl = theme ? sanitizeHttpUrl(theme.checkoutUrl) : null

  return <dialog ref={dialogRef} className={`kmodal${sheet ? ' is-sheet' : ''}${closing ? ' is-closing' : ''}`}
    aria-labelledby={theme ? 'km-title' : undefined} onCancel={handleCancel} onClose={handleClose} onClick={handleClick}>
    {theme && pricing && <>
      <span className="km-grab" aria-hidden="true" />
      <button type="button" className="km-close" data-close aria-label="Tutup detail tema">
        <X size={20} strokeWidth={2} aria-hidden="true" />
      </button>
      <div className="km-cover"><div className="km-art"><ThemeCover theme={theme} /></div></div>
      <div className="km-info">
        <div className="km-head">
          <div className="km-thumb"><div className="km-art"><ThemeCover theme={theme} /></div></div>
          <div className="km-headtext">
            <p className="km-eyebrow"><span>Kategori · {theme.category}</span>{theme.bestSeller && <span className="km-badge">Best Seller</span>}</p>
            <h3 className="km-name" id="km-title">{theme.name}</h3>
          </div>
        </div>
        <p className="km-desc">{theme.description}</p>
        <div className="km-feats">
          <h4>Fitur yang didapat</h4>
          <ul>{theme.features.map((feature, i) => <li key={i}><Check size={18} strokeWidth={2.4} aria-hidden="true" /><span>{feature}</span></li>)}</ul>
        </div>
        <div className="km-buy">
          <div className="km-price">
            <div className="km-price-row">
              <span className="km-now">{formatRupiah(pricing.price)}</span>
              {pricing.compareAtPrice !== undefined && <span className="km-off">-{pricing.discountPercent}%</span>}
            </div>
            {pricing.compareAtPrice !== undefined && <div className="km-price-sub">
              <span className="km-was">{formatRupiah(pricing.compareAtPrice)}</span>
              <span className="km-save">Hemat {formatRupiah(pricing.savings)}</span>
            </div>}
          </div>
          {(demoUrl || checkoutUrl) && <div className="km-actions">
            {demoUrl && <a className="km-demo" href={demoUrl} target="_blank" rel="noopener noreferrer" data-demo={theme.id}>
              Lihat Demo <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </a>}
            {checkoutUrl && <a className="km-checkout" href={checkoutUrl} data-checkout={theme.id}>
              Checkout Sekarang <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </a>}
          </div>}
          {checkoutUrl && <p className="km-note">{demoUrl ? CHECKOUT_NOTE : CHECKOUT_NOTE_NO_DEMO}</p>}
        </div>
      </div>
      <CheckoutOverlay visible={run !== null} rm={run?.rm ?? false} done={done} />
    </>}
  </dialog>
}
