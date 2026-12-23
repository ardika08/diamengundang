import { useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getBookingData, resolveQuota } from '../../lib/booking'
import { useSiteContent } from '../../lib/site-content'
import { trackBookingPageView } from '../../lib/analytics'
import { BookingQuota } from './BookingQuota'
import { BookingCountdown } from './BookingCountdown'
import { BookingFeed } from './BookingFeed'
import { BookingForm } from './BookingForm'

/**
 * /booking (PRD §6.10, visual source wireframes/booking-slot/ frames C/D). Grid areas:
 * >=900: head + info + feed left, sticky form right; <900: head -> info -> form -> feed.
 * Quota, countdown and feed are CMS data; a production build hides them while the data is still the seed.
 */
export function BookingPage() {
  const content = useSiteContent()
  const data = useMemo(() => getBookingData(undefined, content), [content])
  const quota = useMemo(() => resolveQuota(data.config.quotas), [data])
  const location = useLocation()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const placeholder = data.config.isPlaceholder

  useEffect(() => {
    trackBookingPageView()
    if ((location.state as { fromPopup?: boolean } | null)?.fromPopup) headingRef.current?.focus({ preventScroll: true })
  }, [location.state])

  const showQuota = data.usable && quota.kind !== 'unset'
  const showCount = data.usable && !!data.config.popup.endsAt

  return (
    <section className="bk-page" aria-labelledby="bk-title">
      <div className="container bk-grid">
        <header className="bk-head">
          <p className="bk-eyebrow">Booking slot</p>
          <h1 id="bk-title" ref={headingRef} tabIndex={-1}>Amankan slot <span>undanganmu.</span></h1>
          <p className="bk-lead">Belum punya foto atau tanggal pasti? Ceritakan rencanamu dulu. Admin bantu menyiapkan langkah berikutnya.</p>
        </header>
        {(showQuota || showCount) && (
          <div className="bk-info">
            {data.usable && quota.kind !== 'unset' && <BookingQuota view={quota} placeholder={placeholder} />}
            {showCount && data.config.popup.endsAt && <BookingCountdown endsAt={data.config.popup.endsAt} placeholder={placeholder} />}
          </div>
        )}
        <div className="bk-form-col"><BookingForm /></div>
        {data.usable && <div className="bk-feed-col"><BookingFeed feed={data.config.feed} placeholder={placeholder} /></div>}
      </div>
    </section>
  )
}
