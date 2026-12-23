/**
 * Loads GA4 and Meta Pixel with the IDs from Admin › Pengaturan (PRD §9.8), once per page load.
 * `lib/analytics.ts` already calls `window.gtag` / `window.fbq` when they exist, so events start flowing as soon as
 * these stubs are defined (queued calls are replayed by the vendor scripts). IDs are format-checked before use.
 */
type Gtag = (...args: unknown[]) => void
type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...args: unknown[]) => void }

let gaLoaded = false
let pixelLoaded = false

function addScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

export function loadGa4(id: string) {
  if (gaLoaded || !/^G-[A-Z0-9]{4,20}$/.test(id)) return
  gaLoaded = true
  const w = window as unknown as { dataLayer: unknown[]; gtag: Gtag }
  w.dataLayer = w.dataLayer || []
  // gtag.js expects the `arguments` object, not an array.
  w.gtag = function gtag() { w.dataLayer.push(arguments) } // eslint-disable-line prefer-rest-params
  w.gtag('js', new Date())
  w.gtag('config', id)
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`)
}

export function loadMetaPixel(id: string) {
  if (pixelLoaded || !/^\d{6,20}$/.test(id)) return
  pixelLoaded = true
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq }
  if (!w.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue!.push(args)
    }
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.queue = []
    w.fbq = fbq
    w._fbq = fbq
  }
  w.fbq('init', id)
  w.fbq('track', 'PageView')
  addScript('https://connect.facebook.net/en_US/fbevents.js')
}
