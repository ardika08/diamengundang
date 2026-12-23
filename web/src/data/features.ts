import { CMS_ENABLED, loadSiteContent } from '../lib/site-content'

export type Feature = {
  id: string
  /** Optional CMS key; only rsvp / countdown / qr map to a code-managed mini-UI. */
  featureKey?: string
  icon: string
  title: string
  description: string
  order: number
}

// Placeholder list for the landing "Fitur Undangan Website" section (approved wireframe: Varian A,
// first 10 features). Replace with the CMS "Fitur" module when the Laravel API exists; there is no
// invented endpoint here. `featureKey` is the optional `fitur_key` field (PRD §5.4, §9.4).
const placeholderFeatures: Feature[] = [
  { id: 'fitur-rsvp', featureKey: 'rsvp', icon: 'heart', title: 'RSVP & Ucapan', description: 'Tamu konfirmasi hadir atau berhalangan, lalu menulis ucapan. Rekap kehadiran tersimpan otomatis.', order: 1 },
  { id: 'fitur-countdown', featureKey: 'countdown', icon: 'calendar', title: 'Countdown Timer', description: 'Hitung mundur menuju hari acara, lengkap dengan tanggal dan jam akad.', order: 2 },
  { id: 'fitur-qr', featureKey: 'qr', icon: 'qr', title: 'QR Check-in', description: 'Scan QR di pintu masuk, nama tamu langsung tercatat di buku tamu digital.', order: 3 },
  { id: 'fitur-maps', featureKey: 'maps', icon: 'pin', title: 'Google Maps', description: 'Lokasi acara yang bisa langsung dibuka tamu di peta.', order: 4 },
  { id: 'fitur-musik', featureKey: 'musik', icon: 'music', title: 'Musik', description: 'Musik latar yang menemani tamu saat membuka undangan.', order: 5 },
  { id: 'fitur-galeri', featureKey: 'galeri', icon: 'images', title: 'Photo Gallery', description: 'Galeri hingga 25 foto untuk menampilkan momen berdua.', order: 6 },
  { id: 'fitur-love', featureKey: 'love', icon: 'book', title: 'Love Story', description: 'Cerita singkat perjalanan kalian, ditampilkan berurutan.', order: 7 },
  { id: 'fitur-gift', featureKey: 'gift', icon: 'gift', title: 'Wedding Gift', description: 'Amplop digital untuk tamu yang ingin mengirim hadiah.', order: 8 },
  { id: 'fitur-dresscode', featureKey: 'dresscode', icon: 'shirt', title: 'Dresscode', description: 'Panduan busana dan palet warna untuk tamu yang hadir.', order: 9 },
  { id: 'fitur-wa', featureKey: 'wa', icon: 'send', title: 'Kirim via WhatsApp', description: 'Satu tautan undangan untuk semua tamu, dibagikan lewat WhatsApp.', order: 10 },
]

// Replace with the CMS API when Laravel exists; no invented endpoint.
export async function getFeatures(): Promise<Feature[]> {
  if (CMS_ENABLED) return ((await loadSiteContent())?.features ?? []).slice().sort((a, b) => a.order - b.order)
  return placeholderFeatures.slice().sort((a, b) => a.order - b.order)
}
