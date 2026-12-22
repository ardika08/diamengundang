import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import type { ShowcasePhoto } from '../../data/bukutamu-showcase'

const AUTOPLAY_MS = 4500
const PLACEHOLDER_SLOTS = 6

/**
 * Field-photo carousel: native scroll-snap track, prev/next, one dot per snap position. Autoplay advances one
 * card every 4.5s (wraps to the start) only while `live`, not hovered/focused and before the visitor touches it;
 * never under reduced motion. Without photos it renders labelled placeholder slots (the caller hides it in prod).
 */
export function PhotoCarousel({ photos, label, live }: { photos: ShowcasePhoto[]; label: string; live: boolean }) {
  const trackRef = useRef<HTMLUListElement | null>(null)
  const [pages, setPages] = useState(1)
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [touched, setTouched] = useState(false)
  const placeholder = photos.length === 0
  const rm = useReducedMotion()
  const count = placeholder ? PLACEHOLDER_SLOTS : photos.length

  const stride = useCallback(() => {
    const track = trackRef.current
    const items = track?.children
    if (!track || !items || items.length < 2) return track?.clientWidth || 1
    return (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft
  }, [])

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    const step = stride()
    setPages(max > 1 ? Math.round(max / step) + 1 : 1)
    setIndex(Math.min(Math.round(track.scrollLeft / step), Math.max(0, Math.round(max / step))))
  }, [stride])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    track.addEventListener('scroll', measure, { passive: true })
    return () => { ro.disconnect(); track.removeEventListener('scroll', measure) }
  }, [measure])

  const go = useCallback((next: number) => {
    const track = trackRef.current
    if (!track) return
    const target = (next + pages) % pages
    track.scrollTo({ left: target * stride(), behavior: rm ? 'auto' : 'smooth' })
  }, [pages, stride, rm])

  const autoplay = live && !held && !touched && pages > 1 && !rm
  useEffect(() => {
    if (!autoplay) return
    const id = window.setTimeout(() => go(index + 1), AUTOPLAY_MS)
    return () => window.clearTimeout(id)
  }, [autoplay, index, go])

  const userGo = (next: number) => { setTouched(true); go(next) }

  return (
    <div className={`pc${autoplay ? ' is-auto' : ''}`} role="region" aria-roledescription="carousel" aria-label={label}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <ul className="pc-track" ref={trackRef} onPointerDown={() => setTouched(true)} onWheel={() => setTouched(true)}>
        {Array.from({ length: count }, (_, i) => {
          const photo = photos[i]
          return (
            <li key={photo?.src ?? i} className={`pc-slide${placeholder ? ' is-placeholder' : ''}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} dari ${count}`}>
              {photo
                ? <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" draggable={false} />
                : <span className="pc-ph"><Camera strokeWidth={1.6} aria-hidden="true" /><span>Foto acara menyusul</span><em>Contoh</em></span>}
            </li>
          )
        })}
      </ul>
      {pages > 1 && <>
        <button type="button" className="pc-nav pc-prev" aria-label="Foto sebelumnya" onClick={() => userGo(index - 1)}><ChevronLeft strokeWidth={2.2} aria-hidden="true" /></button>
        <button type="button" className="pc-nav pc-next" aria-label="Foto berikutnya" onClick={() => userGo(index + 1)}><ChevronRight strokeWidth={2.2} aria-hidden="true" /></button>
        <div className="pc-dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" className={`pc-dot${i === index ? ' is-on' : ''}`} aria-label={`Ke posisi ${i + 1} dari ${pages}`} aria-current={i === index || undefined} onClick={() => userGo(i)}>
              {i === index && autoplay ? <span key={index} className="pc-dot-fill" /> : null}
            </button>
          ))}
        </div>
      </>}
    </div>
  )
}
