import type { CSSProperties } from 'react'
import { cn } from '../../lib/utils'

/**
 * A short light beam that travels around the parent's border (CSS offset-path, no JS).
 * Place inside a `position: relative` element with a border-radius; styles live in index.css
 * (`.border-beam`). Decorative only. Hidden under reduced motion or without offset-path support.
 */
export function BorderBeam({ className, delay }: { className?: string; delay?: string }) {
  return <span aria-hidden="true" className={cn('border-beam', className)} style={delay ? { '--beam-delay': delay } as CSSProperties : undefined}>
    <span className="border-beam-dot" />
  </span>
}
