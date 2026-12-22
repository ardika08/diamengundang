import { useEffect, useRef, useState } from 'react'
import { Check, ScanLine } from 'lucide-react'
import { QrArt } from './QrArt'

/** Invented sample guests; one per loop. */
const GUESTS = [
  { name: 'Rani Wijaya', initials: 'RW', table: 'Meja 3' },
  { name: 'Bagas Pratama', initials: 'BP', table: 'Meja 1' },
  { name: 'Sinta Dewi', initials: 'SD', table: 'Meja 5' },
  { name: 'Fajar Nugroho', initials: 'FN', table: 'Meja 2' },
]
const START = 128

/**
 * Decorative check-in desk (aria-hidden): a guest phone with a QR slides to the scanner, the scanner beams,
 * the tablet greets the guest and the "Hadir" counter ticks up. One CSS clock (`qsc-clock`, 5.2s) drives every
 * layer; JS only swaps the guest/count on each iteration while the welcome card is hidden. Runs only while
 * `live` (section on screen + tab visible). Base CSS = final frame, so reduced motion shows a static scene.
 */
export function QrScanScene({ live }: { live: boolean }) {
  const [turn, setTurn] = useState(0)
  const clockRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = clockRef.current
    if (!el) return
    const next = (event: AnimationEvent) => { if (event.animationName === 'qsc-clock') setTurn(t => t + 1) }
    el.addEventListener('animationiteration', next)
    return () => el.removeEventListener('animationiteration', next)
  }, [])

  const guest = GUESTS[turn % GUESTS.length]
  const before = START + turn
  return (
    <div className={`qsc${live ? ' is-live' : ''}`} aria-hidden="true">
      <div className="qsc-stage" ref={clockRef}>
        <span className="qsc-glow" />
        <span className="qsc-desk" />

        <div className="qsc-phone">
          <span className="qsc-phone-notch" />
          <span className="qsc-phone-label">Undangan</span>
          <QrArt className="qsc-phone-qr" />
          <span className="qsc-phone-name">{guest.name}</span>
        </div>

        <div className="qsc-scanner">
          <span className="qsc-beam" />
          <span className="qsc-scanner-head"><span className="qsc-scanner-window" /></span>
          <span className="qsc-scanner-neck" />
          <span className="qsc-scanner-base" />
        </div>

        <svg className="qsc-link" viewBox="0 0 34 30" fill="none" focusable="false">
          <path className="qsc-link-track" d="M2 28 Q 14 -2 32 20" pathLength={100} />
          <path className="qsc-link-pulse" d="M2 28 Q 14 -2 32 20" pathLength={100} />
        </svg>

        <div className="qsc-tablet">
          <div className="qsc-screen">
            <div className="qsc-screen-bar"><ScanLine strokeWidth={2.4} /><span>Check-in</span><i className="qsc-live-dot" /></div>
            <div className="qsc-card">
              <div className="qsc-wait"><span /><span /><span /></div>
              <div className="qsc-welcome">
                <span className="qsc-av">{guest.initials}</span>
                <span className="qsc-welcome-copy">
                  <small>Selamat datang</small>
                  <b>{guest.name}</b>
                  <em>{guest.table}</em>
                </span>
                <span className="qsc-ok"><Check strokeWidth={3.2} /></span>
              </div>
            </div>
            <div className="qsc-count">
              <span>Hadir</span>
              <b><span className="qsc-num qsc-num-old">{before}</span><span className="qsc-num qsc-num-new">{before + 1}</span></b>
            </div>
          </div>
          <span className="qsc-tablet-stand" />
        </div>

        <div className="qsc-toast"><Check strokeWidth={3} />Kehadiran tercatat</div>
      </div>
    </div>
  )
}
