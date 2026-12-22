import type { Feature } from '../data/features'

export type MiniKey = 'rsvp' | 'countdown' | 'qr'
export type BentoClass = '' | 'is-wide' | 'is-strip' | 'is-horiz' | 'is-tall'

export type BentoPlacement = {
  feature: Feature
  large: boolean
  /** Mini-UI kind; only set on large tiles. */
  mini: MiniKey | null
  /** Column span on the 12-column desktop/tablet grid. */
  span: number
  /** Row span on the 12-column desktop/tablet grid. */
  rows: 1 | 2
  cls: BentoClass
  /** Last small tile when the small-tile count is odd: spans both columns on mobile. */
  lastOdd: boolean
}

const MINI_KEYS: readonly MiniKey[] = ['rsvp', 'countdown', 'qr']
const MAX_LARGE = 3

export function getMiniKey(featureKey?: string): MiniKey | null {
  if (!featureKey) return null
  return (MINI_KEYS as readonly string[]).includes(featureKey) ? (featureKey as MiniKey) : null
}

/**
 * Pure bento planner for desktop/tablet (12 columns). Large tiles (known mini-UI keys, max 3) take
 * the feature slots; every other feature is a small icon tile. Rows always sum to 12 columns, so
 * there are no holes for any feature count >= 1. CSS reflows the same markup to 2 columns on mobile.
 */
export function planBento(list: readonly Feature[]): BentoPlacement[] {
  const large: Feature[] = []
  const small: Feature[] = []
  for (const feature of list) {
    if (large.length < MAX_LARGE && getMiniKey(feature.featureKey)) large.push(feature)
    else small.push(feature)
  }

  const out: BentoPlacement[] = []
  const add = (feature: Feature, span: number, rows: 1 | 2 = 1, cls: BentoClass = '', large = false) => {
    out.push({ feature, large, mini: large ? getMiniKey(feature.featureKey) : null, span, rows, cls, lastOdd: false })
  }
  const addLarge = (feature: Feature, span: number, rows: 1 | 2 = 2, cls: BentoClass = '') => add(feature, span, rows, cls, true)
  const packSmalls = (items: readonly Feature[]) => {
    let index = 0
    const take = (count: number, span: number, cls: BentoClass = '') => {
      for (let i = 0; i < count; i++) add(items[index++], span, 1, cls)
    }
    while (items.length - index >= 4) {
      if (items.length - index === 5) {
        take(3, 4)
        take(2, 6, 'is-wide')
        break
      }
      take(4, 3)
    }
    const remaining = items.length - index
    if (remaining === 3) take(3, 4)
    else if (remaining === 2) take(2, 6, 'is-wide')
    else if (remaining === 1) take(1, 12, 'is-strip')
  }

  if (large.length >= 2) {
    addLarge(large[0], 7)
    addLarge(large[1], 5)
    if (large.length === 3) {
      const rest = small.slice(4)
      if (small.length >= 4) {
        addLarge(large[2], 6)
        for (const feature of small.slice(0, 4)) add(feature, 3)
        packSmalls(rest)
      } else if (small.length === 3) {
        addLarge(large[2], 6)
        add(small[0], 6, 1, 'is-wide')
        add(small[1], 3)
        add(small[2], 3)
      } else if (small.length === 2) {
        addLarge(large[2], 6)
        add(small[0], 6, 1, 'is-wide')
        add(small[1], 6, 1, 'is-wide')
      } else if (small.length === 1) {
        addLarge(large[2], 12, 2, 'is-horiz')
        add(small[0], 12, 1, 'is-strip')
      } else {
        addLarge(large[2], 12, 2, 'is-horiz')
      }
    } else {
      packSmalls(small)
    }
  } else if (large.length === 1) {
    if (small.length >= 2) {
      addLarge(large[0], 8)
      add(small[0], 4)
      add(small[1], 4)
      packSmalls(small.slice(2))
    } else if (small.length === 1) {
      addLarge(large[0], 8)
      add(small[0], 4, 2, 'is-tall')
    } else {
      addLarge(large[0], 12, 2, 'is-horiz')
    }
  } else {
    packSmalls(small)
  }

  if (small.length % 2 === 1) {
    for (let i = out.length - 1; i >= 0; i--) {
      if (!out[i].large) {
        out[i].lastOdd = true
        break
      }
    }
  }
  return out
}
