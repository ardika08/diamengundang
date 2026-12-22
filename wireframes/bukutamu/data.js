/* Wireframe Section "Bukutamu Digital" — data fitur, header, ikon Lucide (inline), QR art, konstanta waktu.
   Semua nama tamu, angka, meja, isi pesan, dan nama file di demo adalah placeholder buatan (bukan data asli).
   Header (eyebrow, h2, lead), judul + deskripsi 10 fitur, dan label CTA = copy disetujui. */

const TURN = 6000 // satu giliran autoplay = 6 dtk = satu putaran animasi demo

const COPY = {
  eyebrow: 'Bukutamu Digital',
  h2: 'Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.',
  lead: 'Sepuluh fitur untuk menyambut tamu, mencatat kehadiran, dan membagikan souvenir — lalu merangkumnya menjadi laporan.',
  cta1: 'Lihat paket Bukutamu',
  cta2: 'Konsultasi',
}

/* key → dipakai kode untuk memilih demo; device = bingkai yang dipakai demo tsb. */
const FEATURES = [
  { key: 'dashboard', icon: 'dash', device: 'laptop', tag: 'Operasional', title: 'Dashboard', desc: 'Pantau tamu hadir, belum hadir, dan souvenir secara real-time.' },
  { key: 'qr', icon: 'qr', device: 'phone', tag: 'Check-in', title: 'QR Code Check-in', desc: 'Tamu cukup menunjukkan QR, kehadiran langsung tercatat.' },
  { key: 'selfie', icon: 'camera', device: 'phone', tag: 'Check-in', title: 'Selfie Check-in', desc: 'Tamu berfoto saat datang, fotonya tersimpan di daftar hadir.' },
  { key: 'layar', icon: 'presentation', device: 'tv', tag: 'Pengalaman tamu', title: 'Layar Sapa', desc: 'Nama tamu tampil di layar sambutan saat ia tiba.' },
  { key: 'souvenir', icon: 'gift', device: 'laptop', tag: 'Operasional', title: 'Souvenir Management', desc: 'Catat souvenir yang sudah diambil dan sisa stoknya.' },
  { key: 'laporan', icon: 'file', device: 'laptop', tag: 'Laporan', title: 'Laporan Export', desc: 'Unduh laporan kehadiran dalam format siap pakai.' },
  { key: 'doorprize', icon: 'ticket', device: 'laptop', tag: 'Acara', title: 'Doorprize', desc: 'Undian doorprize dari daftar tamu yang hadir.' },
  { key: 'wa', icon: 'messages', device: 'phone', tag: 'Komunikasi', title: 'WhatsApp Official', desc: 'Kirim undangan dan pengingat lewat WhatsApp resmi.' },
  { key: 'table', icon: 'armchair', device: 'laptop', tag: 'Tata letak', title: 'Table Management', desc: 'Atur meja tamu dan lihat meja yang sudah terisi.' },
  { key: 'usher', icon: 'usercheck', device: 'phone', tag: 'Check-in', title: 'Portal Usher', desc: 'Akses khusus untuk penerima tamu di lokasi: cari nama tamu, check-in manual, dan lihat nomor mejanya.' },
]

const DEVICE_LABEL = { laptop: 'Laptop', tv: 'TV', phone: 'Ponsel' }

/* Tamu contoh untuk demo WhatsApp Official: nama + slug tautan undangan personal (berganti tiap giliran). */
const WA_GUESTS = [
  { name: 'Rani Wijaya', slug: 'rani-wijaya' },
  { name: 'Bagas Pratama', slug: 'bagas-pratama' },
  { name: 'Sinta Dewi', slug: 'sinta-dewi' },
]

const IC = {
  dash: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  presentation: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  gift: '<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 4.8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  messages: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  armchair: '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
  usercheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkcheck: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  sheet: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  send: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/><path d="M20.7 3.3 9.34 14.66"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="M6 4.8v14.4L19.2 12z" fill="currentColor" stroke="none"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
  tv: '<rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/>',
}
const svg = (n, sw = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`
const nn = i => String(i + 1).padStart(2, '0')

/* QR tiruan 21×21 (dekoratif, tidak bisa dipindai) — sama dengan wireframe Fitur. */
function qrArt() {
  const finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7)
  let cells = ''
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (!finder(x, y) && Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < .48) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`
  const eye = (x, y) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`
  return `<svg class="qr-art" viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true"><g fill="#111318">${cells}${eye(0, 0)}${eye(14, 0)}${eye(0, 14)}</g></svg>`
}

/* Avatar abstrak (bukan wajah nyata): lingkaran kepala + bahu, 3 tone biru-abu dari palet. */
function avatarArt(tone = 1) {
  return `<svg class="av-art t${tone}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="currentColor" opacity=".14"/><circle cx="32" cy="25" r="11" fill="currentColor"/><path d="M9 66c2-15 11-23 23-23s21 8 23 23z" fill="currentColor" opacity=".78"/></svg>`
}
