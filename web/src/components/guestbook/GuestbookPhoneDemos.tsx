import type { ReactNode } from 'react'
import { WA_GUESTS } from '../../data/guestbook-features'
import { AvatarArt, GbIcon, QrArt } from './guestbook-ui'

// Phone + TV demos: QR Check-in, Selfie Check-in, Layar Sapa (TV), WhatsApp Official, Portal Usher.
// All markup is decorative (the section viewport is aria-hidden); base CSS state = final frame.

function PhoneShell({ demo, head, tag, bodyCls, children }: { demo: string; head: { title: string; sub: string }; tag: ReactNode; bodyCls: string; children: ReactNode }) {
  return (
    <div className={`demo demo-ph`} data-demo={demo}>
      <div className="ph">
        <header className="ph-head">
          <span className="ph-hl"><b>{head.title}</b><i>{head.sub}</i></span>
          <span className="ph-tag">{tag}</span>
        </header>
        <div className={`ph-body ${bodyCls}`}>{children}</div>
      </div>
    </div>
  )
}

function QrRow({ ini, name, meta, isNew = false }: { ini: string; name: string; meta: string; isNew?: boolean }) {
  return (
    <li className={isNew ? 'qr-new' : undefined}>
      <span className="mr-av">{ini}</span>
      <span className="mr-txt"><b>{name}</b><i>{meta}</i></span>
      {isNew && <span className="qr-chk"><GbIcon name="check" sw={3} /></span>}
    </li>
  )
}

export function DemoQr() {
  return (
    <PhoneShell demo="qr" head={{ title: 'Check-in tamu', sub: 'Resepsi Sekar & Bima' }} tag={<GbIcon name="qr" sw={2} />} bodyCls="qr-body">
      <div className="qr-scan">
        <i className="qs-c tl" /><i className="qs-c tr" /><i className="qs-c bl" /><i className="qs-c br" />
        <div className="qs-code"><QrArt /></div>
        <i className="qs-sweep" />
        <span className="qs-ok"><GbIcon name="check" sw={3} /></span>
      </div>
      <div className="qr-lh">
        <span className="qs-title"><GbIcon name="users" sw={2} />Buku tamu digital</span>
        <span className="qr-count">3 tamu</span>
      </div>
      <ul className="qr-list">
        <QrRow ini="RW" name="Rani Wijaya" meta="Check-in 09.12 · Meja 7" isNew />
        <QrRow ini="BP" name="Bagas Pratama" meta="Check-in 09.14 · Meja 3" />
        <QrRow ini="SD" name="Sinta Dewi" meta="Check-in 09.17 · Meja 12" />
      </ul>
      <p className="qs-note"><GbIcon name="check" sw={2.6} />Tercatat otomatis</p>
    </PhoneShell>
  )
}

export function DemoSelfie() {
  return (
    <PhoneShell demo="selfie" head={{ title: 'Selfie Check-in', sub: 'Kamera tamu di meja resepsi' }} tag={<GbIcon name="camera" sw={2} />} bodyCls="sf-body">
      <div className="sf-view">
        <div className="sf-art"><AvatarArt tone={2} /></div>
        <i className="sf-c tl" /><i className="sf-c tr" /><i className="sf-c bl" /><i className="sf-c br" />
        <span className="sf-flash" />
        <span className="sf-live"><i />Kamera aktif</span>
      </div>
      <div className="sf-shut"><span className="sf-ring"><i /></span><span className="sf-hint">Tekan untuk memotret</span></div>
      <div className="sf-galh"><span>Galeri tamu</span><em>3 foto</em></div>
      <div className="sf-gal">
        <span className="sf-th t1"><AvatarArt tone={1} /><i>09.14</i></span>
        <span className="sf-th t3"><AvatarArt tone={3} /><i>09.17</i></span>
        <span className="sf-th sf-new t2"><AvatarArt tone={2} /><i>09.21</i></span>
      </div>
      <p className="sf-note"><GbIcon name="check" sw={2.6} />Foto tersimpan di daftar hadir</p>
    </PhoneShell>
  )
}

const TV_NAMES = ['Rani Wijaya', 'Bagas Pratama', 'Sinta Dewi']
const TV_SEATS = ['7', '3', '12']

