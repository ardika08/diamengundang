import type { CSSProperties, ReactNode } from 'react'
import { DOORPRIZE_WINNER } from '../../data/guestbook-features'
import { Cnt, GbIcon, type GbIconName } from './guestbook-ui'

// Admin-app demos (laptop frame): Dashboard, Souvenir, Laporan, Doorprize, Table Management.
// All markup is decorative (the section viewport is aria-hidden); base CSS state = final frame.

const NAV: Array<[GbIconName, string, string]> = [
  ['dash', 'Dashboard', 'dashboard'],
  ['qr', 'QR Check-in', 'qr'],
  ['gift', 'Souvenir', 'souvenir'],
  ['armchair', 'Meja', 'table'],
  ['ticket', 'Doorprize', 'doorprize'],
  ['file', 'Laporan', 'laporan'],
  ['messages', 'Pesan', 'wa'],
]

function AppShell({ demo, active, title, sub, chip, children }: { demo: string; active: string; title: string; sub: string; chip: string; children: ReactNode }) {
  return (
    <div className="demo demo-ap" data-demo={demo}>
      <div className="ap">
        <aside className="ap-side">
          <div className="ap-brand"><span className="ap-logo"><GbIcon name="qr" sw={2} /></span><b>Bukutamu</b></div>
          <div className="ap-event"><b>Sekar &amp; Bima</b><span>Sabtu, 12 Juni 2027</span></div>
          <ul className="ap-nav">
            {NAV.map(([ic, label, key]) => (
              <li key={key} className={key === active ? 'is-on' : undefined}>
                <span className="ap-ni"><GbIcon name={ic} sw={2} /></span>{label}
              </li>
            ))}
          </ul>
          <div className="ap-user"><span className="ap-av">AD</span><span><b>Admin Resepsi</b><i>Petugas meja</i></span></div>
        </aside>
        <section className="ap-main">
          <header className="ap-top"><div className="ap-tt"><b>{title}</b><span>{sub}</span></div><span className="ap-chip">{chip}</span></header>
          <div className="ap-body">{children}</div>
        </section>
      </div>
    </div>
  )
}

function Stat({ icon, label, value, note, cls = '' }: { icon: GbIconName; label: string; value: ReactNode; note: string; cls?: string }) {
  return (
    <div className={`st-card ${cls}`}>
      <span className="st-ic"><GbIcon name={icon} sw={2} /></span>
      <span className="st-l">{label}</span>
      <b className="st-v">{value}</b>
      <i>{note}</i>
    </div>
  )
}

function ChipOk({ children }: { children: ReactNode }) {
  return <span className="chip-ok"><GbIcon name="check" sw={2.6} />{children}</span>
}

const DASH_BARS = [34, 52, 46, 78, 64, 92, 70, 58]
const DASH_ROWS: Array<[string, string, string, string, string]> = [
  ['RW', 'Rani Wijaya', 'Check-in · Meja 7', '09.12', 't1'],
  ['BP', 'Bagas Pratama', 'Souvenir diambil · Tote bag', '09.14', 't2'],
  ['SD', 'Sinta Dewi', 'Check-in · Meja 12', '09.17', 't3'],
  ['FN', 'Fajar Nugroho', 'Check-in · Meja 3', '09.21', 't1'],
]

