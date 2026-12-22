import type { CSSProperties } from 'react'
import { getPlaceholderCover, type Theme } from '../data/themes'
import { sanitizeHttpUrl } from '../lib/url'

// Decorative cover: a real cover image (3:4, lazy) when the CMS supplies one, otherwise the CSS placeholder.
export function ThemeCover({ theme }: { theme: Theme }) {
  const src = sanitizeHttpUrl(theme.cover)
  if (src) {
    return <span className="kcover kcover-img" aria-hidden="true">
      <img className="kcover-photo" src={src} alt="" loading="lazy" width={480} height={640} />
    </span>
  }
  const cover = getPlaceholderCover(theme)
  const style = { '--cb': cover.bg, '--ci': cover.ink, '--ca': cover.accent } as CSSProperties
  const amp = cover.couple.indexOf('&')
  const names = amp >= 0
    ? <>{cover.couple.slice(0, amp)}<em>&amp;</em>{cover.couple.slice(amp + 1)}</>
    : cover.couple
  return <span className="kcover" data-motif={cover.motif} style={style} aria-hidden="true">
    <span className="kc-kicker">The Wedding of</span>
    <span className="kc-names">{names}</span>
    {cover.date && <span className="kc-date">{cover.date}</span>}
    <span className="kc-cta">Buka Undangan</span>
  </span>
}
