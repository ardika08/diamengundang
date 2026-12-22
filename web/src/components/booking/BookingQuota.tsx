import { useEffect, useState, type CSSProperties } from 'react'
import type { QuotaView } from '../../lib/booking'

type Props = {
  view: Exclude<QuotaView, { kind: 'unset' }>
  placeholder: boolean
  /** Count the remaining number up once (popup open). Reduced motion shows the final number. */
  animate?: boolean
  compact?: boolean
}

const COUNT_MS = 500

/** Monthly quota card shared by the popup and /booking. Numbers come from the CMS (manual admin input). */
export function BookingQuota({ view, placeholder, animate = false, compact = false }: Props) {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const start = performance.now()
    const tick = (time: number) => {
      const p = Math.min(1, (time - start) / COUNT_MS)
      setCount(Math.round(view.remaining * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); setCount(null) }
  }, [animate, view.remaining])
  const shown = animate && count !== null ? count : view.remaining

  const full = view.kind === 'full'
  const fill = { '--bk-fill': String(view.filled / view.quota) } as CSSProperties

  return (
    <section className={`bk-quota is-${view.kind}${compact ? ' is-compact' : ''}`} aria-label={`Kuota ${view.label}`} data-quota={view.kind}>
      <div className="bk-quota-top">
        <strong>Kuota {view.label}</strong>
        {placeholder && <span className="bk-chip">Contoh</span>}
      </div>
      {full ? (
        <div className="bk-quota-full">
          <p className="bk-quota-full-t">Slot {view.label} sudah penuh.</p>
          <p>{view.next
            ? `Masih ada ${view.next.remaining} slot untuk ${view.next.label}. Admin akan mengonfirmasi ketersediaan.`
            : 'Ajukan booking untuk bulan berikutnya. Admin akan mengonfirmasi ketersediaan.'}</p>
        </div>
      ) : (
        <p className="bk-quota-num">
          <b aria-hidden="true">{shown}</b>
          <span className="bk-quota-num-t">
            <span className={`bk-remaining${view.kind === 'low' ? ' is-low' : ''}`}>Sisa {view.remaining} slot</span>
            <small>dari {view.quota} slot</small>
          </span>
        </p>
      )}
      <div
        className="bk-meter"
        role="meter"
        aria-label={`Slot terisi bulan ${view.label}`}
        aria-valuemin={0}
        aria-valuemax={view.quota}
        aria-valuenow={view.filled}
        aria-valuetext={`${view.filled} dari ${view.quota} slot terisi`}
        style={fill}
      >
        <i />
      </div>
      <p className="bk-quota-foot">{placeholder ? 'Contoh kuota, diatur admin.' : 'Kuota diatur admin setiap bulan.'}</p>
    </section>
  )
}
