import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Info, PenLine, Quote } from 'lucide-react'
import {
  GOOGLE_MAPS_URL, formatRating, getGoogleReviews, normalizeGoogleReviews,
  type GoogleReview, type GoogleReviewsData,
} from '../data/google-reviews'

const COPY = {
  eyebrow: 'Ulasan Google',
  h2Before: 'Cerita dari pasangan yang sudah memakai ',
  h2Accent: 'Diamengundang.',
  lead: 'Baca pengalaman pasangan yang mengirim undangan lewat Diamengundang dan memakai Bukutamu Digital di hari-H — ditulis langsung di Google Maps.',
  placeholderNote: 'Contoh ulasan — nama, teks, dan angka adalah placeholder.',
  attribution: 'Dari Google Maps',
  more: 'Baca selengkapnya',
  reviewLink: 'Baca di Google Maps',
  ctaMapsShort: 'Lihat di Google Maps',
  ctaWrite: 'Tulis ulasan',
  ctaAllMobile: 'Lihat semua ulasan di Google Maps',
  ctaFallback: 'Lihat ulasan kami di Google Maps',
} as const

const totalFmt = new Intl.NumberFormat('id-ID')

// Same 24px star outline as the wireframe, drawn five times as inline SVG (no glyph stacking).
const STAR_PATH = 'M11.48 3.5a.56.56 0 0 1 1.04 0l2.12 4.9a.5.5 0 0 0 .42.3l5.3.46a.56.56 0 0 1 .32.98l-4.02 3.48a.5.5 0 0 0-.16.5l1.2 5.18a.56.56 0 0 1-.83.6l-4.56-2.76a.5.5 0 0 0-.52 0l-4.56 2.76a.56.56 0 0 1-.83-.6l1.2-5.18a.5.5 0 0 0-.16-.5L3.32 10.14a.56.56 0 0 1 .32-.98l5.3-.46a.5.5 0 0 0 .42-.3z'
const STAR_PX = { sm: 15, md: 17, lg: 22 } as const
type StarSize = keyof typeof STAR_PX

type StarsProps = { rating: number; size?: StarSize; label: string }

/**
 * Five fixed-size inline SVG stars. Each star has a grey base and a gold overlay; a fractional
 * rating (e.g. 4.9 in the summary) clips the gold layer with a per-star clipPath. The group is a
 * single role="img" with a text alternative such as "Rating 4 dari 5"; every SVG is hidden from AT.
 */
function Stars({ rating, size = 'sm', label }: StarsProps) {
  const base = `ul-star-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const px = STAR_PX[size]
  const value = Math.max(0, Math.min(5, rating))
  return (
    <span className={`ul-stars is-${size}`} role="img" aria-label={label}>
      {[0, 1, 2, 3, 4].map(index => {
        const fill = Math.max(0, Math.min(1, value - index))
        const clipId = `${base}-${index}`
        return (
          <svg key={index} viewBox="0 0 24 24" width={px} height={px} aria-hidden="true" focusable="false">
            {fill > 0 && fill < 1 && (
              <clipPath id={clipId}><rect x="0" y="0" width={24 * fill} height="24" /></clipPath>
            )}
            <path className="ul-star-bg" d={STAR_PATH} />
            {fill > 0 && <path className="ul-star-on" d={STAR_PATH} clipPath={fill < 1 ? `url(#${clipId})` : undefined} />}
          </svg>
        )
      })}
    </span>
  )
}

function reviewInitials(name: string): string {
  const words = name.split(/\s+/).filter(word => word !== '&' && word.length > 0)
  return ((words[0]?.[0] ?? '?') + (words[1]?.[0] ?? '')).toUpperCase()
}

function ReviewAvatar({ review, large = false }: { review: GoogleReview; large?: boolean }) {
  const [failed, setFailed] = useState(false)
  const size = large ? 52 : 42
  let media: ReactNode = reviewInitials(review.authorName)
  if (review.profilePhotoUrl && !failed) {
    media = (
      <img
        src={review.profilePhotoUrl} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    )
  }
  return (
    <span className={`ulc-av${large ? ' is-lg' : ''} ${review.profilePhotoUrl && !failed ? 'is-img' : 'is-ini'}`} aria-hidden="true">
      {media}
    </span>
  )
}

