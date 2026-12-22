import { useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { HUB_PRESETS, hubLayout } from './hub-geometry'
import type { HubPresetId, HubSlot } from './hub-geometry'

const PILL_CLASS: Record<HubSlot, string> = {
  tl: 'hub-pill hub-pill-tl',
  tr: 'hub-pill hub-pill-tr',
  bl: 'hub-pill hub-pill-bl',
  br: 'hub-pill hub-pill-br',
}

// The desktop preset is used from 900px up (same breakpoint as the two-column hero).
const WIDE_QUERY = '(min-width: 900px)'
const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(WIDE_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}
const isWide = () => window.matchMedia(WIDE_QUERY).matches

function HubPreset({ id }: { id: HubPresetId }) {
  const layout = useMemo(() => hubLayout(HUB_PRESETS[id]), [id])
  const { W, H } = layout.preset
  const slotRef = useRef<HTMLDivElement>(null)

  // Scale the design-px stage to the slot width through one CSS variable, written
  // directly on the node (no React state per frame). The slot's aspect-ratio
  // reserves the scaled height, so the diagram never shifts layout.
  useLayoutEffect(() => {
    const slot = slotRef.current
    if (!slot) return
    const fit = () => {
      const width = slot.clientWidth
      if (width > 0) slot.style.setProperty('--hub-s', String(Math.min(width, W) / W))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(slot)
    return () => observer.disconnect()
  }, [W])

  return (
    <div ref={slotRef} className="hub-slot" data-preset={id} aria-hidden="true">
      <div className="hub-stage" style={{ width: W, height: H }}>
        <div className="hub-card" />
        <span className="hub-crop hub-crop-tl" />
        <span className="hub-crop hub-crop-tr" />
        <span className="hub-crop hub-crop-bl" />
        <span className="hub-crop hub-crop-br" />
        <svg className="hub-lines" viewBox={`0 0 ${W} ${H}`} width={W} height={H} focusable="false">
          {layout.paths.map((d, i) => <path key={i} d={d} />)}
        </svg>
        <div className="hub-glow" style={layout.glow} />
        <div className="hub-breath" style={layout.breath} />
        <div className="hub-ground" style={layout.ground} />
        <img
          className="hub-phone"
          src={layout.preset.src}
          srcSet={layout.preset.srcSet}
          sizes={layout.preset.sizes}
          width={layout.preset.imgW}
          height={layout.preset.imgH}
          alt=""
          decoding="async"
          style={layout.img}
        />
        {layout.dots.map((dot, i) => (
          <span
            key={i}
            className="hub-dot"
            data-path={dot.path}
            style={{ offsetPath: `path('${layout.paths[dot.path]}')`, '--d': dot.delay } as CSSProperties}
          />
        ))}
        {layout.pills.map(pill => {
          const Icon = pill.icon
          return (
            <div key={pill.slot} className={PILL_CLASS[pill.slot]} style={pill.style}>
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="hub-pill-copy">
                <span className="hub-pill-title">{pill.title}</span>
                <span className="hub-pill-sub">{pill.sub}</span>
              </span>
              <span className="hub-status" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function HubDiagram() {
  const wide = useSyncExternalStore(subscribe, isWide)
  return <HubPreset id={wide ? 'desktop' : 'compact'} />
}
