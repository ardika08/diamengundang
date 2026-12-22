/* Wireframe Section "Fitur Undangan Website" — data fitur, ikon Lucide (inline), dan potongan mini-UI.
   Semua nama tamu, nama gedung, nomor rekening, dan tanggal adalah placeholder buatan (bukan data asli).
   Fitur diambil dari nama yang sudah ada di proyek: diagram hub, floating label hero, dan theme features. */

const IC = {
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  calendar: '<path d="M16 2v3"/><path d="M17 15.5v1.7l1 .625"/><path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935"/><path d="M3 9h9.873"/><path d="M8 2v3"/><circle cx="17" cy="17" r="5"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  music: '<circle cx="8" cy="18" r="4"/><path d="M12 18V2l7 4"/>',
  images: '<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8.62 9.8A2.25 2.25 0 1 1 12 6.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z"/>',
  gift: '<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 4.8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>',
  shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>',
  send: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/><path d="M20.7 3.3 9.34 14.66"/>',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  radio: '<path d="M16.247 7.761a6 6 0 0 1 0 8.478"/><path d="M19.075 4.933a10 10 0 0 1 0 14.134"/><path d="M4.925 19.067a10 10 0 0 1 0-14.134"/><path d="M7.753 16.239a6 6 0 0 1 0-8.478"/><circle cx="12" cy="12" r="2"/>',
  notebook: '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  play: '<path d="M6 4.8v14.4L19.2 12z" fill="currentColor" stroke="none"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
}
const svg = (n, sw = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`

/* Header section (statis di kode, sama untuk kedua varian) */
const COPY = {
  eyebrow: 'Fitur',
  h2: 'Semua yang tamu butuhkan, dalam satu tautan.',
  lead: 'Kirim undangan lewat WhatsApp, terima RSVP dan ucapan, tampilkan lokasi, countdown, hingga QR check-in. Fitur tiap tema tercantum di detail tema.',
}

/* Urutan = urutan tampil default. `key` adalah kunci fitur yang dikenal kode (dipakai untuk mini-UI). */
const FEATURES = [
  { key: 'rsvp', icon: 'heart', title: 'RSVP & Ucapan', desc: 'Tamu konfirmasi hadir atau berhalangan, lalu menulis ucapan. Rekap kehadiran tersimpan otomatis.' },
  { key: 'countdown', icon: 'calendar', title: 'Countdown Timer', desc: 'Hitung mundur menuju hari acara, lengkap dengan tanggal dan jam akad.' },
  { key: 'qr', icon: 'qr', title: 'QR Check-in', desc: 'Scan QR di pintu masuk, nama tamu langsung tercatat di buku tamu digital.' },
  // (deskripsi tile besar boleh 2 baris; tile ikon dijaga ≤ 2 baris di desktop 1280px)
  { key: 'maps', icon: 'pin', title: 'Google Maps', desc: 'Lokasi acara yang bisa langsung dibuka tamu di peta.' },
  { key: 'musik', icon: 'music', title: 'Musik', desc: 'Musik latar yang menemani tamu saat membuka undangan.' },
  { key: 'galeri', icon: 'images', title: 'Photo Gallery', desc: 'Galeri foto tanpa batas untuk menampilkan momen berdua.' },
  { key: 'love', icon: 'book', title: 'Love Story', desc: 'Cerita singkat perjalanan kalian, ditampilkan berurutan.' },
  { key: 'gift', icon: 'gift', title: 'Wedding Gift', desc: 'Amplop digital untuk tamu yang ingin mengirim hadiah.' },
  { key: 'dresscode', icon: 'shirt', title: 'Dresscode', desc: 'Panduan busana dan palet warna untuk tamu yang hadir.' },
  { key: 'wa', icon: 'send', title: 'Kirim via WhatsApp', desc: 'Satu tautan undangan untuk semua tamu, dibagikan lewat WhatsApp.' },
  { key: 'live', icon: 'radio', title: 'Live Streaming', desc: 'Siaran langsung acara untuk kerabat yang tidak bisa hadir.' },
  { key: 'bukutamu', icon: 'notebook', title: 'Buku Tamu Digital', desc: 'Daftar hadir dan pesan tamu tersimpan rapi di satu tempat.' },
]

/* Mini-UI hanya untuk fitur dengan kunci yang dikenal kode (rsvp, countdown, qr). */
const MINI_KEYS = ['rsvp', 'countdown', 'qr']

const WISHES = [
  ['SD', 'Sinta Dewi', 'Selamat menempuh hidup baru!', 'Hadir', 1],
  ['BP', 'Bagas Pratama', 'Semoga lancar sampai hari H.', 'Hadir', 1],
  ['RW', 'Rani Wijaya', 'InsyaAllah hadir, selamat ya!', 'Hadir', 1],
  ['DL', 'Dewi Lestari', 'Maaf, belum bisa hadir.', 'Berhalangan', 0],
  ['FN', 'Fajar Nugroho', 'Bahagia selalu untuk kalian.', 'Hadir', 1],
]
const CD_TARGET = Date.UTC(2027, 5, 12, 2, 0, 0) // Sabtu, 12 Juni 2027 09.00 WIB
const CD_FINAL = [126, 8, 42, 15] // keadaan akhir statis (reduced motion / tanpa JS): 126 hari 08:42:15
const CD_UNITS = [['d', 'Hari'], ['h', 'Jam'], ['m', 'Menit'], ['s', 'Detik']]

function cdParts(now) {
  const diff = Math.max(0, CD_TARGET - now)
  const s = Math.floor(diff / 1000)
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]
}

function miniRsvp(final = false) {
  const rows = WISHES.map(([ini, name, text, chip, ok]) =>
    `<li class="mr-row"><span class="mr-av${ok ? '' : ' off'}">${ini}</span><span class="mr-txt"><b>${name}</b><i>${text}</i></span><span class="mr-chip${ok ? '' : ' off'}">${chip}</span></li>`).join('')
  return `<div class="mini mini-rsvp" aria-hidden="true" data-mini="rsvp" data-step="${final ? 2 : 0}">
    <div class="mr-head"><span class="mr-title">${svg('heart', 2)}Ucapan tamu</span><span class="mr-count"><i class="mr-dot"></i>Hadir <b data-count>${final ? 129 : 128}</b></span></div>
    <div class="mr-view"><ul class="mr-track" data-track>${rows}</ul></div>
  </div>`
}

function miniCountdown(final = false) {
  const cells = CD_UNITS.map(([k, lab], i) =>
    `<div class="cd-cell"><b data-cd="${k}">${String(CD_FINAL[i]).padStart(2, '0')}</b><span>${lab}</span></div>`).join('')
  return `<div class="mini mini-cd" aria-hidden="true" data-mini="countdown">
    <div class="cd-grid">${cells}</div>
    <p class="cd-date">${svg('calendar', 2)}Sabtu, 12 Juni 2027 · 09.00 WIB</p>
  </div>`
}

function miniMaps() {
  return `<div class="mini mini-maps" aria-hidden="true">
    <div class="map">
      <svg class="map-art" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="160" fill="#EDF1F6"/>
        <g fill="#E2E8F0"><rect x="14" y="12" width="74" height="42" rx="6"/><rect x="104" y="8" width="58" height="30" rx="6"/><rect x="250" y="10" width="90" height="38" rx="6"/><rect x="20" y="92" width="62" height="52" rx="6"/><rect x="150" y="100" width="80" height="48" rx="6"/><rect x="252" y="98" width="86" height="54" rx="6"/><rect x="250" y="56" width="42" height="22" rx="6"/><rect x="104" y="58" width="46" height="26" rx="6"/></g>
        <g fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"><path d="M-10 72 C60 66 110 82 180 74 S300 62 372 70"/><path d="M138 -10 C132 40 150 100 140 170"/></g>
        <g fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"><path d="M-10 36 C70 30 96 40 138 34"/><path d="M240 -10 C236 40 246 120 240 170"/><path d="M-10 118 C60 112 100 122 140 116"/><path d="M140 88 C200 84 280 92 372 86"/></g>
        <path d="M22 142 C60 120 92 112 122 98 S160 82 190 76" fill="none" stroke="#005EFF" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 8"/>
      </svg>
      <span class="map-pin"><i class="pin-ring"></i>${svg('pin', 2)}</span>
      <span class="map-label"><b>Akad &amp; Resepsi</b>Gedung Graha Sekar</span>
    </div>
  </div>`
}

/* QR Check-in (fitur andalan): QR dipindai → centang → nama tamu tercatat. Loop CSS 4,4 dtk; nama berganti
   tiap putaran lewat event animationiteration (app.js). Gaya dasar = keadaan akhir "tercatat". */
const GUESTS = [['RW', 'Rani Wijaya', '09.12'], ['BP', 'Bagas Pratama', '09.14'], ['SD', 'Sinta Dewi', '09.17']]
function miniQr() {
  const [ini, name, time] = GUESTS[0]
  return `<div class="mini mini-qr" aria-hidden="true" data-mini="qr" data-guest="0">
    <div class="qs-scan"><i class="qs-c tl"></i><i class="qs-c tr"></i><i class="qs-c bl"></i><i class="qs-c br"></i>
      <div class="qs-code">${qrArt()}</div><i class="qs-sweep"></i><span class="qs-ok">${svg('check', 3)}</span></div>
    <div class="qs-side">
      <span class="qs-title">${svg('notebook', 2)}Buku tamu digital</span>
      <div class="qs-stack">
        <div class="qs-wait"><b>Memindai…</b><i></i><i></i></div>
        <div class="qs-guest"><span class="mr-av" data-ini>${ini}</span><span class="mr-txt"><b data-name>${name}</b><i>Check-in <span data-time>${time}</span></i></span></div>
      </div>
      <span class="qs-note">${svg('check', 2.6)}Tercatat otomatis</span>
    </div>
  </div>`
}

const MINI = { rsvp: miniRsvp, countdown: miniCountdown, qr: miniQr }
const isLarge = f => MINI_KEYS.includes(f.key)

/* Pratinjau ponsel untuk Varian B (satu per fitur; kunci tak dikenal memakai pratinjau generik). */
/* QR tiruan 21×21 (dekoratif, tidak bisa dipindai): 3 pola sudut + modul deterministik. */
function qrArt() {
  const finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7)
  let cells = ''
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (!finder(x, y) && Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < .48) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`
  const eye = (x, y) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`
  return `<svg class="qr-art" viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true"><g fill="#111318">${cells}${eye(0, 0)}${eye(14, 0)}${eye(0, 14)}</g></svg>`
}
function phonePreview(key) {
  switch (key) {
    case 'rsvp': return `<p class="ph-kicker">Konfirmasi kehadiran</p>${miniRsvp()}<div class="ph-compose"><span>Tulis ucapan…</span><b>Kirim</b></div><p class="ph-note">Tamu memilih Hadir / Berhalangan lalu menulis ucapan.</p>`
    case 'countdown': return `<p class="ph-kicker">Menuju hari acara</p><div class="ph-names">Sekar <em>&amp;</em> Bima</div>${miniCountdown()}<p class="ph-note">Angka berjalan mundur sampai hari acara.</p>`
    case 'maps': return `<p class="ph-kicker">Lokasi acara</p>${miniMaps()}<div class="ph-loc"><b>Gedung Graha Sekar</b><span>Jl. Contoh No. 12, Bandung</span><span class="ph-btn">${svg('pin', 2)}Buka Google Maps</span></div>`
    case 'musik': return `<p class="ph-kicker">Musik latar</p><div class="ph-player"><span class="ph-art">${svg('music', 2)}</span><span class="ph-ptxt"><b>Lagu pilihan kami</b><i>Diputar saat undangan dibuka</i></span></div><div class="ph-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="ph-note">Tombol putar/jeda ada di pojok undangan.</p>`
    case 'galeri': return `<p class="ph-kicker">Photo gallery</p><div class="ph-gal"><i class="g1">${svg('images', 2)}</i><i class="g2">${svg('images', 2)}</i><i class="g3">${svg('images', 2)}</i><i class="g4">${svg('images', 2)}</i></div><p class="ph-note">Foto tampil dalam grid dan bisa digeser.</p>`
    case 'love': return `<p class="ph-kicker">Love story</p><ol class="ph-story"><li><b>2019</b><span>Pertama bertemu di kampus.</span></li><li><b>2023</b><span>Lamaran di rumah keluarga.</span></li><li><b>2027</b><span>Menikah, 12 Juni.</span></li></ol><p class="ph-note">Tiap momen punya foto dan cerita singkat.</p>`
    case 'gift': return `<p class="ph-kicker">Wedding gift</p><div class="ph-gift"><span class="ph-bank">BCA</span><span class="ph-rek"><b>1234567890</b><i>a.n. Sekar Ayu</i></span><span class="ph-copy">${svg('copy', 2)}Salin</span></div><div class="ph-gift"><span class="ph-bank">DANA</span><span class="ph-rek"><b>0812-0000-0000</b><i>a.n. Bima Prakoso</i></span><span class="ph-copy">${svg('copy', 2)}Salin</span></div><p class="ph-note">Nomor rekening contoh; diisi pengantin di CMS.</p>`
    case 'dresscode': return `<p class="ph-kicker">Dresscode</p><div class="ph-swatches"><span><i style="background:#EFE6DA"></i>Krem</span><span><i style="background:#C9D6C3"></i>Sage</span><span><i style="background:#2F3E55"></i>Navy</span></div><p class="ph-note">Tamu tahu palet warna yang cocok dengan tema.</p>`
    case 'wa': return `<p class="ph-kicker">Kirim via WhatsApp</p><div class="ph-chat"><div class="ph-bubble"><span class="ph-link"><i>${svg('heart', 2)}</i><span><b>Undangan Sekar &amp; Bima</b><em>diamengundang.id/sekar-bima</em></span></span><span class="ph-btxt">Tanpa mengunduh aplikasi, cukup buka tautan.</span><span class="ph-time">09.41 ${svg('check', 2.4)}</span></div></div><p class="ph-note">Satu tautan yang sama untuk semua tamu.</p>`
    case 'qr': return `<p class="ph-kicker">QR check-in</p><div class="ph-qr">${qrArt()}<span class="ph-scan">${svg('qr', 2)}</span></div><p class="ph-note">Tamu memindai QR di pintu masuk; kehadiran tercatat.</p>`
    case 'live': return `<p class="ph-kicker">Live streaming</p><div class="ph-live"><span class="ph-liveplay">${svg('play', 0)}</span><span class="ph-livedot"><i></i>Live · 19.00 WIB</span></div><p class="ph-note">Tautan siaran langsung untuk kerabat yang jauh.</p>`
    case 'bukutamu': return `<p class="ph-kicker">Buku tamu digital</p><ul class="ph-book"><li><b>Rani Wijaya</b><span>Datang · 09.12</span></li><li><b>Bagas Pratama</b><span>Datang · 09.18</span></li><li><b>Sinta Dewi</b><span>Datang · 09.24</span></li></ul><p class="ph-note">Daftar tamu yang sudah check-in di lokasi.</p>`
    default: return `<p class="ph-kicker">Fitur</p><div class="ph-generic">${svg('heart', 2)}<b>Pratinjau fitur</b><span>Fitur ini belum punya pratinjau khusus.</span></div>`
  }
}
