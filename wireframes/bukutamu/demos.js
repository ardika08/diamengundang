/* Wireframe "Bukutamu Digital" — markup 10 demo (dekoratif, aria-hidden).
   Konvensi: keadaan dasar CSS = keadaan AKHIR (dipakai saat reduced motion / akordeon C2).
   Animasi demo = sekali jalan (fill both), delay < 6 dtk; panel diganti saat giliran habis.
   Yang digerakkan JS (disinkronkan ke jam autoplay): [data-cnt] (from→to), [data-dz] (shuffle → pemenang),
   dan nama/tautan tamu WhatsApp Official ([data-wa-name], [data-wa-link]) yang berganti tiap giliran. */

const NAV = [['dash', 'Dashboard', 'dashboard'], ['qr', 'QR Check-in', 'qr'], ['gift', 'Souvenir', 'souvenir'], ['armchair', 'Meja', 'table'], ['ticket', 'Doorprize', 'doorprize'], ['file', 'Laporan', 'laporan'], ['messages', 'Pesan', 'wa']]
const cnt = (from, to, delay, dur = 1200) => `<span data-cnt data-from="${from}" data-to="${to}" data-delay="${delay}" data-dur="${dur}">${to}</span>`

function appFrame(demo, active, title, sub, chip, body) {
  const nav = NAV.map(([ic, lab, k]) => `<li class="${k === active ? 'is-on' : ''}"><span class="ap-ni">${svg(ic, 2)}</span>${lab}</li>`).join('')
  return `<div class="demo demo-ap" data-demo="${demo}"><div class="ap">
    <aside class="ap-side">
      <div class="ap-brand"><span class="ap-logo">${svg('qr', 2)}</span><b>Bukutamu</b></div>
      <div class="ap-event"><b>Sekar &amp; Bima</b><span>Sabtu, 12 Juni 2027</span></div>
      <ul class="ap-nav">${nav}</ul>
      <div class="ap-user"><span class="ap-av">AD</span><span><b>Admin Resepsi</b><i>Petugas meja</i></span></div>
    </aside>
    <section class="ap-main">
      <header class="ap-top"><div class="ap-tt"><b>${title}</b><span>${sub}</span></div><span class="ap-chip">${chip}</span></header>
      <div class="ap-body">${body}</div>
    </section></div></div>`
}
const stat = (ic, label, value, note, cls = '') => `<div class="st-card ${cls}"><span class="st-ic">${svg(ic, 2)}</span><span class="st-l">${label}</span><b class="st-v">${value}</b><i>${note}</i></div>`

/* 01 Dashboard */
function dDah() {
  const bars = [34, 52, 46, 78, 64, 92, 70, 58]
  const rows = [['RW', 'Rani Wijaya', 'Check-in · Meja 7', '09.12', 't1'], ['BP', 'Bagas Pratama', 'Souvenir diambil · Tote bag', '09.14', 't2'], ['SD', 'Sinta Dewi', 'Check-in · Meja 12', '09.17', 't3'], ['FN', 'Fajar Nugroho', 'Check-in · Meja 3', '09.21', 't1']]
  const body = `<div class="dsh-stats">
      ${stat('usercheck', 'Hadir', cnt(0, 96, 150, 1300), 'tamu · dari 128 undangan')}
      ${stat('clock', 'Belum hadir', cnt(0, 32, 270, 1300), 'tamu')}
      ${stat('gift', 'Souvenir', cnt(0, 84, 390, 1300), 'sudah diambil')}
    </div>
    <div class="dsh-mid">
      <div class="pn-card dsh-chart"><div class="pn-head"><b>Check-in per jam</b><span>Hari ini</span></div>
        <div class="dsh-bars">${bars.map((h, i) => `<i style="--h:${h}%;--d:${300 + i * 70}ms"><em>${String(8 + i).padStart(2, '0')}</em></i>`).join('')}</div></div>
      <div class="pn-card dsh-act"><div class="pn-head"><b>Aktivitas terkini</b><span class="pn-live"><i></i>Live</span></div>
        <ul>${rows.map((r, i) => `<li style="--d:${500 + i * 230}ms"><span class="pn-av ${r[4]}">${r[0]}</span><span class="pn-tx"><b>${r[1]}</b><i>${r[2]}</i></span><em>${r[3]}</em></li>`).join('')}</ul></div>
    </div>`
  return appFrame('dashboard', 'dashboard', 'Dashboard', 'Resepsi Sekar &amp; Bima · 12 Juni 2027', 'Hari-H', body)
}

