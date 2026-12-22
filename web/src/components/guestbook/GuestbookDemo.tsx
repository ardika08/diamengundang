import type { ComponentType, ReactNode } from 'react'
import type { GuestbookDemoKey, GuestbookDevice, GuestbookFeature } from '../../data/guestbook-features'
import { DemoDashboard, DemoDoorprize, DemoLaporan, DemoSouvenir, DemoTable } from './GuestbookAppDemos'
import { DemoLayar, DemoQr, DemoSelfie, DemoUsher, DemoWa } from './GuestbookPhoneDemos'

const DEMOS: Record<GuestbookDemoKey, ComponentType> = {
  dashboard: DemoDashboard,
  qr: DemoQr,
  selfie: DemoSelfie,
  layar: DemoLayar,
  souvenir: DemoSouvenir,
  laporan: DemoLaporan,
  doorprize: DemoDoorprize,
  wa: DemoWa,
  table: DemoTable,
  usher: DemoUsher,
}

// Device frames match the approved wireframe: laptop 16:10 (max 640px), TV 16:9, phone 208x388.
function DeviceFrame({ device, children }: { device: GuestbookDevice; children: ReactNode }) {
  if (device === 'phone') {
    return (
      <div className="dev dev-phone">
        <div className="dev-bezel"><div className="dev-pscr"><i className="dev-notch" />{children}</div></div>
      </div>
    )
  }
  if (device === 'tv') {
    return (
      <div className="dev dev-tv">
        <div className="dev-bezel"><div className="dev-scr dev-tvs">{children}</div></div>
        <i className="dev-neck" /><i className="dev-foot" />
      </div>
    )
  }
  return (
    <div className="dev dev-laptop">
      <div className="dev-bezel"><div className="dev-scr">{children}</div></div>
      <i className="dev-base" />
    </div>
  )
}

// One demo in its device frame. A feature with `image` swaps the mock for a fixed-aspect, lazy screenshot slot.
export function GuestbookDemo({ feature }: { feature: GuestbookFeature }) {
  const image = feature.image
  let content: ReactNode
  if (image) {
    content = (
      <span className="dev-img" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
        <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
      </span>
    )
  } else {
    const Body = DEMOS[feature.key]
    content = <Body />
  }
  return (
    <div className={`demo-wrap dev-${feature.device}`} data-device={feature.device}>
      <DeviceFrame device={feature.device}>{content}</DeviceFrame>
    </div>
  )
}
