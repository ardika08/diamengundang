/* Wireframe Katalog Tema — placeholder data (invented names, couples, prices, slugs; replace with CMS). */
const CATS = [
  { id: 'aesthetic', label: 'Aesthetic' },
  { id: 'platinum', label: 'Platinum' },
  { id: 'exclusive', label: 'Exclusive' },
]

/* Grid per breakpoint: columns, initial batch, "Muat lebih banyak" increment (1–2 rows). */
const CFG = {
  desktop: { initial: 8, step: 4, cols: 4 },
  tablet: { initial: 6, step: 3, cols: 3 },
  mobile: { initial: 6, step: 4, cols: 2 },
}

/* Cover placeholder palettes: bg / ink / accent. */
const PAL = {
  sage: ['#E6ECE2', '#2E3D32', '#7E937B'], ivory: ['#F5EFE3', '#463B2E', '#B5965F'],
  rose: ['#F3E3E1', '#5A383C', '#C28C8C'], navy: ['#17243F', '#F0E6CF', '#C9A86A'],
  terra: ['#EFE0D4', '#693827', '#C0724D'], mocha: ['#ECE4DC', '#3D3129', '#A5876C'],
  forest: ['#1E3831', '#ECE7D8', '#B7C5A3'], blush: ['#FAE8EB', '#663A45', '#D79CA9'],
  slate: ['#E4EAF0', '#1E2C3C', '#7B93B2'], sand: ['#F2E9D9', '#493C2A', '#C1A168'],
  plum: ['#2A1E33', '#F1E5EB', '#C59AC0'], olive: ['#E8E6D6', '#3B3C29', '#97976A'],
  teal: ['#DDEBEA', '#1D3E44', '#72A1A4'], wine: ['#3A1622', '#F3E2DC', '#C88E85'],
  pearl: ['#F3F3F1', '#2A2A2D', '#A6A6B0'], powder: ['#E3EBF6', '#213149', '#84A2D4'],
  espresso: ['#2B211B', '#EFE2D2', '#B98D62'], mist: ['#EEF1F4', '#334155', '#94A3B8'],
}

/* Feature list pool (CMS: fitur[] free text; keys only keep this file short). */
const FEAT = {
  galeri: 'Galeri foto tanpa batas', rsvp: 'RSVP tamu online', bukutamu: 'Buku tamu digital',
  musik: 'Musik latar', countdown: 'Countdown acara', maps: 'Peta lokasi (Google Maps)',
  love: 'Love story', gift: 'Wedding gift digital', qr: 'QR check-in tamu',
  wa: 'Kirim via WhatsApp', dresscode: 'Dresscode', live: 'Live streaming acara',
  domain: 'Domain kustom (1 tahun)', revisi: 'Revisi desain 2×', guide: 'Panduan tamu digital',
  pendamping: 'Pendampingan desainer',
}

