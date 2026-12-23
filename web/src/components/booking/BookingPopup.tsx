import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, CircleAlert, Headset, Users, X } from 'lucide-react'
import { getBookingData, resolveQuota } from '../../lib/booking'
import { useSiteContent } from '../../lib/site-content'
import { trackPromoPopupCtaClick, trackPromoPopupView } from '../../lib/analytics'
import { BookingQuota } from './BookingQuota'

const TRIGGER_RATIO = 0.3
const CHECKS = ['Booking sekarang, foto & data menyusul', 'Ketersediaan slot dikonfirmasi admin', 'Rencana undangan disiapkan bersama']

function CalendarStamp() {
  return (
    <svg className="bk-cal" viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="8" y="11" width="32" height="30" rx="5" />
      <path d="M8 20h32M16 6v10M32 6v10" />
      <path className="bk-cal-stamp" d="m17 30 5 5 10-11" strokeWidth={3} />
    </svg>
  )
}

function lockScroll() {
  const root = document.documentElement
  root.style.setProperty('--bk-scrollbar', `${Math.max(0, window.innerWidth - root.clientWidth)}px`)
  root.classList.add('bk-pop-open')
}
function unlockScroll() {
  const root = document.documentElement
  root.classList.remove('bk-pop-open')
  root.style.removeProperty('--bk-scrollbar')
}

const isTyping = (el: Element | null) => el instanceof HTMLElement && el.matches('input, textarea, select, [contenteditable="true"]')

/**
 * Booking slot popup (PRD §6.10, visual source wireframes/booking-slot/). Landing only; once per page load at
 * >=30% scroll, only when active and inside the WIB schedule. Deferred while another dialog is open, while the
 * visitor is typing in a field, or while #form-lead is on screen; it opens as soon as the condition clears.
 */
export function BookingPopup() {
  const content = useSiteContent()
  const data = useMemo(() => getBookingData(undefined, content), [content])
  const quota = useMemo(() => resolveQuota(data.config.quotas), [data])
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const seenRef = useRef(false)
  const pendingRef = useRef(false)
  const prevFocusRef = useRef<HTMLElement | null>(null)
  const navigatingRef = useRef(false)

  const show = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    lockScroll()
    dialog.showModal()
    dialog.focus()
    setOpen(true)
    trackPromoPopupView(quota.kind)
  }, [quota.kind])

  useEffect(() => {
    if (!data.popupEnabled) return
    const tryOpen = () => {
      if (seenRef.current || !pendingRef.current) return
      if (isTyping(document.activeElement)) return
      if (document.querySelector('dialog[open]') || document.documentElement.classList.contains('kmodal-open')) return
      // Measured synchronously: an IntersectionObserver callback lags behind instant jumps (e.g. /#form-lead).
      const form = document.getElementById('form-lead')
      if (form) {
        const r = form.getBoundingClientRect()
        if (r.top < window.innerHeight && r.bottom > 0) return
      }
      seenRef.current = true
      pendingRef.current = false
      show()
    }
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (total > 0 && window.scrollY / total >= TRIGGER_RATIO) pendingRef.current = true
      tryOpen()
    }
    const onFocusOut = () => window.setTimeout(tryOpen, 0)

    // Other dialogs (theme modal, Instagram dialog) closing should release a deferred popup.
    const mo = new MutationObserver(() => window.setTimeout(tryOpen, 0))
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('focusout', onFocusOut)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('focusout', onFocusOut)
      mo.disconnect()
    }
  }, [data.popupEnabled, show])

  useEffect(() => () => {
    if (dialogRef.current?.open) dialogRef.current.close()
    unlockScroll()
  }, [])

  const close = () => dialogRef.current?.close()

  const handleClose = () => {
    unlockScroll()
    setOpen(false)
    if (!navigatingRef.current) prevFocusRef.current?.focus({ preventScroll: true })
  }

  const handleBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current
    if (!dialog || event.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialogRef.current)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus() }
  }

  const handleCta = (event: MouseEvent<HTMLAnchorElement>) => {
    trackPromoPopupCtaClick(quota.kind)
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigatingRef.current = true
    close()
    navigate('/booking', { state: { fromPopup: true } })
  }

  if (!data.popupEnabled) return null

  const full = quota.kind === 'full'
  return (
    <dialog
      ref={dialogRef}
      className="bk-pop"
      aria-labelledby="bk-pop-title"
      aria-describedby="bk-pop-lead"
      tabIndex={-1}
      onClose={handleClose}
      onClick={handleBackdrop}
      onKeyDown={handleKeyDown}
    >
      <button type="button" className="bk-pop-x" aria-label="Tutup popup" onClick={close}><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
      <div className="bk-pop-badge" aria-hidden="true"><CalendarStamp /></div>
      <h2 id="bk-pop-title" className="bk-pop-title">
        {quota.kind === 'unset' ? 'Booking Dulu Aja' : full
          ? <>Slot bulan ini penuh.<br />Booking untuk {quota.next?.label ?? 'bulan depan'}</>
          : <>Slot Terbatas!<br />Booking Dulu Aja</>}
      </h2>
      <p id="bk-pop-lead" className="bk-pop-lead">Detail undangan bisa dilengkapi nanti. Mulai booking, lalu konfirmasikan slotmu bersama admin.</p>
      <ul className="bk-pills" role="list">
        <li><Check size={13} strokeWidth={3} aria-hidden="true" />Proses mudah</li>
        <li><Headset size={13} strokeWidth={2.4} aria-hidden="true" />Dibantu admin</li>
        <li><Users size={13} strokeWidth={2.4} aria-hidden="true" />Tamu tidak dibatasi</li>
      </ul>
      <ul className="bk-checks" role="list">
        {CHECKS.map(text => <li key={text}><span className="bk-check-ico" aria-hidden="true"><Check size={12} strokeWidth={3.4} /></span>{text}</li>)}
      </ul>
      {quota.kind !== 'unset' && <BookingQuota view={quota} placeholder={data.config.isPlaceholder} animate={open} compact />}
      {quota.kind !== 'unset' && (
        <p className="bk-note"><CircleAlert size={15} aria-hidden="true" /><span>Jumlah undangan dibatasi setiap bulan agar kualitas tetap terjaga.</span></p>
      )}
      <Link className="bk-pop-cta" to="/booking" onClick={handleCta}>Booking Sekarang</Link>
      <button type="button" className="bk-pop-later" onClick={close}>Nanti saja</button>
    </dialog>
  )
}