export function DemoDashboard() {
  return (
    <AppShell demo="dashboard" active="dashboard" title="Dashboard" sub="Resepsi Sekar & Bima · 12 Juni 2027" chip="Hari-H">
      <div className="dsh-stats">
        <Stat icon="usercheck" label="Hadir" value={<Cnt from={0} to={96} delay={150} dur={1300} />} note="tamu · dari 128 undangan" />
        <Stat icon="clock" label="Belum hadir" value={<Cnt from={0} to={32} delay={270} dur={1300} />} note="tamu" />
        <Stat icon="gift" label="Souvenir" value={<Cnt from={0} to={84} delay={390} dur={1300} />} note="sudah diambil" />
      </div>
      <div className="dsh-mid">
        <div className="pn-card dsh-chart">
          <div className="pn-head"><b>Check-in per jam</b><span>Hari ini</span></div>
          <div className="dsh-bars">
            {DASH_BARS.map((h, i) => (
              <i key={i} style={{ '--h': `${h}%`, '--d': `${300 + i * 70}ms` } as CSSProperties}><em>{String(8 + i).padStart(2, '0')}</em></i>
            ))}
          </div>
        </div>
        <div className="pn-card dsh-act">
          <div className="pn-head"><b>Aktivitas terkini</b><span className="pn-live"><i />Live</span></div>
          <ul>
            {DASH_ROWS.map((r, i) => (
              <li key={r[0]} style={{ '--d': `${500 + i * 230}ms` } as CSSProperties}>
                <span className={`pn-av ${r[4]}`}>{r[0]}</span>
                <span className="pn-tx"><b>{r[1]}</b><i>{r[2]}</i></span>
                <em>{r[3]}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  )
}

export function DemoSouvenir() {
  return (
    <AppShell demo="souvenir" active="souvenir" title="Souvenir" sub="Stok & pengambilan souvenir tamu" chip="Resepsi">
      <div className="sv-stats">
        <Stat icon="gift" label="Sudah diambil" value={<Cnt from={84} to={85} delay={2300} dur={500} />} note="souvenir tercatat" />
        <Stat icon="users" label="Sisa stok" value={<Cnt from={44} to={43} delay={2300} dur={500} />} note="dari 128 tamu" />
      </div>
      <div className="pn-card sv-card">
        <div className="pn-head"><b>Pengambilan souvenir</b><span>Meja penerima tamu</span></div>
        <table className="pn-table sv-table">
          <thead><tr><th>Tamu</th><th>Souvenir</th><th>Meja</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Bagas Pratama</td><td>Tote bag</td><td>3</td><td><ChipOk>Diambil 09.14</ChipOk></td></tr>
            <tr><td>Sinta Dewi</td><td>Mug keramik</td><td>12</td><td><ChipOk>Diambil 09.17</ChipOk></td></tr>
            <tr><td>Fajar Nugroho</td><td>Payung lipat</td><td>5</td><td><ChipOk>Diambil 09.21</ChipOk></td></tr>
            <tr className="sv-new">
              <td><b>Rani Wijaya</b></td><td>Tote bag</td><td>7</td>
              <td><span className="sv-st"><span className="chip-wait">Belum diambil</span><ChipOk>Souvenir diambil</ChipOk></span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}

const REPORT_ROWS: Array<[string, string, string, boolean]> = [
  ['Rani Wijaya', '7', '09.12', true],
  ['Bagas Pratama', '3', '09.14', true],
  ['Sinta Dewi', '12', '09.17', true],
  ['Fajar Nugroho', '5', '09.21', true],
  ['Dewi Lestari', '9', '—', false],
]

function ReportFile({ cls, icon, name }: { cls: string; icon: GbIconName; name: string }) {
  return (
    <span className={`rp-file ${cls}`}>
      <i><GbIcon name={icon} sw={2} /></i>
      <span><b>{name}</b><em><GbIcon name="check" sw={2.6} />file terunduh</em></span>
    </span>
  )
}

export function DemoLaporan() {
  return (
    <AppShell demo="laporan" active="laporan" title="Laporan" sub="Ekspor daftar hadir ke file siap pakai" chip="Hari-H">
      <div className="rp-grid">
        <div className="pn-card rp-card">
          <div className="pn-head"><b>Laporan kehadiran</b><span>Resepsi · 12 Juni 2027</span></div>
          <table className="pn-table rp-table">
            <thead><tr><th>Nama</th><th>Meja</th><th>Check-in</th><th>Status</th></tr></thead>
            <tbody>
              {REPORT_ROWS.map(r => (
                <tr key={r[0]}>
                  <td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
                  <td><span className={r[3] ? 'chip-ok' : 'chip-wait'}>{r[3] ? 'Hadir' : 'Belum hadir'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rp-side">
          <b className="pn-sh">Unduh laporan</b>
          <span className="rp-btn rp-b1"><GbIcon name="file" sw={2} />Unduh PDF</span>
          <span className="rp-btn rp-b2"><GbIcon name="sheet" sw={2} />Unduh Excel</span>
          <div className="rp-files">
            <ReportFile cls="rp-f1" icon="file" name="Laporan_kehadiran.pdf" />
            <ReportFile cls="rp-f2" icon="sheet" name="Laporan_kehadiran.xlsx" />
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export function DemoDoorprize() {
  return (
    <AppShell demo="doorprize" active="doorprize" title="Doorprize" sub="Undian dari tamu yang hadir" chip="Sesi 1">
      <div className="dz-wrap">
        <div className="dz-card is-win" data-dz data-winner={DOORPRIZE_WINNER}>
          <span className="dz-kick">
            <i className="dz-k1"><GbIcon name="ticket" sw={2} />Mengundi doorprize…</i>
            <i className="dz-k2"><GbIcon name="ticket" sw={2} />Pemenang doorprize</i>
          </span>
          <b className="dz-name">{DOORPRIZE_WINNER}</b>
          <div className="dz-win">
            <span className="dz-chip"><GbIcon name="check" sw={2.6} />Pemenang</span>
            <span className="dz-prize">Hadiah 1 · Tote bag eksklusif</span>
          </div>
          <i className="dz-tick t1" /><i className="dz-tick t2" />
        </div>
        <aside className="dz-side">
          <b className="pn-sh">Daftar hadiah</b>
          <ul>
            <li className="is-on"><span className="dz-n">1</span><span><b>Tote bag eksklusif</b><i>Sedang diundi</i></span></li>
            <li><span className="dz-n">2</span><span><b>Mug keramik</b><i>Menunggu</i></span></li>
            <li><span className="dz-n">3</span><span><b>Payung lipat</b><i>Menunggu</i></span></li>
          </ul>
          <p className="dz-pool"><GbIcon name="users" sw={2} />Peserta: <b>96 tamu hadir</b></p>
        </aside>
      </div>
    </AppShell>
  )
}

function TableGuest({ name, cat, status, pax, cls = '' }: { name: string; cat: 'VIP' | 'Reguler'; status: 'Hadir' | 'Akan hadir' | 'Belum konfirmasi'; pax: number; cls?: string }) {
  const present = status === 'Hadir'
  return (
    <li className={`tc-g${cls ? ` ${cls}` : ''}`}>
      <b>{name}</b>
      <span className="tc-m">
        <em className={`tc-cat${cat === 'VIP' ? ' is-vip' : ''}`}>{cat}</em>
        <i className={`tc-st${present ? ' is-in' : ''}`}>
          {present && (cls === 'tc-just' ? <span className="tc-chk"><GbIcon name="check" sw={3} /></span> : <GbIcon name="check" sw={3} />)}
          {status}
        </i>
        <em className="tc-pax">{pax} pax</em>
      </span>
    </li>
  )
}

function TablePartner({ who }: { who: string }) {
  return <li className="tc-p"><i><GbIcon name="users" sw={2} /></i><span><b>Partner {who}</b><em>tamu yang akan dibawa</em></span></li>
}

function TableCard({ name, cls = '', w, cap, cnt, pct, pill, partner, children }: { name: string; cls?: string; w: number; cap: number; cnt: ReactNode; pct: ReactNode; pill?: ReactNode; partner: string; children: ReactNode }) {
  return (
    <article className={`tc-card${cls ? ` ${cls}` : ''}`} style={{ '--w': w } as CSSProperties}>
      <div className="tc-top"><b className="tc-name">{name}</b>{pill}</div>
      <div className="tc-count"><span className="tc-frac"><b>{cnt}</b>/{cap}</span><em>{pct}% terisi</em></div>
      <span className="tc-bar"><i /></span>
      <ul className="tc-list">{children}<TablePartner who={partner} /></ul>
      <span className="tc-btn">Tempatkan</span>
    </article>
  )
}

export function DemoTable() {
  return (
    <AppShell demo="table" active="table" title="Meja" sub="Kartu meja, tamu duduk & check-in" chip="12 meja">
      <div className="tc-wrap">
        <div className="tc-scroll">
          <TableCard
            name="Meja 1 · Keluarga" cls="is-target" w={0.7} cap={10}
            cnt={<Cnt from={6} to={7} delay={2300} dur={500} />}
            pct={<Cnt from={60} to={70} delay={2300} dur={500} />}
            partner="Rani"
            pill={<span className="tc-pill"><span data-cnt data-from="5" data-to="6" data-delay="2300" data-dur="500">6</span>&nbsp;check-in</span>}
          >
            <TableGuest name="Rani Wijaya" cat="VIP" status="Hadir" pax={2} />
            <TableGuest name="Bagas Pratama" cat="Reguler" status="Hadir" pax={2} />
            <TableGuest name="Dewi Lestari" cat="Reguler" status="Belum konfirmasi" pax={1} />
            <TableGuest name="Fajar Nugroho" cat="Reguler" status="Akan hadir" pax={2} cls="tc-new" />
          </TableCard>
          <TableCard
            name="Meja 12 · VIP" cls="tc-alt" w={0.6} cap={5} cnt={3} pct={60} partner="Sinta"
            pill={<span className="tc-pill">2 check-in</span>}
          >
            <TableGuest name="Sinta Dewi" cat="VIP" status="Hadir" pax={2} cls="tc-just" />
            <TableGuest name="Yusuf Hidayat" cat="VIP" status="Hadir" pax={1} />
            <TableGuest name="Maya Kartika" cat="VIP" status="Belum konfirmasi" pax={2} />
          </TableCard>
          <TableCard name="VIP 1" cls="tc-alt" w={0.5} cap={4} cnt={2} pct={50} partner="Dimas">
            <TableGuest name="Dimas Prakoso" cat="VIP" status="Hadir" pax={2} />
            <TableGuest name="Nadia Putri" cat="VIP" status="Akan hadir" pax={1} />
            <TableGuest name="Rizky Ramadhan" cat="VIP" status="Belum konfirmasi" pax={2} />
          </TableCard>
          <TableCard name="Meja 2 · Umum" cls="tc-alt" w={0.4} cap={8} cnt={3} pct={38} partner="Andi">
            <TableGuest name="Andi Saputra" cat="Reguler" status="Hadir" pax={2} />
            <TableGuest name="Putri Ayu" cat="Reguler" status="Akan hadir" pax={1} />
            <TableGuest name="Bayu Setiawan" cat="Reguler" status="Belum konfirmasi" pax={2} />
          </TableCard>
        </div>
        <p className="tc-hint"><span className="tc-track"><i /></span>Geser untuk meja lain<GbIcon name="arrow" sw={2.2} /></p>
      </div>
    </AppShell>
  )
}