/* [nama, kategori, harga normal, harga diskon, best seller, palet, motif, pasangan, tanggal, deskripsi, fitur[]] */
const RAW = [
  ['Garden 001', 'aesthetic', 249000, 149000, 1, 'sage', 'arch', 'Raka & Nadia', '28 · 12 · 2026', 'Nuansa taman yang tenang dengan tipografi serif lembut. Cocok untuk pernikahan siang di ruang terbuka.', ['galeri', 'rsvp', 'bukutamu', 'musik']],
  ['Serene', 'aesthetic', 199000, 129000, 1, 'ivory', 'frame', 'Dimas & Kirana', '14 · 02 · 2027', 'Desain minimal dengan banyak ruang kosong dan alur yang lapang. Pas untuk pasangan yang menyukai kesederhanaan.', ['galeri', 'rsvp', 'bukutamu', 'countdown']],
  ['Dusty Rose', 'aesthetic', 299000, 179000, 0, 'rose', 'plain', 'Fajar & Alya', '07 · 03 · 2027', 'Sentuhan merah muda yang lembut dengan aksen tipis. Hangat dan mudah dibaca di semua layar.', ['galeri', 'rsvp', 'musik', 'maps']],
  ['Sage Studio', 'aesthetic', 229000, 149000, 0, 'sage', 'band', 'Bayu & Diandra', '21 · 03 · 2027', 'Hijau sage dengan blok warna bersih dan garis tegas. Segar untuk akad pagi atau garden party.', ['galeri', 'rsvp', 'bukutamu', 'wa']],
  ['Terracotta', 'aesthetic', 279000, 169000, 0, 'terra', 'frame', 'Arga & Salsa', '04 · 04 · 2027', 'Palet tanah yang hangat dengan bingkai klasik. Memberi kesan rustik dan akrab.', ['galeri', 'rsvp', 'musik', 'love']],
  ['Soft Sand', 'aesthetic', 249000, 159000, 0, 'sand', 'arch', 'Reza & Intan', '18 · 04 · 2027', 'Krem pasir dengan lengkungan lembut di tengah layar. Netral dan mudah dipadukan dengan dekorasi apa pun.', ['galeri', 'rsvp', 'bukutamu', 'countdown']],
  ['Ivory Bloom', 'aesthetic', 319000, 199000, 1, 'ivory', 'arch', 'Naufal & Zahra', '02 · 05 · 2027', 'Ivory hangat dengan aksen emas tipis. Manis, elegan, dan tetap ringan dibuka di ponsel.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'love']],
  ['Paper White', 'aesthetic', 199000, 119000, 0, 'pearl', 'frame', 'Yoga & Putri', '16 · 05 · 2027', 'Putih kertas dengan garis rambut tipis. Pilihan aman untuk acara formal maupun santai.', ['galeri', 'rsvp', 'bukutamu']],
  ['Olive Note', 'aesthetic', 259000, 149000, 0, 'olive', 'band', 'Bima & Laras', '30 · 05 · 2027', 'Hijau zaitun kalem dengan tata letak jurnal. Cocok untuk pernikahan intim di rumah atau villa.', ['galeri', 'rsvp', 'musik', 'dresscode']],
  ['Cloud Nine', 'aesthetic', 299000, 189000, 0, 'powder', 'plain', 'Galih & Ratna', '13 · 06 · 2027', 'Biru langit pucat dengan tipografi tegas. Terasa ringan, modern, dan playful.', ['galeri', 'rsvp', 'bukutamu', 'countdown']],
  ['Sunday Muse', 'aesthetic', 219000, 139000, 0, 'blush', 'frame', 'Rizky & Amira', '27 · 06 · 2027', 'Merah muda cerah dengan bingkai tipis yang manis. Pas untuk acara siang bersama keluarga.', ['galeri', 'rsvp', 'musik', 'maps']],
  ['Little Daisy', 'aesthetic', 239000, 149000, 0, 'mist', 'band', 'Wahyu & Tari', '11 · 07 · 2027', 'Abu lembut dengan aksen segar di bagian atas. Bersih dan mudah dikustomisasi.', ['galeri', 'rsvp', 'bukutamu', 'wa']],
  ['Aurora', 'platinum', 499000, 299000, 1, 'navy', 'arch', 'Ilham & Dinda', '25 · 07 · 2027', 'Biru malam dengan aksen emas dan lengkungan megah. Memberi kesan mewah yang tetap modern.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'maps']],
  ['Monochrome', 'platinum', 449000, 279000, 0, 'pearl', 'frame', 'Surya & Kirana', '08 · 08 · 2027', 'Hitam-putih editorial dengan kontras tinggi. Untuk pasangan yang ingin tampil berbeda dan berkelas.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'love']],
  ['Navy Gold', 'platinum', 599000, 349000, 0, 'navy', 'frame', 'Panji & Sekar', '22 · 08 · 2027', 'Biru navy dalam dengan garis emas di setiap sudut. Elegan untuk resepsi malam di ballroom.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'gift']],
  ['Mocha Luxe', 'platinum', 549000, 329000, 0, 'mocha', 'band', 'Rangga & Ayu', '05 · 09 · 2027', 'Cokelat mocha hangat dengan blok warna lembut. Terasa premium tanpa berlebihan.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'dresscode']],
  ['Pearl Editorial', 'platinum', 479000, 299000, 0, 'pearl', 'arch', 'Bagas & Wulan', '19 · 09 · 2027', 'Tata letak majalah dengan foto besar dan tipografi serif. Cerita cinta jadi pusat perhatian.', ['galeri', 'rsvp', 'bukutamu', 'love', 'gift']],
  ['Slate Modern', 'platinum', 529000, 319000, 0, 'slate', 'band', 'Satria & Dewi', '03 · 10 · 2027', 'Abu kebiruan dengan grid rapi dan garis tegas. Pilihan untuk pasangan yang menyukai gaya minimalis.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'maps']],
  ['Champagne', 'platinum', 449000, 269000, 0, 'sand', 'arch', 'Eko & Rini', '17 · 10 · 2027', 'Krem sampanye dengan lengkungan klasik. Lembut, hangat, dan sulit salah.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'love']],
  ['Velvet Bloom', 'platinum', 629000, 399000, 1, 'plum', 'arch', 'Andra & Mila', '31 · 10 · 2027', 'Ungu beludru dengan aksen rose gold. Dramatis dan berkelas untuk acara malam.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'gift', 'qr']],
  ['Emerald Line', 'platinum', 499000, 299000, 0, 'forest', 'frame', 'Rafi & Hana', '14 · 11 · 2027', 'Hijau emerald dengan bingkai emas tipis. Klasik, tenang, dan mewah.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'countdown']],
  ['Royal Jawa', 'exclusive', 1299000, 899000, 1, 'espresso', 'arch', 'Dika & Salsa', '28 · 11 · 2027', 'Perpaduan adat Jawa dan tata letak modern: aksara, ornamen geometris, dan urutan acara lengkap. Dikerjakan khusus oleh desainer kami.', ['galeri', 'rsvp', 'bukutamu', 'love', 'gift', 'qr']],
  ['Maharani', 'exclusive', 1499000, 999000, 1, 'wine', 'frame', 'Hendra & Sari', '12 · 12 · 2027', 'Merah marun dengan detail emas dan tipografi serif besar. Megah untuk resepsi besar dengan banyak tamu.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'gift', 'live']],
  ['Wastra Nusantara', 'exclusive', 1199000, 799000, 0, 'forest', 'band', 'Joko & Sri', '26 · 12 · 2027', 'Terinspirasi kain wastra: palet hijau tua, motif garis, dan tipografi hangat. Untuk pernikahan bernuansa budaya.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'guide', 'revisi']],
  ['Pesona Bali', 'exclusive', 1799000, 1199000, 0, 'teal', 'arch', 'Adit & Mega', '09 · 01 · 2028', 'Hijau toska dan bingkai lengkung khas Bali. Segar untuk akad dan resepsi di destinasi.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'qr']],
  ['Sekar Ayu', 'exclusive', 1599000, 1099000, 0, 'plum', 'frame', 'Dani & Nisa', '23 · 01 · 2028', 'Ungu tua dengan detail geometris dan domain kustom. Paket lengkap dengan pendampingan desainer.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'domain', 'pendamping']],
]

const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const rupiah = n => 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

/* demo_url = field CMS opsional. Dusty Rose sengaja tanpa demo untuk mendemokan tombol "Lihat Demo" yang tersembunyi. */
const NO_DEMO = new Set(['Dusty Rose'])

const THEMES = RAW.map((r, i) => {
  const [name, cat, normal, price, best, pal, motif, couple, date, desc, feats] = r
  return {
    id: `${cat}-${slugify(name)}`, name, cat, normal, price, best: !!best, pal, motif, couple, date, desc,
    feats: feats.map(k => FEAT[k]), order: i + 1, slug: slugify(name),
    checkout: `https://app.diamengundang.id/checkout/${slugify(name)}/?coupon=DISKON50`,
    demo: NO_DEMO.has(name) ? '' : `https://diamengundang.id/demo/${slugify(name)}`,
    off: Math.round((1 - price / normal) * 100), save: normal - price,
  }
})

const catLabel = id => CATS.find(c => c.id === id).label
const themesOf = (cat, emptySim) => (emptySim && cat === 'exclusive') ? [] : THEMES.filter(t => t.cat === cat)

/* Inline icons (lucide-style outline paths). */
const ICON = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
}
const svg = (n, sw = 2, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`