/* 02 QR Code Check-in (ponsel) — memakai ulang bahasa visual .qs-* dari wireframe Fitur */
function dQr() {
  const row = (ini, name, meta, cls = '') => `<li class="${cls}"><span class="mr-av">${ini}</span><span class="mr-txt"><b>${name}</b><i>${meta}</i></span>${cls ? `<span class="qr-chk">${svg('check', 3)}</span>` : ''}</li>`
  return `<div class="demo demo-ph" data-demo="qr"><div class="ph">
    <header class="ph-head"><span class="ph-hl"><b>Check-in tamu</b><i>Resepsi Sekar &amp; Bima</i></span><span class="ph-tag">${svg('qr', 2)}</span></header>
    <div class="ph-body qr-body">
      <div class="qr-scan"><i class="qs-c tl"></i><i class="qs-c tr"></i><i class="qs-c bl"></i><i class="qs-c br"></i>
        <div class="qs-code">${qrArt()}</div><i class="qs-sweep"></i><span class="qs-ok">${svg('check', 3)}</span></div>
      <div class="qr-lh"><span class="qs-title">${svg('users', 2)}Buku tamu digital</span><span class="qr-count">3 tamu</span></div>
      <ul class="qr-list">${row('RW', 'Rani Wijaya', 'Check-in 09.12 · Meja 7', 'qr-new')}${row('BP', 'Bagas Pratama', 'Check-in 09.14 · Meja 3')}${row('SD', 'Sinta Dewi', 'Check-in 09.17 · Meja 12')}</ul>
      <p class="qs-note">${svg('check', 2.6)}Tercatat otomatis</p>
    </div></div></div>`
}

/* 03 Selfie Check-in (ponsel) */
function dSelfie() {
  return `<div class="demo demo-ph" data-demo="selfie"><div class="ph">
    <header class="ph-head"><span class="ph-hl"><b>Selfie Check-in</b><i>Kamera tamu di meja resepsi</i></span><span class="ph-tag">${svg('camera', 2)}</span></header>
    <div class="ph-body sf-body">
      <div class="sf-view"><div class="sf-art">${avatarArt(2)}</div>
        <i class="sf-c tl"></i><i class="sf-c tr"></i><i class="sf-c bl"></i><i class="sf-c br"></i>
        <span class="sf-flash"></span><span class="sf-live"><i></i>Kamera aktif</span></div>
      <div class="sf-shut"><span class="sf-ring"><i></i></span><span class="sf-hint">Tekan untuk memotret</span></div>
      <div class="sf-galh"><span>Galeri tamu</span><em>3 foto</em></div>
      <div class="sf-gal">
        <span class="sf-th t1">${avatarArt(1)}<i>09.14</i></span>
        <span class="sf-th t3">${avatarArt(3)}<i>09.17</i></span>
        <span class="sf-th sf-new t2">${avatarArt(2)}<i>09.21</i></span>
      </div>
      <p class="sf-note">${svg('check', 2.6)}Foto tersimpan di daftar hadir</p>
    </div></div></div>`
}

/* 04 Layar Sapa (TV) */
function dLayar() {
  const names = ['Rani Wijaya', 'Bagas Pratama', 'Sinta Dewi'], seats = ['7', '3', '12']
  return `<div class="demo demo-tv" data-demo="layar"><div class="tv">
    <div class="tv-top"><span class="tv-brand">Sekar <em>&amp;</em> Bima</span><span class="tv-date">Sabtu, 12 Juni 2027</span></div>
    <div class="tv-mid">
      <p class="tv-hi">Selamat datang,</p>
      <div class="tv-names">${names.map((n, i) => `<span class="tv-line tv-${i + 1}">${n}</span>`).join('')}</div>
      <div class="tv-seats">${seats.map((s, i) => `<span class="tv-seat tv-${i + 1}"><i>Meja</i><b>${s}</b><em>Silakan menuju meja Anda</em></span>`).join('')}</div>
    </div>
    <div class="tv-foot"><span class="tv-live"><i></i>Layar Sapa aktif</span><span>Resepsi · Gedung Graha Sekar</span></div>
  </div></div>`
}

