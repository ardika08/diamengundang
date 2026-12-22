import { useState, type AnimationEvent } from 'react'
import { Check, NotebookPen } from 'lucide-react'

// Invented placeholder guests (PRD §16). Decorative QR art only; it is not scannable.
const GUESTS = [
  { initial: 'RW', name: 'Rani Wijaya', time: '09.12' },
  { initial: 'BP', name: 'Bagas Pratama', time: '09.14' },
  { initial: 'SD', name: 'Sinta Dewi', time: '09.17' },
] as const

const FINDER_ZONES = [[0, 0], [14, 0], [0, 14]] as const
const isFinderZone = (x: number, y: number) => FINDER_ZONES.some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7)
const QR_MODULES: Array<[number, number]> = []
for (let y = 0; y < 21; y++) {
  for (let x = 0; x < 21; x++) {
    if (!isFinderZone(x, y) && Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < 0.48) QR_MODULES.push([x, y])
  }
}

function FinderEye({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`} />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </>
  )
}

function QrArt() {
  return (
    <svg className="qr-art" viewBox="0 0 21 21" shapeRendering="crispEdges" aria-hidden="true">
      <g fill="#111318">
        {QR_MODULES.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
        <FinderEye x={0} y={0} />
        <FinderEye x={14} y={0} />
        <FinderEye x={0} y={14} />
      </g>
    </svg>
  )
}

export function QrMini({ active }: { active: boolean }) {
  const [guestIndex, setGuestIndex] = useState(0)

  // Static/reduced-motion/off-screen state shows the first recorded guest; the loop resumes from its index.
  const shownIndex = active ? guestIndex : 0
  const onGuestIteration = (event: AnimationEvent<HTMLDivElement>) => {
    if (!active || event.animationName !== 'fit-qs-guest') return
    setGuestIndex(current => (current + 1) % GUESTS.length)
  }

  const guest = GUESTS[shownIndex]
  return (
    <div className={`mini mini-qr${active ? ' is-active' : ''}`} aria-hidden="true" data-mini="qr" data-guest={shownIndex}>
      <div className="qs-scan">
        <i className="qs-c tl" /><i className="qs-c tr" /><i className="qs-c bl" /><i className="qs-c br" />
        <div className="qs-code"><QrArt /></div>
        <i className="qs-sweep" />
        <span className="qs-ok"><Check size={26} strokeWidth={3} aria-hidden="true" /></span>
      </div>
      <div className="qs-side">
        <span className="qs-title"><NotebookPen size={15} strokeWidth={2} aria-hidden="true" />Buku tamu digital</span>
        <div className="qs-stack">
          <div className="qs-wait"><b>Memindai…</b><i /><i /></div>
          <div className="qs-guest" onAnimationIteration={onGuestIteration}>
            <span className="mr-av" data-ini>{guest.initial}</span>
            <span className="mr-txt"><b data-name>{guest.name}</b><i>Check-in <span data-time>{guest.time}</span></i></span>
          </div>
        </div>
        <span className="qs-note"><Check size={15} strokeWidth={2.6} aria-hidden="true" />Tercatat otomatis</span>
      </div>
    </div>
  )
}
