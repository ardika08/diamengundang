import type { CSSProperties, MouseEvent } from 'react'
import { formatRupiah, getThemePricing, type Theme } from '../data/themes'
import { ThemeCover } from './ThemeCover'

type Props = {
  theme: Theme
  index: number
  /** Index of the first card that should play the fade-up entrance, or null for none. */
  enterFrom: number | null
  onOpen: (theme: Theme, opener: HTMLButtonElement) => void
}

export function ThemeCard({ theme, index, enterFrom, onOpen }: Props) {
  const pricing = getThemePricing(theme)
  const entering = enterFrom !== null && index >= enterFrom
  const style = entering ? ({ '--st': Math.min(index - enterFrom, 8) } as CSSProperties) : undefined
  const discounted = pricing.compareAtPrice !== undefined
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => onOpen(theme, event.currentTarget)

  return <button type="button" className={`kcard${entering ? ' is-in' : ''}`} style={style} aria-haspopup="dialog"
    data-theme-id={theme.id} data-category={theme.category} onClick={handleClick}>
    <span className="kcard-cover">
      <ThemeCover theme={theme} />
      {theme.bestSeller && <span className="kbadge">Best Seller</span>}
    </span>
    <span className="kcard-info">
      <span className="kcard-name">{theme.name}</span>
      <span className="kcard-prices">
        <span className="kcard-main">
          <span className="kcard-now">{formatRupiah(pricing.price)}</span>
          {discounted && <span className="kcard-off">-{pricing.discountPercent}%</span>}
        </span>
        {discounted && <span className="kcard-was">{formatRupiah(pricing.compareAtPrice!)}</span>}
      </span>
    </span>
  </button>
}
