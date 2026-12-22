import { useEffect, useState, type CSSProperties } from 'react'
import { getRecentActivities, MIN_ACTIVITIES, type RecentActivity } from '../data/recent-activity'

function Items({ items }: { items: RecentActivity[] }) {
  return items.map(item => (
    <li key={item.id} className="ticker-item" data-category={item.category}>
      <span className="ticker-dash" aria-hidden="true" />
      <span className="ticker-couple">{item.couple}</span>
      <span className="ticker-sep" aria-hidden="true" />
      <span className="ticker-theme">{item.theme}</span>
    </li>
  ))
}

export function ActivityTicker() {
  // null = loading: the band is rendered empty so its height is reserved (no layout shift).
  const [items, setItems] = useState<RecentActivity[] | null>(null)

  useEffect(() => {
    let alive = true
    getRecentActivities().then(list => { if (alive) setItems(list) }).catch(() => { if (alive) setItems([]) })
    return () => { alive = false }
  }, [])

  if (items && items.length < MIN_ACTIVITIES) return null

  return <section className="ticker" aria-label="Aktivitas terkini">
    <div className="container ticker-inner">
      <p className="ticker-label">
        <span className="ticker-dot" aria-hidden="true" />
        <span className="ticker-label-full">Aktivitas terkini</span>
        <span className="ticker-label-short" aria-hidden="true">Terkini</span>
      </p>
      <div className="ticker-viewport">
        {items && <div className="ticker-track" style={{ '--ticker-items': items.length } as CSSProperties}>
          <ul className="ticker-list"><Items items={items} /></ul>
          <ul className="ticker-list" aria-hidden="true"><Items items={items} /></ul>
        </div>}
      </div>
    </div>
  </section>
}
