// Section "Bukutamu Digital" — approved copy, 10 features, placeholder demo data.
// Code-managed for now; a CMS "Bukutamu" module and real product screenshots can replace
// this list later. Every guest name, number, table, and message here is invented (PRD §16).
// A feature may carry an optional `image` (fixed width/height, lazy-loaded) to replace its
// mock demo with a real screenshot without touching the section layout.

export type GuestbookDevice = 'laptop' | 'tv' | 'phone'

export type GuestbookDemoKey =
  | 'dashboard'
  | 'qr'
  | 'selfie'
  | 'layar'
  | 'souvenir'
  | 'laporan'
  | 'doorprize'
  | 'wa'
  | 'table'
  | 'usher'

export type GuestbookIconName =
  | 'dash'
  | 'qr'
  | 'camera'
  | 'presentation'
  | 'gift'
  | 'file'
  | 'ticket'
  | 'messages'
  | 'armchair'
  | 'usercheck'

export type GuestbookImage = {
  src: string
  width: number
  height: number
  alt: string
}

export type GuestbookFeature = {
  order: number
  key: GuestbookDemoKey
  icon: GuestbookIconName
  device: GuestbookDevice
  tag: string
  title: string
  desc: string
  image?: GuestbookImage
}

export const GUESTBOOK_TURN_MS = 6000

export const GUESTBOOK_COPY = {
  eyebrow: 'Bukutamu Digital',
  h2: 'Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.',
  lead: 'Sepuluh fitur untuk menyambut tamu, mencatat kehadiran, dan membagikan souvenir — lalu merangkumnya menjadi laporan.',
  cta1: 'Lihat paket Bukutamu',
  cta2: 'Konsultasi',
} as const

export const GUESTBOOK_DEVICE_LABEL: Record<GuestbookDevice, string> = {
  laptop: 'Laptop',
  tv: 'TV',
  phone: 'Ponsel',
}

export const GUESTBOOK_FEATURES: GuestbookFeature[] = [
  { order: 1, key: 'dashboard', icon: 'dash', device: 'laptop', tag: 'Operasional', title: 'Dashboard', desc: 'Pantau tamu hadir, belum hadir, dan souvenir secara real-time.' },
  { order: 2, key: 'qr', icon: 'qr', device: 'phone', tag: 'Check-in', title: 'QR Code Check-in', desc: 'Tamu cukup menunjukkan QR, kehadiran langsung tercatat.' },
  { order: 3, key: 'selfie', icon: 'camera', device: 'phone', tag: 'Check-in', title: 'Selfie Check-in', desc: 'Tamu berfoto saat datang, fotonya tersimpan di daftar hadir.' },
  { order: 4, key: 'layar', icon: 'presentation', device: 'tv', tag: 'Pengalaman tamu', title: 'Layar Sapa', desc: 'Nama tamu tampil di layar sambutan saat ia tiba.' },
  { order: 5, key: 'souvenir', icon: 'gift', device: 'laptop', tag: 'Operasional', title: 'Souvenir Management', desc: 'Catat souvenir yang sudah diambil dan sisa stoknya.' },
  { order: 6, key: 'laporan', icon: 'file', device: 'laptop', tag: 'Laporan', title: 'Laporan Export', desc: 'Unduh laporan kehadiran dalam format siap pakai.' },
  { order: 7, key: 'doorprize', icon: 'ticket', device: 'laptop', tag: 'Acara', title: 'Doorprize', desc: 'Undian doorprize dari daftar tamu yang hadir.' },
  { order: 8, key: 'wa', icon: 'messages', device: 'phone', tag: 'Komunikasi', title: 'WhatsApp Official', desc: 'Kirim undangan dan pengingat lewat WhatsApp resmi.' },
  { order: 9, key: 'table', icon: 'armchair', device: 'laptop', tag: 'Tata letak', title: 'Table Management', desc: 'Atur meja tamu dan lihat meja yang sudah terisi.' },
  { order: 10, key: 'usher', icon: 'usercheck', device: 'phone', tag: 'Check-in', title: 'Portal Usher', desc: 'Akses khusus untuk penerima tamu di lokasi: cari nama tamu, check-in manual, dan lihat nomor mejanya.' },
]

// Demo WhatsApp Official: guest name + personal invitation link slug, cycling every turn.
// Display name and link format are placeholders until the official account is confirmed (PRD §16).
export const WA_GUESTS = [
  { name: 'Rani Wijaya', slug: 'rani-wijaya' },
  { name: 'Bagas Pratama', slug: 'bagas-pratama' },
  { name: 'Sinta Dewi', slug: 'sinta-dewi' },
] as const

export const DOORPRIZE_NAMES = ['Rani Wijaya', 'Bagas Pratama', 'Sinta Dewi', 'Fajar Nugroho', 'Dewi Lestari'] as const

export const DOORPRIZE_WINNER = 'Rani Wijaya'
