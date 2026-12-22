import { Check, Send, Smartphone } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { WhatsappKind } from '../../data/bukutamu-whatsapp'

const RECIPIENTS = ['RW', 'AN', 'DS', 'MP', 'FA']
const path = (y: number) => `M 74 100 C 145 100 165 ${y} 250 ${y}`

export function WhatsappGlyph() {
  return <svg className="bkw-whatsapp-glyph" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8A8.5 8.5 0 1 1 20.5 11.7Z" stroke="currentColor" strokeWidth="1.7" /><path d="M8.1 7.4c-.7.2-1 1-.8 1.8.6 2.8 3 5.3 5.9 6.1.9.2 1.8-.1 2.1-.9l.3-.9-2.1-1.1-.9 1c-1.6-.6-2.7-1.7-3.3-3.2l.9-.9-1-2Z" fill="currentColor" /></svg>
}

export function WhatsappFanout({ kind }: { kind: WhatsappKind }) {
  const official = kind === 'official'
  return <div className={`bkw-scene bkw-fanout bkw-fanout-${kind}`} aria-hidden="true">
    <svg className="bkw-paths" viewBox="0 0 320 200">
      {RECIPIENTS.map((_, i) => <path key={i} d={path(20 + i * 40)} />)}
      {official ? RECIPIENTS.map((_, i) => <g key={i} className="bkw-message bkw-message-batch" style={{ offsetPath: `path('${path(20 + i * 40)}')` } as CSSProperties}><rect x="-9" y="-6" width="18" height="12" rx="4" /><path d="m-4 0 3 2 5-4" /></g>) : <g className="bkw-message bkw-message-single"><rect x="-9" y="-6" width="18" height="12" rx="4" /><path d="m-4 0 3 2 5-4" /></g>}
    </svg>
    <span className="bkw-sender">{official ? <Send size={24} /> : <Smartphone size={26} />}</span>
    <div className="bkw-recipients">{RECIPIENTS.map((initials, i) => <span key={initials} className={`bkw-recipient bkw-recipient-${i}`}><span>{initials}</span><Check className="bkw-delivered" size={12} /></span>)}</div>
  </div>
}
