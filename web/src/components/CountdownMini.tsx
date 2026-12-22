import { useEffect, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { countdownParts, formatCountdownLabel, getCountdownTarget, type CountdownParts } from '../lib/countdown'

// Module-level target: derived from today's date so the sample never reaches zero.
const TARGET = getCountdownTarget()
const TARGET_LABEL = formatCountdownLabel(TARGET)
const UNITS = [
  { key: 'd', label: 'Hari' },
  { key: 'h', label: 'Jam' },
  { key: 'm', label: 'Menit' },
  { key: 's', label: 'Detik' },
] as const

export function CountdownMini({ active }: { active: boolean }) {
  const [parts, setParts] = useState<CountdownParts>(() => countdownParts(TARGET, new Date()))

  // Isolated ticker: only this component re-renders each second, and only while the section is active.
  useEffect(() => {
    if (!active) return
    const tick = () => setParts(countdownParts(TARGET, new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [active])

  return (
    <div className={`mini mini-cd${active ? ' is-active' : ''}`} aria-hidden="true" data-mini="countdown" data-target={TARGET.getTime()}>
      <div className="cd-grid">
        {UNITS.map((unit, index) => (
          <div className="cd-cell" key={unit.key}>
            {unit.key === 's'
              ? <b key={parts[index]} className="tick" data-cd={unit.key}>{String(parts[index]).padStart(2, '0')}</b>
              : <b data-cd={unit.key}>{String(parts[index]).padStart(2, '0')}</b>}
            <span>{unit.label}</span>
          </div>
        ))}
      </div>
      <p className="cd-date"><CalendarClock size={14} strokeWidth={2} aria-hidden="true" />{TARGET_LABEL}</p>
    </div>
  )
}
