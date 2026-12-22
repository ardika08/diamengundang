import type { CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import { CalendarCheck, Gift, QrCode, Send } from 'lucide-react'
import hubPhones640 from '../assets/hub-phones-640.webp'
import hubPhones420 from '../assets/hub-phones-420.webp'

/**
 * Design px geometry ported from wireframes/hub-diagram/index.html (GEO + hub()).
 * `desktop` is used from 900px up (scaled to the 55% column, max 560px), `compact`
 * below 900px (max 350px). Both are drawn at design size and scaled by `--hub-s`.
 */
export type HubPresetId = 'desktop' | 'compact'
export type HubSlot = 'tl' | 'tr' | 'bl' | 'br'

export type HubPreset = {
  W: number
  H: number
  phone: readonly [number, number]
  pill: readonly [number, number]
  m: number
  inset: number
  src: string
  srcSet: string
  sizes: string
  imgW: number
  imgH: number
  labels: readonly { slot: HubSlot; icon: LucideIcon; title: string; sub: string }[]
}

const IMG_420 = hubPhones420
const IMG_640 = hubPhones640
const SRC_SET = `${IMG_420} 420w, ${IMG_640} 640w`

export const HUB_PRESETS: Record<HubPresetId, HubPreset> = {
  desktop: {
    W: 560, H: 540, phone: [260, 249], pill: [208, 56], m: 28, inset: 44,
    src: IMG_640, srcSet: SRC_SET, sizes: '260px', imgW: 640, imgH: 612,
    labels: [
      { slot: 'tl', icon: Send, title: 'Kirim via WhatsApp', sub: '1 link untuk semua tamu' },
      { slot: 'tr', icon: CalendarCheck, title: 'RSVP & Ucapan', sub: 'Konfirmasi kehadiran' },
      { slot: 'bl', icon: Gift, title: 'Wedding Gift', sub: 'Amplop digital' },
      { slot: 'br', icon: QrCode, title: 'QR Check-in', sub: 'Bukutamu Digital' },
    ],
  },
  compact: {
    W: 350, H: 380, phone: [200, 191], pill: [168, 48], m: 0, inset: 36,
    src: IMG_420, srcSet: SRC_SET, sizes: '200px', imgW: 420, imgH: 402,
    labels: [
      { slot: 'tl', icon: Send, title: 'Kirim WhatsApp', sub: '1 link semua tamu' },
      { slot: 'tr', icon: CalendarCheck, title: 'RSVP & Ucapan', sub: 'Konfirmasi hadir' },
      { slot: 'bl', icon: Gift, title: 'Wedding Gift', sub: 'Amplop digital' },
      { slot: 'br', icon: QrCode, title: 'QR Check-in', sub: 'Bukutamu Digital' },
    ],
  },
}

/** 8 dots, 2 per connector, a new dot starts every 1s: TL 0/4s, TR 1/5s, BL 2/6s, BR 3/7s. */
export const HUB_DOT_SCHEDULE: readonly (readonly [path: number, delay: string])[] = [
  [0, '0s'], [0, '4s'], [1, '1s'], [1, '5s'], [2, '2s'], [2, '6s'], [3, '3s'], [3, '7s'],
]

const round = (n: number) => Math.round(n * 100) / 100
const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const my = (y1 + y2) / 2
  return `M ${round(x1)} ${round(y1)} C ${round(x1)} ${round(my)}, ${round(x2)} ${round(my)}, ${round(x2)} ${round(y2)}`
}
const box = (left: number, top: number, width: number, height: number): CSSProperties => ({ left: round(left), top: round(top), width: round(width), height: round(height) })

export type HubLayout = {
  preset: HubPreset
  img: CSSProperties
  glow: CSSProperties
  breath: CSSProperties
  ground: CSSProperties
  paths: string[]
  dots: { path: number; delay: string }[]
  pills: { slot: HubSlot; icon: LucideIcon; title: string; sub: string; style: CSSProperties }[]
}

export function hubLayout(g: HubPreset): HubLayout {
  const { W, H, m } = g
  const [pw, ph] = g.pill
  const [fw, fh] = g.phone
  const cx = W / 2
  const cy = H / 2
  const boxTop = cy - fh / 2
  // Connectors meet the photo at its VISUAL top/bottom at the center column (alpha bbox:
  // first opaque pixel ~3.6% from the top, last ~96.1% from the top).
  const vTop = boxTop + fh * 0.036
  const vBot = boxTop + fh * 0.961
  // Anchors sit on the pill's inner bottom/top edge (inset from its inner end), so each
  // connector is a long S-curve with vertical tangents into the photo's top/bottom.
  const k = g.inset
  const A: [number, number][] = [
    [m + pw - k, m + ph],         // TL (outgoing)
    [W - m - pw + k, m + ph],     // TR (incoming)
    [m + pw - k, H - m - ph],     // BL (incoming)
    [W - m - pw + k, H - m - ph], // BR (incoming)
  ]
  const paths = [
    curve(cx, vTop, A[0][0], A[0][1]), // center -> TL
    curve(A[1][0], A[1][1], cx, vTop), // TR -> center
    curve(A[2][0], A[2][1], cx, vBot), // BL -> center
    curve(A[3][0], A[3][1], cx, vBot), // BR -> center
  ]
  const pos: CSSProperties[] = [
    { left: m, top: m }, { right: m, top: m }, { left: m, bottom: m }, { right: m, bottom: m },
  ]
  return {
    preset: g,
    img: box(cx - fw / 2, boxTop, fw, fh),
    glow: box(cx - fw * 0.9, cy - fh * 0.75, fw * 1.8, fh * 1.5),
    breath: box(cx - fw * 0.85, cy - fh * 0.7, fw * 1.7, fh * 1.4),
    ground: box(cx - fw * 0.75, cy + fh * 0.46, fw * 1.5, fh * 0.24),
    paths,
    dots: HUB_DOT_SCHEDULE.map(([path, delay]) => ({ path, delay })),
    pills: g.labels.map((label, i) => ({ ...label, style: { ...pos[i], width: pw, height: ph } })),
  }
}
