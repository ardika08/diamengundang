import { Palette, Sparkles, Shapes } from 'lucide-react'
import { ADMIN_WHATSAPP } from '../lib/booking'
import { trackCustomDesignClick } from '../lib/analytics'
import { WhatsAppGlyph } from './booking/WhatsAppGlyph'

const MESSAGE = 'Halo Diamengundang, saya punya konsep sendiri dan ingin konsultasi desain undangan custom.'
export const CUSTOM_DESIGN_WA_URL = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(MESSAGE)}`

const POINTS = [
  { Icon: Shapes, text: 'Ornamen adat' },
  { Icon: Palette, text: 'Palet warna khusus' },
  { Icon: Sparkles, text: 'Susunan acara unik' },
]

/**
 * /tema closing CTA (after the catalog): custom design consultation via WhatsApp admin.
 * Catalog themes keep fixed colours/ornaments (PRD §6.5), so anything beyond that goes through the admin.
 * Price and scope of custom design are not defined yet (legal draft placeholder), so the copy promises neither.
 */
export function CustomDesignCta() {
  return (
    <section className="cd-section" aria-labelledby="cd-title">
      <div className="container">
        <div className="cd-card">
          <div className="cd-copy">
            <p className="cd-eyebrow">Desain custom</p>
            <h2 id="cd-title">Punya konsep sendiri untuk hari pernikahanmu?</h2>
            <p className="cd-lead">Warna dan ornamen tema katalog sudah tetap. Kalau kamu ingin ornamen adat, palet warna khusus, atau susunan acara yang berbeda, ceritakan idemu ke admin. Admin bantu cek apa saja yang bisa disesuaikan.</p>
            <ul className="cd-points" role="list">
              {POINTS.map(({ Icon, text }) => <li key={text}><Icon size={16} aria-hidden="true" />{text}</li>)}
            </ul>
          </div>
          <div className="cd-action">
            <a className="cd-btn" href={CUSTOM_DESIGN_WA_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackCustomDesignClick()}>
              <WhatsAppGlyph />Konsultasi Desain Custom<span className="sr-only"> (tab baru)</span>
            </a>
            <p className="cd-note">Diskusi langsung lewat WhatsApp admin</p>
          </div>
        </div>
      </div>
    </section>
  )
}
