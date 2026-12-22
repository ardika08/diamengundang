import { Check, Minus, Plus, ScanLine, Search, UserPlus, UserSearch } from 'lucide-react'
import type { CheckinKey } from '../../data/bukutamu-checkin'
import { QrArt } from './QrArt'

/**
 * Portal Usher tablet mock for the "Cara Check-in" section (decorative, aria-hidden by the parent).
 * One demo is mounted per active tab; its CSS animations run once over the turn and pause with the section.
 * Base CSS = final frame, so reduced motion shows the finished state.
 */
const MODES: Array<{ key: CheckinKey; label: string; Icon: typeof ScanLine }> = [
  { key: 'scan', label: 'Scan QR', Icon: ScanLine },
  { key: 'cari', label: 'Cari Tamu', Icon: UserSearch },
  { key: 'manual', label: 'Manual +', Icon: UserPlus },
]

function ScanDemo() {
  return <div className="bkc-scan">
    <div className="bkc-cam">
      <span className="bkc-corner is-tl" /><span className="bkc-corner is-tr" /><span className="bkc-corner is-bl" /><span className="bkc-corner is-br" />
      <div className="bkc-cam-phone"><QrArt className="bkc-cam-qr" /></div>
      <span className="bkc-cam-line" />
      <span className="bkc-cam-src">Kamera HP/tablet · Scanner QR</span>
    </div>
    <div className="bkc-result">
      <span className="bkc-av">RW</span>
      <span className="bkc-result-copy"><b>Rani Wijaya</b><small>Meja 3 · 2 orang</small></span>
      <span className="bkc-ok"><Check strokeWidth={3} /></span>
      <span className="bkc-result-note">Check-in berhasil</span>
    </div>
  </div>
}

const SEARCH_ROWS = [
  { initials: 'BP', name: 'Bagas Pratama', table: 'Meja 1', hit: true },
  { initials: 'BS', name: 'Bagus Santoso', table: 'Meja 6', hit: false },
  { initials: 'DL', name: 'Dewi Lestari', table: 'Meja 4', hit: false },
]

function SearchDemo() {
  return <div className="bkc-search">
    <div className="bkc-input"><Search strokeWidth={2.2} /><span className="bkc-typed">Bagas</span><i className="bkc-caret" /></div>
    <ul className="bkc-rows">
      {SEARCH_ROWS.map(r => <li key={r.name} className={r.hit ? 'is-hit' : 'is-miss'}>
        <span className="bkc-av">{r.initials}</span>
        <span className="bkc-row-copy"><b>{r.name}</b><small>{r.table}</small></span>
        {r.hit && <span className="bkc-btn"><span className="bkc-btn-idle">Check-in</span><span className="bkc-btn-done"><Check strokeWidth={3} />Hadir</span></span>}
      </li>)}
    </ul>
    <div className="bkc-toast"><Check strokeWidth={3} />Bagas Pratama tercatat hadir · Meja 1</div>
  </div>
}

function ManualDemo() {
  return <div className="bkc-manual">
    <span className="bkc-tag">Tamu di luar daftar</span>
    <label className="bkc-field"><small>Nama tamu</small><span className="bkc-input"><span className="bkc-typed">Andi Saputra</span><i className="bkc-caret" /></span></label>
    <div className="bkc-field"><small>Jumlah orang</small>
      <span className="bkc-stepper"><Minus strokeWidth={2.4} /><b><span className="bkc-n1">1</span><span className="bkc-n2">2</span></b><Plus strokeWidth={2.4} className="bkc-plus" /></span>
    </div>
    <span className="bkc-submit">Tambah &amp; check-in</span>
    <div className="bkc-toast"><Check strokeWidth={3} />Andi Saputra ditambahkan · tercatat hadir</div>
  </div>
}

export function CheckinTablet({ active }: { active: CheckinKey }) {
  return <div className="bkc-tablet">
    <div className="bkc-screen">
      <div className="bkc-bar">
        <span className="bkc-brand"><ScanLine strokeWidth={2.4} />Portal Usher</span>
        <span className="bkc-count">Hadir <b><span className="bkc-c1">128</span><span className="bkc-c2">129</span></b></span>
      </div>
      <div className="bkc-body">
        {active === 'scan' && <ScanDemo />}
        {active === 'cari' && <SearchDemo />}
        {active === 'manual' && <ManualDemo />}
      </div>
      <div className="bkc-modes">
        {MODES.map(({ key, label, Icon }) => <span key={key} className={key === active ? 'is-on' : undefined}><Icon strokeWidth={2.2} />{label}</span>)}
      </div>
    </div>
  </div>
}
