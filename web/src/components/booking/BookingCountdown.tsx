import { useEffect, useState } from 'react'
import { countdownParts, formatWibDateTime } from '../../lib/booking'

const UNITS = [['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']] as const

/** Counts down to the popup schedule end (CMS, WIB). Renders nothing once the end has passed. */
export function BookingCountdown({ endsAt, placeholder }: { endsAt: string; placeholder: boolean }) {
  const end = Date.parse(endsAt)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let timer = 0
    const tick = () => { if (!document.hidden) setNow(Date.now()) }
    timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', tick) }
  }, [])

  if (!Number.isFinite(end)) return null
  const parts = countdownParts(end, now)
  if (parts.total <= 0) return null

  return (
    <section className="bk-count" aria-labelledby="bk-count-title">
      <div className="bk-count-top">
        <h2 id="bk-count-title" className="bk-count-title">Promo berakhir dalam</h2>
        {placeholder && <span className="bk-chip is-dark">Contoh</span>}
      </div>
      <div className="bk-tiles" role="timer" aria-label={`${parts.days} hari ${parts.hours} jam ${parts.minutes} menit lagi`}>
        {UNITS.map(([key, label]) => (
          <div key={key} className="bk-tile" aria-hidden="true">
            <b>{String(parts[key]).padStart(2, '0')}</b>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <p className="bk-count-end">Berakhir {formatWibDateTime(end, 'long')}</p>
    </section>
  )
}