/** Neutral drawn "G" mark, NOT the official Google logo. Production must follow Google's branding rules. */
function GMark({ small = false }: { small?: boolean }) {
  return <span className={`ul-g${small ? ' is-sm' : ''}`} aria-hidden="true">G</span>
}

const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const

type CardProps = { review: GoogleReview; fallbackUrl: string; featured?: boolean }

function ReviewCard({ review, fallbackUrl, featured = false }: CardProps) {
  // Attach the link to the original review when Google provides one, otherwise to the place profile.
  const href = review.originalUrl || fallbackUrl
  const name = review.authorName
  const nameNode = review.authorUrl ? (
    <a className="ulc-name-link" href={review.authorUrl} {...EXT} aria-label={`Profil ${name} di Google Maps (tab baru)`}>{name}</a>
  ) : name

  const head = (
    <div className="ulc-head">
      <ReviewAvatar review={review} large={featured} />
      <div className="ulc-who">
        <h3 className="ulc-name">{nameNode}</h3>
        {review.relativeTime && <p className="ulc-meta">{review.relativeTime}</p>}
      </div>
    </div>
  )
  const more = (
    <a className="ulc-more" href={href} {...EXT} aria-label={`Baca ulasan lengkap ${name} di Google Maps (tab baru)`}>
      {COPY.more}<ArrowUpRight size={13} aria-hidden="true" />
    </a>
  )
  const source = (
    <span className="ulc-src"><GMark small />{COPY.attribution}</span>
  )
  const readLink = (
    <a className="ulc-link" href={href} {...EXT} aria-label={`Baca ulasan ${name} di Google Maps (tab baru)`}>
      {COPY.reviewLink}<ArrowUpRight size={13} aria-hidden="true" />
    </a>
  )

  if (featured) {
    return (
      <article className="ul-card is-feat">
        {head}
        <blockquote className="ulf-quote">
          <span className="ulf-mark" aria-hidden="true"><Quote size={18} /></span>
          <p className="ulc-text">&ldquo;{review.text}&rdquo;</p>
        </blockquote>
        {more}
        <div className="ulf-bot">
          <Stars rating={review.rating} size="md" label={`Rating ${review.rating} dari 5`} />
          {source}
          {readLink}
        </div>
      </article>
    )
  }

  return (
    <article className="ul-card">
      {head}
      <div className="ulc-rate"><Stars rating={review.rating} size="sm" label={`Rating ${review.rating} dari 5`} /></div>
      <p className="ulc-text">{review.text}</p>
      {more}
      <div className="ulc-foot">{source}{readLink}</div>
    </article>
  )
}

function Summary({ data }: { data: GoogleReviewsData }) {
  const placeholder = !!data.isPlaceholder
  const rating = formatRating(data.rating)
  const total = data.totalLabel ?? totalFmt.format(data.totalRatings)
  return (
    <aside className="ul-sum" aria-label={placeholder ? 'Ringkasan rating Google Maps (data contoh)' : 'Ringkasan rating Google Maps'}>
      <div className="uls-top">
        <GMark />
        <div className="uls-top-t"><b>Google Maps</b><span>Ringkasan rating</span></div>
      </div>
      <div className="uls-score">
        <div className="uls-num" aria-hidden="true">{rating}</div>
        <div className="uls-score-r">
          <Stars rating={data.rating} size="lg" label={`${placeholder ? 'Rating contoh' : 'Rating'} ${rating} dari 5`} />
          <p className="uls-count">
            <span>dari <b>{total} ulasan</b></span>
            {placeholder && <span className="ul-chip-ex">Contoh</span>}
          </p>
        </div>
      </div>
      {/* Places API has no star histogram, so no distribution bars here (never fake statistics). */}
      <div className="uls-ctas">
        <a className="ul-btn ul-btn-primary" href={data.mapsUrl} {...EXT} aria-label="Lihat di Google Maps (tab baru)">
          {COPY.ctaMapsShort}<ArrowUpRight size={17} className="ul-ico-move" aria-hidden="true" />
        </a>
        <a className="ul-btn ul-btn-ghost" href={data.writeReviewUrl || data.mapsUrl} {...EXT} aria-label="Tulis ulasan di Google Maps (tab baru)">
          <PenLine size={17} aria-hidden="true" />{COPY.ctaWrite}
        </a>
      </div>
      <p className="uls-foot">
        <Info size={14} aria-hidden="true" />
        <span>
          {placeholder
            ? 'Angka dan ulasan di atas adalah contoh. Di produksi, rating dan jumlah ulasan diambil dari profil Google Bisnis Diamengundang.'
            : 'Rating dan ulasan diambil dari profil Google Maps Diamengundang.'}
        </span>
      </p>
    </aside>
  )
}

