import { useEffect, useState, type CSSProperties } from 'react'
import { Heart } from 'lucide-react'

// Invented placeholder guests and wishes (PRD §16). The mini-UI is decorative (aria-hidden).
const WISHES = [
  { initial: 'SD', name: 'Sinta Dewi', text: 'Selamat menempuh hidup baru!', attending: true },
  { initial: 'BP', name: 'Bagas Pratama', text: 'Semoga lancar sampai hari H.', attending: true },
  { initial: 'RW', name: 'Rani Wijaya', text: 'InsyaAllah hadir, selamat ya!', attending: true },
  { initial: 'DL', name: 'Dewi Lestari', text: 'Maaf, belum bisa hadir.', attending: false },
  { initial: 'FN', name: 'Fajar Nugroho', text: 'Bahagia selalu untuk kalian.', attending: true },
] as const

const BASE_ATTENDING = 128
const VISIBLE_ROWS = 3
const STEPS = WISHES.length - VISIBLE_ROWS + 1 // 0, 1, 2: three viewport positions
const STEP_MS = 3400

export function RsvpMini({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setStep(current => (current + 1) % STEPS), STEP_MS)
    return () => window.clearInterval(id)
  }, [active])

  const shownStep = reduced ? STEPS - 1 : step
  // The counter only rises for newly revealed guests who attend; "Berhalangan" never adds a number.
  const attending = BASE_ATTENDING + WISHES.slice(VISIBLE_ROWS, VISIBLE_ROWS + shownStep).filter(wish => wish.attending).length

  return (
    <div className="mini mini-rsvp" aria-hidden="true" data-mini="rsvp" data-step={shownStep}>
      <div className="mr-head">
        <span className="mr-title"><Heart size={14} strokeWidth={2} aria-hidden="true" />Ucapan tamu</span>
        <span className="mr-count"><i className="mr-dot" />Hadir <b key={attending} className="bump" data-count>{attending}</b></span>
      </div>
      <div className="mr-view">
        <ul className="mr-track" data-track style={{ '--step': shownStep } as CSSProperties}>
          {WISHES.map(wish => (
            <li className="mr-row" key={wish.name}>
              <span className={`mr-av${wish.attending ? '' : ' off'}`}>{wish.initial}</span>
              <span className="mr-txt"><b>{wish.name}</b><i>{wish.text}</i></span>
              <span className={`mr-chip${wish.attending ? '' : ' off'}`}>{wish.attending ? 'Hadir' : 'Berhalangan'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