export function DemoLayar() {
  return (
    <div className="demo demo-tv" data-demo="layar">
      <div className="tv">
        <div className="tv-top">
          <span className="tv-brand">Sekar <em>&amp;</em> Bima</span>
          <span className="tv-date">Sabtu, 12 Juni 2027</span>
        </div>
        <div className="tv-mid">
          <p className="tv-hi">Selamat datang,</p>
          <div className="tv-names">
            {TV_NAMES.map((name, i) => <span key={name} className={`tv-line tv-${i + 1}`}>{name}</span>)}
          </div>
          <div className="tv-seats">
            {TV_SEATS.map((seat, i) => (
              <span key={seat} className={`tv-seat tv-${i + 1}`}><i>Meja</i><b>{seat}</b><em>Silakan menuju meja Anda</em></span>
            ))}
          </div>
        </div>
        <div className="tv-foot">
          <span className="tv-live"><i />Layar Sapa aktif</span>
          <span>Resepsi · Gedung Graha Sekar</span>
        </div>
      </div>
    </div>
  )
}

export function DemoWa() {
  const g = WA_GUESTS[0]
  return (
    <div className="demo demo-ph" data-demo="wa">
      <div className="ph wa-ph">
        <header className="ph-head wa-head">
          <span className="wa-av">d.</span>
          <span className="wa-hx"><b>Diamengundang Official</b><i><GbIcon name="check" sw={3} />Akun resmi</i></span>
        </header>
        <div className="wa-chat">
          <p className="wa-sys">Diamengundang Official kini menjadi kontak</p>
          <div className="wa-typing"><i /><i /><i /></div>
          <div className="wa-bubble">
            <div className="wa-cover">
              <i className="wc-a" /><i className="wc-b" /><i className="wc-c" />
              <span className="wa-mono">S <em>&amp;</em> B</span>
              <em className="wa-wed">The Wedding of</em>
            </div>
            <div className="wa-copy">
              <p className="wa-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <p className="wa-name" data-wa-name>{g.name}</p>
              <p className="wa-txt">Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di pernikahan Sekar &amp; Bima.</p>
              <div className="wa-ev">
                <span><GbIcon name="clock" sw={2} />Sabtu, 12 Juni 2027 · 09.00 WIB</span>
                <span><GbIcon name="users" sw={2} />Gedung Graha Sekar</span>
              </div>
              <span className="wa-link"><GbIcon name="link" sw={2} /><em data-wa-link>diamengundang.id/sekar-bima/{g.slug}</em></span>
            </div>
            <div className="wa-meta">
              <em>09.41</em>
              <span className="wa-tk wa-sent"><GbIcon name="check" sw={2.4} />Terkirim</span>
              <span className="wa-tk wa-read"><GbIcon name="checkcheck" sw={2.4} />Dibaca</span>
            </div>
          </div>
          <div className="wa-reply"><span>Tulis balasan…</span><i><GbIcon name="send" sw={2} /></i></div>
        </div>
      </div>
    </div>
  )
}

const USHER_RECENT: Array<[string, string]> = [
  ['Bagas Pratama', 'Meja 3 · 09.14'],
  ['Sinta Dewi', 'Meja 12 · 09.17'],
  ['Fajar Nugroho', 'Meja 3 · 09.21'],
]

export function DemoUsher() {
  return (
    <PhoneShell demo="usher" head={{ title: 'Portal Usher', sub: 'Resepsi Sekar & Bima' }} tag={<GbIcon name="usercheck" sw={2} />} bodyCls="us-body">
      <div className="us-search">
        <GbIcon name="search" sw={2.1} />
        <span className="us-type">Rani Wijaya</span>
        <i className="us-caret" />
        <em className="us-chip">Cari</em>
      </div>
      <div className="us-stack">
        <div className="us-wait"><i /><i /></div>
        <div className="us-card">
          <div className="us-top">
            <span className="pn-av t1 us-av">RW</span>
            <span className="pn-tx"><b>Rani Wijaya</b><i>Tamu undangan · 2 orang</i></span>
          </div>
          <div className="us-seatbox">
            <p className="us-help">Tekan Check-in untuk mencatat kehadiran.</p>
            <div className="us-seat"><span>Nomor meja</span><b>Meja 7</b></div>
          </div>
        </div>
      </div>
      <div className="us-act">
        <span className="us-btn">Check-in</span>
        <div className="us-done">
          <GbIcon name="check" sw={2.8} />
          <span><b>Check-in berhasil</b><i>09.12 · tercatat di daftar hadir</i></span>
        </div>
      </div>
      <div className="us-recent">
        <div className="us-rh"><b>Check-in terbaru</b><em>3 tamu</em></div>
        <ul>
          {USHER_RECENT.map(([name, meta]) => (
            <li key={name}><span>{name}</span><i>{meta}</i><em><GbIcon name="check" sw={3} /></em></li>
          ))}
        </ul>
      </div>
      <p className="sf-note"><GbIcon name="usercheck" sw={2.4} />Khusus petugas di lokasi</p>
    </PhoneShell>
  )
}


