import {
  Armchair, ArrowRight, Camera, Check, CheckCheck, Clock, FileSpreadsheet, FileText, Gift, LayoutDashboard,
  Link as LinkIcon, MessagesSquare, Presentation, QrCode, Search, Send, Ticket, UserCheck, Users, type LucideIcon,
} from 'lucide-react'

// lucide-react has no brand icons; all demo glyphs are outline icons from the same set as the site.
const ICONS = {
  dash: LayoutDashboard,
  qr: QrCode,
  camera: Camera,
  presentation: Presentation,
  gift: Gift,
  file: FileText,
  ticket: Ticket,
  messages: MessagesSquare,
  armchair: Armchair,
  usercheck: UserCheck,
  check: Check,
  checkcheck: CheckCheck,
  search: Search,
  sheet: FileSpreadsheet,
  clock: Clock,
  users: Users,
  send: Send,
  link: LinkIcon,
  arrow: ArrowRight,
} satisfies Record<string, LucideIcon>

export type GbIconName = keyof typeof ICONS

export function GbIcon({ name, sw = 1.9 }: { name: GbIconName; sw?: number }) {
  const Icon = ICONS[name]
  return <Icon strokeWidth={sw} aria-hidden="true" focusable="false" />
}

// Decorative 21x21 QR art (not scannable), same pattern as the Fitur mini-UI.
const FINDER_ZONES = [[0, 0], [14, 0], [0, 14]] as const
const inFinderZone = (x: number, y: number) => FINDER_ZONES.some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7)
const QR_MODULES: Array<[number, number]> = []
for (let y = 0; y < 21; y++) {
  for (let x = 0; x < 21; x++) {
    if (!inFinderZone(x, y) && Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < 0.48) QR_MODULES.push([x, y])
  }
}

function FinderEye({ x, y }: { x: number; y: number }) {
  return <>
    <path fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`} />
    <rect x={x + 2} y={y + 2} width="3" height="3" />
  </>
}

export function QrArt() {
  return <svg className="qr-art" viewBox="0 0 21 21" shapeRendering="crispEdges" aria-hidden="true">
    <g fill="#111318">
      {QR_MODULES.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
      <FinderEye x={0} y={0} /><FinderEye x={14} y={0} /><FinderEye x={0} y={14} />
    </g>
  </svg>
}

// Abstract avatar (not a real face): head circle + shoulders in three blue-grey tones.
export function AvatarArt({ tone = 1 }: { tone?: 1 | 2 | 3 }) {
  return <svg className={`av-art t${tone}`} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" fill="currentColor" opacity=".14" />
    <circle cx="32" cy="25" r="11" fill="currentColor" />
    <path d="M9 66c2-15 11-23 23-23s21 8 23 23z" fill="currentColor" opacity=".78" />
  </svg>
}

// Counter driven by the section's autoplay clock; renders the final value when motion is reduced.
export function Cnt({ from, to, delay, dur = 1200 }: { from: number; to: number; delay: number; dur?: number }) {
  return <span data-cnt data-from={from} data-to={to} data-delay={delay} data-dur={dur}>{to}</span>
}
