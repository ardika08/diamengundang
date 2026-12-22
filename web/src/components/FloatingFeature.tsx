import type { CSSProperties } from 'react'
import type { FloatPosition, HeroFeature } from './hero-features'

type Breakpoint = 'desktop' | 'tablet'

function vars(prefix: string, position?: FloatPosition) {
  if (!position) return {}
  return {
    [`--${prefix}-top`]: position.top ?? 'auto',
    [`--${prefix}-bottom`]: position.bottom ?? 'auto',
    [`--${prefix}-left`]: position.left ?? 'auto',
    [`--${prefix}-right`]: position.right ?? 'auto',
  }
}

export function FloatingFeature({ feature, breakpoints }: { feature: HeroFeature; breakpoints: Breakpoint[] }) {
  const Icon = feature.icon
  const visible = breakpoints.filter(bp => feature[bp])
  if (!visible.length) return null
  const style = {
    ...Object.fromEntries(visible.flatMap(bp => Object.entries(vars(bp, feature[bp])))),
    '--float-delay': feature.delay,
    '--float-duration': feature.duration,
  } as CSSProperties
  return <span className="floating-feature" data-show={visible.join(' ')} style={style}>
    <span className="floating-feature-inner">
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      <span>{feature.label}</span>
    </span>
  </span>
}
