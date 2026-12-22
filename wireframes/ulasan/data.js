/* Wireframe Section "Ulasan Google" — copy header, data ulasan PLACEHOLDER, ringkasan rating contoh, ikon.
   PENTING: semua nama, kota, teks, angka (4,9 · 120+ ulasan · distribusi bintang) adalah CONTOH buatan.
   Di produksi angka & ulasan berasal dari Google Business Profile (Places API) atau kurasi CMS. */

const COPY = {
  eyebrow: 'Ulasan Google',
  h2: 'Cerita dari pasangan yang sudah memakai Diamengundang.',
  lead: 'Baca pengalaman pasangan yang mengirim undangan lewat Diamengundang dan memakai Bukutamu Digital di hari-H — ditulis langsung di Google Maps.',
  pillAria: 'Rating Google Maps contoh: 4,9 dari 5, dari 120 lebih ulasan. Membuka Google Maps di tab baru.',
  note: 'Contoh ulasan — nama, teks, dan angka adalah placeholder.',
  ctaMaps: 'Lihat semua ulasan di Google Maps',
  ctaMapsShort: 'Lihat di Google Maps',
  ctaWrite: 'Tulis ulasan',
  attribution: 'Dari Google Maps',
  more: 'Baca selengkapnya',
  moreAria: 'Baca ulasan lengkap',
  reviewLink: 'Baca di Google Maps',
  service: { web: 'Undangan Website', guest: 'Bukutamu Digital' },
}

/* Ringkasan profil — PLACEHOLDER. Produksi: Place Details → rating, user_ratings_total.
   distribution = jumlah ulasan per bintang 5→1 (untuk bar chart). */
const META = {
  example: true,
  average: 4.9,
  total: 120,
  totalLabel: '120+',
  distribution: [110, 7, 2, 1, 0],
  placeUrl: 'https://www.google.com/maps',
  writeUrl: 'https://www.google.com/maps',
}

/* 10 ulasan placeholder (API Google maks. 5; CMS kurasi maks. 10).
   photo: 'assets/avatar-N.svg' bila ada foto profil; null → avatar inisial.
   text sengaja bervariasi: pendek, sedang, dan 2 teks panjang untuk uji clamp. */
const REVIEWS = [
  {
    id: 'r1', name: 'Rani & Dimas', city: 'Yogyakarta', time: '2 bulan lalu', rating: 5,
    service: 'web', photo: 'assets/avatar-1.svg', featured: true,
    text: 'Undangannya rapi dan enak dibaca di ponsel, jadi tamu tidak perlu bertanya ulang soal lokasi atau jadwal. Waktu hari-H, semuanya terasa lebih tenang karena tamu sudah tahu harus ke mana.',
    url: META.placeUrl,
  },
  {
    id: 'r2', name: 'Sinta Maharani', city: 'Bandung', time: '3 minggu lalu', rating: 5,
    service: 'guest', photo: null,
    text: 'Buku tamunya bikin meja registrasi tidak menumpuk. Tamu tinggal pindai QR, hadirnya langsung tercatat, dan kami bisa lihat siapa yang belum datang tanpa bolak-balik cek daftar.',
    url: META.placeUrl,
  },
  {
    id: 'r3', name: 'Fajar & Alya', city: 'Surabaya', time: '2 bulan lalu', rating: 5,
    service: 'web', photo: 'assets/avatar-2.svg',
    text: 'Tema yang kami pilih sesuai dengan suasana acara. Proses menyusun nama tamu dan mengirim tautannya juga cepat, tidak perlu kirim satu per satu secara manual.',
    url: META.placeUrl,
  },
  {
    id: 'r4', name: 'Bayu Laksmana', city: 'Semarang', time: '5 bulan lalu', rating: 4,
    service: 'web', photo: null,
    text: 'Awalnya saya ragu karena ingin undangan yang tetap terasa personal meskipun dikirim lewat tautan digital. Ternyata semua yang kami butuhkan sudah ada: nama tamu bisa dipersonalisasi, lagu latar berjalan mulus, dan galeri foto kami tampil jelas tanpa membuat halaman berat dibuka. Yang paling membantu justru fitur RSVP, karena jawaban tamu langsung terangkum sehingga kami tidak perlu mencatat ulang di buku terpisah. Saya sempat minta bantuan saat mengatur urutan acara, dan dibalas dengan sabar sampai selesai. Kalau ada masukan, mungkin pilihan variasi desain amplop digital bisa ditambah, tapi secara keseluruhan pengalaman kami menyenangkan dan saya akan merekomendasikan ini ke teman yang sedang menyiapkan pernikahan.',
    url: META.placeUrl,
  },
  {
    id: 'r5', name: 'Nadia & Reza', city: 'Makassar', time: '1 bulan lalu', rating: 5,
    service: 'guest', photo: 'assets/avatar-3.svg',
    text: 'Souvenir dan absensi jadi satu alur. Panitia tidak perlu membawa banyak berkas, cukup buka laporan di laptop dan semuanya sudah terlihat.',
    url: META.placeUrl,
  },
  {
    id: 'r6', name: 'Intan Permatasari', city: 'Denpasar', time: '4 bulan lalu', rating: 5,
    service: 'web', photo: 'assets/avatar-2.svg',
    text: 'Kami menyiapkan undangan hanya dalam beberapa malam setelah pulang kerja. Pilihan temanya banyak, tinggal sesuaikan warna dan foto, lalu tautannya bisa langsung dibagikan ke grup keluarga. Beberapa kerabat yang kurang terbiasa dengan teknologi tetap bisa membukanya tanpa kesulitan, termasuk saat membuka lokasi acara lewat peta yang sudah tertaut di undangan.',
    url: META.placeUrl,
  },
  {
    id: 'r7', name: 'Hendra & Putri', city: 'Malang', time: '6 bulan lalu', rating: 5,
    service: 'guest', photo: null,
    text: 'Layar sapa di pintu masuk disukai tamu karena nama mereka muncul saat datang. Anak-anak sampai ikut mengantre untuk melihat namanya tampil.',
    url: META.placeUrl,
  },
  {
    id: 'r8', name: 'Larasati Kusuma', city: 'Solo', time: '3 bulan lalu', rating: 5,
    service: 'web', photo: 'assets/avatar-1.svg',
    text: 'Ucapan dari tamu yang masuk lewat undangan otomatis tersimpan jadi satu, jadi kami bisa membacanya lagi kapan pun tanpa takut chat tenggelam.',
    url: META.placeUrl,
  },
  {
    id: 'r9', name: 'Yoga & Mela', city: 'Bekasi', time: '7 bulan lalu', rating: 5,
    service: 'web', photo: 'assets/avatar-3.svg',
    text: 'Harga dan fiturnya masuk akal untuk kebutuhan kami yang sederhana. Yang penting undangan tampil bagus di semua ponsel dan tamu bisa konfirmasi kehadiran dengan satu ketukan.',
    url: META.placeUrl,
  },
  {
    id: 'r10', name: 'Dinda & Arif', city: 'Medan', time: '8 bulan lalu', rating: 5,
    service: 'guest', photo: null,
    text: 'Laporan kehadiran dan souvenir langsung jadi setelah acara, jadi pembagian tugas panitia lebih ringan. Terima kasih sudah membantu kami di hari yang sibuk.',
    url: META.placeUrl,
  },
]

