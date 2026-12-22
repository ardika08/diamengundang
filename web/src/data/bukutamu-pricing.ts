/**
 * /bukutamu "Harga" section (PRD §6.6). Owner decision (22 Des 2026): two sets of 3 packages,
 * "Tanpa Usher" and "Pakai Usher", switched with a toggle.
 * PLACEHOLDER: names, prices and feature lists are invented samples until the owner sends real data
 * (later from the CMS `guestbook_packages`). While `PRICING_IS_PLACEHOLDER` is true the section shows a "Contoh"
 * note in dev and is NOT rendered in production builds. Features only reuse names of features shown on the page.
 */
export type UsherMode = 'tanpa' | 'pakai'
export type PackagePrice = { normal: number; discount: number | null }

export type GuestbookPackage = {
  id: string
  name: string
  description: string
  features: string[]
  isPopular: boolean
  price: PackagePrice
}

export const PRICING_IS_PLACEHOLDER = true

export const PRICING_COPY = {
  eyebrow: 'Harga Paket',
  title: 'Pilih paket Bukutamu Digital',
  lead: 'Ada paket tanpa usher dan paket pakai usher. Geser tombol di bawah untuk melihat masing-masing.',
  toggle: { tanpa: 'Tanpa Usher', pakai: 'Pakai Usher' },
  modeNote: { tanpa: 'Tanpa usher', pakai: 'Termasuk usher' },
  cta: 'Pesan via WhatsApp',
  placeholderNote: 'Contoh: nama paket, harga, dan isi paket di bawah belum final.',
} as const

export const GUESTBOOK_PACKAGES: Record<UsherMode, GuestbookPackage[]> = {
  tanpa: [
    {
      id: 'tanpa-basic', name: 'Basic', description: 'Contoh paket untuk acara kecil.', isPopular: false,
      features: ['QR Code Check-in', 'Dashboard', 'Laporan Export'],
      price: { normal: 500000, discount: 350000 },
    },
    {
      id: 'tanpa-gold', name: 'Gold', description: 'Contoh paket paling lengkap untuk resepsi.', isPopular: true,
      features: ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management'],
      price: { normal: 1200000, discount: 900000 },
    },
    {
      id: 'tanpa-platinum', name: 'Platinum', description: 'Contoh paket dengan semua fitur.', isPopular: false,
      features: ['Semua fitur Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize'],
      price: { normal: 2000000, discount: null },
    },
  ],
  pakai: [
    {
      id: 'pakai-basic', name: 'Usher Basic', description: 'Contoh paket dengan usher untuk acara kecil.', isPopular: false,
      features: ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'Portal Usher'],
      price: { normal: 1000000, discount: 750000 },
    },
    {
      id: 'pakai-gold', name: 'Usher Gold', description: 'Contoh paket dengan usher untuk resepsi.', isPopular: true,
      features: ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management', 'Portal Usher'],
      price: { normal: 2200000, discount: 1800000 },
    },
    {
      id: 'pakai-platinum', name: 'Usher Platinum', description: 'Contoh paket dengan usher dan semua fitur.', isPopular: false,
      features: ['Semua fitur Usher Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize'],
      price: { normal: 3500000, discount: null },
    },
  ],
}

/** PRD §6.5 rule reused: a discount is valid only if set, > 0 and < normal. */
export function effectivePrice(p: PackagePrice) {
  const valid = p.discount !== null && p.discount > 0 && p.discount < p.normal
  return { main: valid ? p.discount! : p.normal, strike: valid ? p.normal : null, percent: valid ? Math.round((1 - p.discount! / p.normal) * 100) : 0 }
}