/* 05 Souvenir Management (laptop) */
function dSouvenir() {
  const ok = t => `<span class="chip-ok">${svg('check', 2.6)}${t}</span>`
  const body = `<div class="sv-stats">
      ${stat('gift', 'Sudah diambil', cnt(84, 85, 2300, 500), 'souvenir tercatat')}
      ${stat('users', 'Sisa stok', cnt(44, 43, 2300, 500), 'dari 128 tamu')}
    </div>
    <div class="pn-card sv-card"><div class="pn-head"><b>Pengambilan souvenir</b><span>Meja penerima tamu</span></div>
      <table class="pn-table sv-table"><thead><tr><th>Tamu</th><th>Souvenir</th><th>Meja</th><th>Status</th></tr></thead><tbody>
        <tr><td>Bagas Pratama</td><td>Tote bag</td><td>3</td><td>${ok('Diambil 09.14')}</td></tr>
        <tr><td>Sinta Dewi</td><td>Mug keramik</td><td>12</td><td>${ok('Diambil 09.17')}</td></tr>
        <tr><td>Fajar Nugroho</td><td>Payung lipat</td><td>5</td><td>${ok('Diambil 09.21')}</td></tr>
        <tr class="sv-new"><td><b>Rani Wijaya</b></td><td>Tote bag</td><td>7</td><td><span class="sv-st"><span class="chip-wait">Belum diambil</span>${ok('Souvenir diambil')}</span></td></tr>
      </tbody></table></div>`
  return appFrame('souvenir', 'souvenir', 'Souvenir', 'Stok &amp; pengambilan souvenir tamu', 'Resepsi', body)
}