/* Ikon garis 24px (gaya Lucide), inline agar wireframe tetap satu folder. */
const IC = {
  star: '<path d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.12 4.9a.5.5 0 0 0 .42.3l5.3.46a.56.56 0 0 1 .32.98l-4.02 3.48a.5.5 0 0 0-.16.5l1.2 5.18a.56.56 0 0 1-.83.6l-4.56-2.76a.5.5 0 0 0-.52 0l-4.56 2.76a.56.56 0 0 1-.83-.6l1.2-5.18a.5.5 0 0 0-.16-.5L3.32 10.14a.56.56 0 0 1 .32-.98l5.3-.46a.5.5 0 0 0 .42-.3z"/>',
  arrowUp: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 0-3 3L7 13l-1 5 5-1 6.5-6.5a2.12 2.12 0 0 0 0-3Z"/>',
  quote: '<path d="M10 11H6a1 1 0 0 1-1-1V7a3 3 0 0 1 3-3"/><path d="M10 11c0 4-1.5 6.5-4.5 8"/><path d="M19 11h-4a1 1 0 0 1-1-1V7a3 3 0 0 1 3-3"/><path d="M19 11c0 4-1.5 6.5-4.5 8"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
}
const svg = (n, sw = 1.9, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`
const nn = i => String(i + 1).padStart(2, '0')
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const fmt1 = n => n.toFixed(1).replace('.', ',')

/* Inisial avatar: 1–2 huruf dari kata pertama tiap nama (abaikan "&"). */
function initials(name) {
  const w = name.split(/\s+/).filter(x => x !== '&')
  return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase()
}

/* Bintang 2 lapis (abu + emas terpotong sesuai rating). Tanpa label → dekoratif; dengan label → role="img".
   Untuk rating bulat (ulasan), lapisan emas bisa 100% (tanpa potongan) agar tidak ada celah sub-piksel. */
function starsHTML(rating, size = 'sm', label = '') {
  const full = rating >= 5
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100))
  const one = svg('star', 1.6)
  const row = n => `<span class="ul-stars-row ${n}">${one.repeat(5)}</span>`
  const a11y = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'
  const on = full
    ? `<span class="ul-stars-on is-full">${row('on')}</span>`
    : `<span class="ul-stars-on" style="width:${pct.toFixed(2)}%">${row('on')}</span>`
  return `<span class="ul-stars is-${size}"${a11y}>${row('off')}${on}</span>`
}

/* Penanda "G" netral (bukan aset logo resmi Google). Ukuran: sm | lg */
function gMark(size = 'sm') {
  return `<span class="ul-g ${size}" aria-hidden="true">G</span>`
}

/* Avatar: foto (SVG netral) bila ada, selain itu inisial. Dekoratif; nama sudah tertulis di sebelahnya. */
function avatarHTML(r, size = '') {
  const cls = `ulc-av${size ? ' ' + size : ''}`
  return r.photo
    ? `<span class="${cls} has-img" aria-hidden="true"><img src="${r.photo}" alt="" width="48" height="48" loading="lazy"></span>`
    : `<span class="${cls} is-ini" aria-hidden="true">${esc(initials(r.name))}</span>`
}

function serviceTag(r) {
  if (!r.service) return ''
  return `<span class="ulc-tag">${esc(COPY.service[r.service])}</span>`
}

function reviewCount(n) { return REVIEWS.slice(0, n) }

/* Distribusi bintang placeholder → persen (total = jumlah baris). */
function distRows() {
  const max = Math.max(1, META.total)
  return META.distribution.map((c, i) => {
    const pct = (c / max) * 100
    return { star: 5 - i, count: c, pct, label: fmt1(pct) + '%' }
  })
}
