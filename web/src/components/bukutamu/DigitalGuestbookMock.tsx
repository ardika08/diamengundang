import { Check } from 'lucide-react'
import { QrArt } from './QrArt'

/** "Sesudah": Bukutamu Digital guest list, decorative sample data (aria-hidden by the parent). Same guests as the paper page. */
const GUESTS = [
  { name: 'Rani Wijaya', initials: 'RW', table: 'Meja 3', here: true },
  { name: 'Bagas Pratama', initials: 'BP', table: 'Meja 1', here: true },
  { name: 'Sinta Dewi', initials: 'SD', table: 'Meja 5', here: true },
  { name: 'Fajar Nugroho', initials: 'FN', table: 'Meja 2', here: true },
  { name: 'Dewi Lestari', initials: 'DL', table: 'Meja 4', here: false },
]

export function DigitalGuestbookMock() {
  return (
    <div className="bkh-mock bkh-digital">
      <div className="bkh-dg-main">
        <div className="bkh-dg-head">
          <b>Daftar hadir</b>
          <span>Resepsi Sari &amp; Bima</span>
        </div>
        <div className="bkh-dg-chips">
          <span className="is-on">Semua 5</span>
          <span>Hadir 4</span>
          <span>Belum 1</span>
        </div>
        <ul className="bkh-dg-list">
          {GUESTS.map(guest => (
            <li key={guest.name}>
              <span className="bkh-dg-av">{guest.initials}</span>
              <span className="bkh-dg-name">{guest.name}</span>
              <span className="bkh-dg-table">{guest.table}</span>
              <span className={`bkh-dg-check${guest.here ? ' is-here' : ''}`}>{guest.here && <Check strokeWidth={3.4} />}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="bkh-dg-side">
        <div className="bkh-dg-card bkh-dg-qrcard">
          <QrArt className="bkh-qr" />
          <span>QR Check-in</span>
        </div>
        <div className="bkh-dg-card bkh-dg-count">
          <span>Hadir</span>
          <b>4<i>/5</i></b>
        </div>
      </div>
    </div>
  )
}
