import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ADMIN_WHATSAPP } from '../../lib/booking'
import { trackLeadClick } from '../../lib/analytics'
import { WhatsAppGlyph } from '../booking/WhatsAppGlyph'
import { QrArt } from './QrArt'
import './bukutamu-cta.css'

const WA_MESSAGE = 'Halo Diamengundang, saya ingin tanya paket Bukutamu Digital.'
export const BUKUTAMU_WA_URL = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(WA_MESSAGE)}`

/**
 * /bukutamu closing CTA (last section before the footer). Copy promises nothing beyond what the page shows:
 * no price, no "gratis", no response time. Primary → landing lead form; secondary → admin WhatsApp (new tab).
 */
export function BukutamuCta() {
  return (
    <section id="cta-bukutamu" className="bkcta-section" aria-labelledby="bkcta-title">
      <div className="container">
        <div className="bkcta-card">
          <QrArt className="bkcta-qr" />
          <div className="bkcta-copy">
            <p className="bkcta-eyebrow">Bukutamu Digital</p>
            <h2 id="bkcta-title">Siap merapikan penerimaan tamu di acaramu?</h2>
            <p className="bkcta-lead">Ceritakan tanggal acara dan perkiraan jumlah tamumu. Admin bantu jelaskan paket Bukutamu Digital yang sesuai.</p>
          </div>
          <div className="bkcta-actions">
            <Link className="bkcta-btn is-primary" to="/#form-lead" onClick={() => trackLeadClick('bukutamu')}>
              Konsultasi Sekarang<ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
            </Link>
            <a className="bkcta-btn is-ghost" href={BUKUTAMU_WA_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppGlyph />Chat WhatsApp<span className="sr-only"> (tab baru)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
