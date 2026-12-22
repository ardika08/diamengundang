import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import type { BookingFeedItem } from '../../data/booking'
import { formatDateKey, formatWibDateTime, sortFeed } from '../../lib/booking'

const ROLL_MIN_ITEMS = 4
const SECONDS_PER_ITEM = 3.2

const initials = (name: string) =>
  name.split(/\s*&\s*|\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('')

function FeedList({ items, copy = false }: { items: ReturnType<typeof sortFeed>; copy?: boolean }) {
  return (
    <ul className="bk-feed-list" role="list" aria-hidden={copy ? 'true' : undefined}>
      {items.map((item, index) => (
        <li key={item.id} className="bk-feed-item">
          <span className="bk-av" data-hue={index % 3} aria-hidden="true">{initials(item.name)}</span>
          <div className="bk-feed-body">
            <p className="bk-feed-name"><strong>{item.name}</strong>{item.isNew && <span className="bk-new">Baru</span>}</p>
            <p className="bk-feed-meta"><CalendarDays size={14} aria-hidden="true" />{item.eventDate ? `Acara ${formatDateKey(item.eventDate)}` : 'Tanggal acara belum ditentukan'}</p>
            <p className="bk-feed-meta is-time"><Clock size={14} aria-hidden="true" />Booking {formatWibDateTime(Date.parse(item.bookedAt))}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/**
 * "Booking terbaru": newest first (name, event date, booking time). With 4+ items the list rolls slowly upward
 * (duplicated track, -50% loop); it pauses on hover/focus, off-screen, hidden tab, or the Jeda button.
 * Reduced motion shows a static scrollable list.
 */
export function BookingFeed({ feed, placeholder }: { feed: BookingFeedItem[]; placeholder: boolean }) {
  const items = useMemo(() => sortFeed(feed), [feed])
  const ref = useRef<HTMLElement>(null)
  const [userPaused, setUserPaused] = useState(false)
  const [offscreen, setOffscreen] = useState(false)
  const [hidden, setHidden] = useState(() => document.hidden)
  const rolls = items.length >= ROLL_MIN_ITEMS

  useEffect(() => {
    const el = ref.current
    if (!el || !rolls) return
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    let io: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(entries => setOffscreen(!entries.some(entry => entry.isIntersecting)))
      io.observe(el)
    }
    return () => { document.removeEventListener('visibilitychange', onVis); io?.disconnect() }
  }, [rolls])

  if (!items.length) return null
  const paused = userPaused || offscreen || hidden
  const style = { '--bk-roll': `${items.length * SECONDS_PER_ITEM}s` } as CSSProperties

  return (
    <section ref={ref} className={`bk-feed${rolls ? ' is-rolling' : ''}`} aria-labelledby="bk-feed-title" data-paused={paused ? 'true' : 'false'}>
      <div className="bk-feed-head">
        <h2 id="bk-feed-title" className="bk-feed-title">Booking terbaru</h2>
        {placeholder && <span className="bk-chip">Contoh</span>}
        {rolls && (
          <button type="button" className="bk-feed-pause" aria-pressed={userPaused} onClick={() => setUserPaused(value => !value)}>
            {userPaused ? 'Lanjut' : 'Jeda'}
          </button>
        )}
      </div>
      {placeholder && <p className="bk-feed-note">Contoh tampilan. Nama asli hanya ditampilkan dengan persetujuan pelanggan.</p>}
      <div className="bk-feed-window" tabIndex={rolls ? 0 : undefined} aria-label={rolls ? 'Daftar booking terbaru' : undefined} role={rolls ? 'region' : undefined}>
        <div className="bk-feed-track" style={style}>
          <FeedList items={items} />
          {rolls && <FeedList items={items} copy />}
        </div>
      </div>
    </section>
  )
}