/* 06 Laporan Export (laptop) */
function dLaporan() {
  const rows = [['Rani Wijaya', '7', '09.12', 1], ['Bagas Pratama', '3', '09.14', 1], ['Sinta Dewi', '12', '09.17', 1], ['Fajar Nugroho', '5', '09.21', 1], ['Dewi Lestari', '9', '—', 0]]
  const file = (n, cls, ic, name) => `<span class="rp-file ${cls}"><i>${svg(ic, 2)}</i><span><b>${name}</b><em>${svg('check', 2.6)}file terunduh</em></span></span>`
  const body = `<div class="rp-grid">
      <div class="pn-card rp-card"><div class="pn-head"><b>Laporan kehadiran</b><span>Resepsi · 12 Juni 2027</span></div>
        <table class="pn-table rp-table"><thead><tr><th>Nama</th><th>Meja</th><th>Check-in</th><th>Status</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><span class="${r[3] ? 'chip-ok' : 'chip-wait'}">${r[3] ? 'Hadir' : 'Belum hadir'}</span></td></tr>`).join('')}
        </tbody></table></div>
      <div class="rp-side">
        <b class="pn-sh">Unduh laporan</b>
        <span class="rp-btn rp-b1">${svg('file', 2)}Unduh PDF</span>
        <span class="rp-btn rp-b2">${svg('sheet', 2)}Unduh Excel</span>
        <div class="rp-files">${file('pdf', 'rp-f1', 'file', 'Laporan_kehadiran.pdf')}${file('xls', 'rp-f2', 'sheet', 'Laporan_kehadiran.xlsx')}</div>
      </div>
    </div>`
  return appFrame('laporan', 'laporan', 'Laporan', 'Ekspor daftar hadir ke file siap pakai', 'Hari-H', body)
}

/* 07 Doorprize (laptop). Markup dasar = keadaan pemenang; JS mengganti nama saat mengundi. */
function dDoorprize() {
  const body = `<div class="dz-wrap">
      <div class="dz-card is-win" data-dz data-winner="Rani Wijaya">
        <span class="dz-kick"><i class="dz-k1">${svg('ticket', 2)}Mengundi doorprize…</i><i class="dz-k2">${svg('ticket', 2)}Pemenang doorprize</i></span>
        <b class="dz-name">Rani Wijaya</b>
        <div class="dz-win"><span class="dz-chip">${svg('check', 2.6)}Pemenang</span><span class="dz-prize">Hadiah 1 · Tote bag eksklusif</span></div>
        <i class="dz-tick t1"></i><i class="dz-tick t2"></i>
      </div>
      <aside class="dz-side">
        <b class="pn-sh">Daftar hadiah</b>
        <ul>
          <li class="is-on"><span class="dz-n">1</span><span><b>Tote bag eksklusif</b><i>Sedang diundi</i></span></li>
          <li><span class="dz-n">2</span><span><b>Mug keramik</b><i>Menunggu</i></span></li>
          <li><span class="dz-n">3</span><span><b>Payung lipat</b><i>Menunggu</i></span></li>
        </ul>
        <p class="dz-pool">${svg('users', 2)}Peserta: <b>96 tamu hadir</b></p>
      </aside>
    </div>`
  return appFrame('doorprize', 'doorprize', 'Doorprize', 'Undian dari tamu yang hadir', 'Sesi 1', body)
}

/* 08 WhatsApp Official (ponsel tamu) — undangan masuk dari akun resmi Diamengundang, chat generik tanpa merek WhatsApp.
   Keadaan dasar = akhir: bubble terlihat, centang ganda "Dibaca". JS mengganti nama + tautan tamu tiap giliran. */
function dWa() {
  const g = WA_GUESTS[0]
  return `<div class="demo demo-ph" data-demo="wa"><div class="ph wa-ph">
    <header class="ph-head wa-head"><span class="wa-av">d.</span><span class="wa-hx"><b>Diamengundang Official</b><i>${svg('check', 3)}Akun resmi</i></span></header>
    <div class="wa-chat">
      <p class="wa-sys">Diamengundang Official kini menjadi kontak</p>
      <div class="wa-typing"><i></i><i></i><i></i></div>
      <div class="wa-bubble">
        <div class="wa-cover"><i class="wc-a"></i><i class="wc-b"></i><i class="wc-c"></i><span class="wa-mono">S <em>&amp;</em> B</span><em class="wa-wed">The Wedding of</em></div>
        <div class="wa-copy">
          <p class="wa-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p class="wa-name" data-wa-name>${g.name}</p>
          <p class="wa-txt">Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di pernikahan Sekar &amp; Bima.</p>
          <div class="wa-ev"><span>${svg('clock', 2)}Sabtu, 12 Juni 2027 · 09.00 WIB</span><span>${svg('users', 2)}Gedung Graha Sekar</span></div>
          <span class="wa-link">${svg('link', 2)}<em data-wa-link>diamengundang.id/sekar-bima/${g.slug}</em></span>
        </div>
        <div class="wa-meta"><em>09.41</em><span class="wa-tk wa-sent">${svg('check', 2.4)}Terkirim</span><span class="wa-tk wa-read">${svg('checkcheck', 2.4)}Dibaca</span></div>
      </div>
      <div class="wa-reply"><span>Tulis balasan…</span><i>${svg('send', 2)}</i></div>
    </div></div></div>`
}

/* 09 Table Management (laptop) — deret kartu meja horizontal; 3 kartu terlihat penuh, sisanya diisyaratkan hint geser.
   Keadaan dasar = akhir: baris Fajar sudah masuk Meja 1 (7/10), Sinta di Meja 12 sudah check-in. */
function dTable() {
  const cat = c => `<em class="tc-cat${c === 'VIP' ? ' is-vip' : ''}">${c}</em>`
  const row = (name, c, st, pax, cls = '') => `<li class="tc-g${cls ? ' ' + cls : ''}"><b>${name}</b><span class="tc-m">${cat(c)}<i class="tc-st${st === 'Hadir' ? ' is-in' : ''}">${st === 'Hadir' ? (cls === 'tc-just' ? `<span class="tc-chk">${svg('check', 3)}</span>` : svg('check', 3)) : ''}${st}</i><em class="tc-pax">${pax} pax</em></span></li>`
  const partner = who => `<li class="tc-p"><i>${svg('users', 2)}</i><span><b>Partner ${who}</b><em>tamu yang akan dibawa</em></span></li>`
  const card = o => `<article class="tc-card${o.cls ? ' ' + o.cls : ''}" style="--w:${o.w}">
      <div class="tc-top"><b class="tc-name">${o.name}</b>${o.pill || ''}</div>
      <div class="tc-count"><span class="tc-frac"><b>${o.cnt}</b>/${o.cap}</span><em>${o.pct}% terisi</em></div>
      <span class="tc-bar"><i></i></span>
      <ul class="tc-list">${o.rows}${partner(o.partner)}</ul>
      <span class="tc-btn">Tempatkan</span>
    </article>`
  const c1 = card({ name: 'Meja 1 · Keluarga', cls: 'is-target', w: .7, cap: 10, cnt: cnt(6, 7, 2300, 500), pct: cnt(60, 70, 2300, 500), partner: 'Rani',
    pill: `<span class="tc-pill"><span data-cnt data-from="5" data-to="6" data-delay="2300" data-dur="500">6</span>&nbsp;check-in</span>`,
    rows: [row('Rani Wijaya', 'VIP', 'Hadir', 2), row('Bagas Pratama', 'Reguler', 'Hadir', 2), row('Dewi Lestari', 'Reguler', 'Belum konfirmasi', 1), row('Fajar Nugroho', 'Reguler', 'Akan hadir', 2, 'tc-new')].join('') })
  const c2 = card({ name: 'Meja 12 · VIP', cls: 'tc-alt', w: .6, cap: 5, cnt: 3, pct: 60, partner: 'Sinta', pill: `<span class="tc-pill">2 check-in</span>`,
    rows: [row('Sinta Dewi', 'VIP', 'Hadir', 2, 'tc-just'), row('Yusuf Hidayat', 'VIP', 'Hadir', 1), row('Maya Kartika', 'VIP', 'Belum konfirmasi', 2)].join('') })
  const c3 = card({ name: 'VIP 1', cls: 'tc-alt', w: .5, cap: 4, cnt: 2, pct: 50, partner: 'Dimas',
    rows: [row('Dimas Prakoso', 'VIP', 'Hadir', 2), row('Nadia Putri', 'VIP', 'Akan hadir', 1), row('Rizky Ramadhan', 'VIP', 'Belum konfirmasi', 2)].join('') })
  const c4 = card({ name: 'Meja 2 · Umum', cls: 'tc-alt', w: .4, cap: 8, cnt: 3, pct: 38, partner: 'Andi',
    rows: [row('Andi Saputra', 'Reguler', 'Hadir', 2), row('Putri Ayu', 'Reguler', 'Akan hadir', 1), row('Bayu Setiawan', 'Reguler', 'Belum konfirmasi', 2)].join('') })
  const body = `<div class="tc-wrap">
      <div class="tc-scroll">${c1}${c2}${c3}${c4}</div>
      <p class="tc-hint"><span class="tc-track"><i></i></span>Geser untuk meja lain${svg('arrow', 2.2)}</p>
    </div>`
  return appFrame('table', 'table', 'Meja', 'Kartu meja, tamu duduk &amp; check-in', '12 meja', body)
}

/* 10 Portal Usher (ponsel) */
function dUsher() {
  return `<div class="demo demo-ph" data-demo="usher"><div class="ph">
    <header class="ph-head"><span class="ph-hl"><b>Portal Usher</b><i>Resepsi Sekar &amp; Bima</i></span><span class="ph-tag">${svg('usercheck', 2)}</span></header>
    <div class="ph-body us-body">
      <div class="us-search">${svg('search', 2.1)}<span class="us-type">Rani Wijaya</span><i class="us-caret"></i><em class="us-chip">Cari</em></div>
      <div class="us-stack">
        <div class="us-wait"><i></i><i></i></div>
        <div class="us-card">
          <div class="us-top"><span class="pn-av t1 us-av">RW</span><span class="pn-tx"><b>Rani Wijaya</b><i>Tamu undangan · 2 orang</i></span></div>
          <div class="us-seatbox">
            <p class="us-help">Tekan Check-in untuk mencatat kehadiran.</p>
            <div class="us-seat"><span>Nomor meja</span><b>Meja 7</b></div>
          </div>
        </div>
      </div>
      <div class="us-act"><span class="us-btn">Check-in</span><div class="us-done">${svg('check', 2.8)}<span><b>Check-in berhasil</b><i>09.12 · tercatat di daftar hadir</i></span></div></div>
      <div class="us-recent">
        <div class="us-rh"><b>Check-in terbaru</b><em>3 tamu</em></div>
        <ul>
          <li><span>Bagas Pratama</span><i>Meja 3 · 09.14</i><em>${svg('check', 3)}</em></li>
          <li><span>Sinta Dewi</span><i>Meja 12 · 09.17</i><em>${svg('check', 3)}</em></li>
          <li><span>Fajar Nugroho</span><i>Meja 3 · 09.21</i><em>${svg('check', 3)}</em></li>
        </ul>
      </div>
      <p class="sf-note">${svg('usercheck', 2.4)}Khusus petugas di lokasi</p>
    </div></div></div>`
}

const DEMO = { dashboard: dDah, qr: dQr, selfie: dSelfie, layar: dLayar, souvenir: dSouvenir, laporan: dLaporan, doorprize: dDoorprize, wa: dWa, table: dTable, usher: dUsher }
const DZ_NAMES = ['Rani Wijaya', 'Bagas Pratama', 'Sinta Dewi', 'Fajar Nugroho', 'Dewi Lestari']

/* Bingkai perangkat: laptop (layar 16:10), TV (16:9 + penyangga), ponsel (9:17,5). */
function devWrap(device, inner) {
  if (device === 'phone') return `<div class="dev dev-phone"><div class="dev-bezel"><div class="dev-pscr"><i class="dev-notch"></i>${inner}</div></div></div>`
  if (device === 'tv') return `<div class="dev dev-tv"><div class="dev-bezel"><div class="dev-scr dev-tvs">${inner}</div></div><i class="dev-neck"></i><i class="dev-foot"></i></div>`
  return `<div class="dev dev-laptop"><div class="dev-bezel"><div class="dev-scr">${inner}</div></div><i class="dev-base"></i></div>`
}
function demoHTML(i) {
  const f = FEATURES[i]
  return `<div class="demo-wrap dev-${f.device}" data-device="${f.device}">${devWrap(f.device, DEMO[f.key]())}</div>`
}
