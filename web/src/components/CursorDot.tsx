import { useEffect, useRef } from 'react'

const INTERACTIVE = 'a[href], button, [role="button"], [role="switch"], [role="tab"], label, select, summary, input[type="checkbox"], input[type="radio"], input[type="range"]'
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]'
/** Ring catch-up per frame (0..1); lower = longer trail. */
const EASE = 0.2

/**
 * Dot + trailing ring cursor (owner request 23 Dec 2026). Mouse/trackpad only (hover + fine pointer); touch keeps
 * nothing. White with `mix-blend-mode: difference`, so it inverts whatever is underneath and never disappears into
 * a background. Native cursor comes back over text fields (caret) and inside modal dialogs (top layer sits above
 * this overlay). Reduced motion: the ring sticks to the dot (no trail). Decorative: aria-hidden, pointer-events none.
 */
export function CursorDot() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, shown = false

    const place = () => {
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
    }
    const tick = () => {
      rx += (x - rx) * EASE
      ry += (y - ry) * EASE
      if (Math.abs(x - rx) < 0.1 && Math.abs(y - ry) < 0.1) { rx = x; ry = y; raf = 0 } else raf = requestAnimationFrame(tick)
      place()
    }
    const setShown = (v: boolean) => { if (v !== shown) { shown = v; root.classList.toggle('cursor-dot-on', v) } }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') { setShown(false); return }
      const el = e.target instanceof Element ? e.target : null
      // Modal dialogs live in the top layer, above this overlay: use the native cursor there.
      if (el?.closest('dialog')) { setShown(false); return }
      x = e.clientX
      y = e.clientY
      if (!shown || reduce.matches) { rx = x; ry = y }
      setShown(true)
      root.classList.toggle('cursor-dot-text', !!el?.closest(TEXT))
      root.classList.toggle('cursor-dot-link', !el?.closest(TEXT) && !!el?.closest(INTERACTIVE))
      if (reduce.matches) place()
      else if (!raf) raf = requestAnimationFrame(tick)
    }
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget || (e.relatedTarget as Element).tagName === 'IFRAME') setShown(false) }
    const onDown = () => root.classList.add('cursor-dot-down')
    const onUp = () => root.classList.remove('cursor-dot-down')

    root.classList.add('has-cursor-dot')
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('blur', onUp)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onUp)
      root.classList.remove('has-cursor-dot', 'cursor-dot-on', 'cursor-dot-text', 'cursor-dot-link', 'cursor-dot-down')
    }
  }, [])

  return (
    <div className="cursor-dot-layer" aria-hidden="true">
      <div className="cursor-ring" ref={ringRef}><span /></div>
      <div className="cursor-dot" ref={dotRef}><span /></div>
    </div>
  )
}
