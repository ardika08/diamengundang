import type { ReactNode } from 'react'
import { Badge } from '../../components/ui/badge'
import { Field } from '../../components/ui/field'
import type { LiveState } from '../../lib/utils'

const LIVE: Record<LiveState, { tone: 'success' | 'info' | 'neutral' | 'warning'; label: string }> = {
  live: { tone: 'success', label: 'Sedang tayang' },
  scheduled: { tone: 'info', label: 'Terjadwal' },
  ended: { tone: 'warning', label: 'Jadwal berakhir' },
  off: { tone: 'neutral', label: 'Nonaktif' },
}

export function LiveBadge({ state }: { state: LiveState }) {
  return <Badge tone={LIVE[state].tone}>{LIVE[state].label}</Badge>
}

/** Optional start/end in WIB (`datetime-local` values). */
export function ScheduleFields({ start, end, onStart, onEnd, errors, endHint }: {
  start: string; end: string; onStart: (v: string) => void; onEnd: (v: string) => void; errors: { startsAt?: string; endsAt?: string }; endHint: ReactNode
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Field label="Mulai (WIB)" optional type="datetime-local" value={start} onChange={e => onStart(e.target.value)} error={errors.startsAt} hint="Kosongkan agar langsung tampil." />
      <Field label="Berakhir (WIB)" optional type="datetime-local" value={end} onChange={e => onEnd(e.target.value)} error={errors.endsAt} hint={endHint} />
    </div>
  )
}