function SectionHead() {
  return (
    <header className="ul-head">
      <div>
        <p className="ul-eyebrow">{COPY.eyebrow}</p>
        <h2 id="ulasan-title">{COPY.h2Before}<span className="ul-accent">{COPY.h2Accent}</span></h2>
      </div>
      <p className="ul-lead">{COPY.lead}</p>
    </header>
  )
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: GoogleReviewsData }
  | { status: 'empty' }

/**
 * Landing section #ulasan (muted band, between #bukutamu and #faq). Varian A: rating summary
 * (sticky on >=900px) + review wall; no carousel (Instagram testimonials already are one).
 *
 * Without JS / before hydration the markup is rendered in full (no clamp class, so no text is
 * hidden and no "Baca selengkapnya" link shows). The clamp pass only runs after mount and on resize.
 */
export function GoogleReviews() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let alive = true
    getGoogleReviews()
      .then(data => {
        if (!alive) return
        const normalized = normalizeGoogleReviews(data)
        setState(normalized ? { status: 'ready', data: normalized } : { status: 'empty' })
      })
      .catch(() => { if (alive) setState({ status: 'empty' }) })
    return () => { alive = false }
  }, [])

  const data = state.status === 'ready' ? state.data : null

  // Clamp: CSS cuts the text to 5 lines; JS only decides whether the "Baca selengkapnya" link is needed.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      list.querySelectorAll<HTMLElement>('.ul-card').forEach(card => {
        const text = card.querySelector<HTMLElement>('.ulc-text')
        if (!text) return
        card.classList.add('is-clamped')
        card.classList.toggle('has-more', text.scrollHeight > text.clientHeight + 1)
      })
    }
    measure()
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {})
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(list)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [data])

  const placeholder = !!data?.isPlaceholder
  const featured = data?.reviews[0]
  const rest = data ? data.reviews.slice(1) : []
  const hasMoreThanMobile = !!data && data.reviews.length > 3

  return (
    <section id="ulasan" className="band band-muted ul-section" tabIndex={-1} aria-labelledby="ulasan-title">
      <div className="container">
        {placeholder && (
          <p className="ul-demo-note"><Info size={14} aria-hidden="true" />{COPY.placeholderNote}</p>
        )}
        <SectionHead />

        {state.status === 'loading' && <p className="ul-status" role="status">Memuat ulasan…</p>}

        {state.status === 'empty' && (
          <div className="ul-fallback">
            <a className="ul-btn ul-btn-primary" href={GOOGLE_MAPS_URL} {...EXT} aria-label="Lihat ulasan kami di Google Maps (tab baru)">
              {COPY.ctaFallback}<ArrowUpRight size={17} className="ul-ico-move" aria-hidden="true" />
            </a>
          </div>
        )}

        {data && featured && (
          <div className="ul-grid">
            <Summary data={data} />
            <div className="ul-wallcol">
              <ul ref={listRef} className="ul-wall" role="list" aria-label={placeholder ? 'Ulasan contoh dari Google Maps' : 'Ulasan dari Google Maps'}>
                <li className="is-feat"><ReviewCard review={featured} fallbackUrl={data.mapsUrl} featured /></li>
                {rest.map((review, index) => {
                  const wideLast = index === rest.length - 1 && rest.length % 2 === 1
                  return (
                    <li key={`${review.authorName}-${index}`} className={wideLast ? 'is-wide-last' : undefined}>
                      <ReviewCard review={review} fallbackUrl={data.mapsUrl} />
                    </li>
                  )
                })}
              </ul>
              {/* Shown on mobile only (<768px) when CSS hides cards beyond the first three. */}
              {hasMoreThanMobile && (
                <a className="ul-btn ul-btn-primary ul-more-maps" href={data.mapsUrl} {...EXT} aria-label="Lihat semua ulasan di Google Maps (tab baru)">
                  {COPY.ctaAllMobile}<ArrowUpRight size={17} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
