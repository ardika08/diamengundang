import type { ThemeCategory } from './recent-activity'
import { CMS_ENABLED, loadSiteContent } from '../lib/site-content'

export type { ThemeCategory }

export const THEME_CATEGORIES: readonly ThemeCategory[] = ['Aesthetic', 'Platinum', 'Exclusive']

export type CoverMotif = 'arch' | 'frame' | 'band' | 'plain'

/** Display-only data for the CSS placeholder cover, used only while `cover` is empty. */
export type CoverPlaceholder = { bg: string; ink: string; accent: string; motif: CoverMotif; couple: string; date: string }

/** Theme record per PRD §6.5. `cover` and `demoUrl` are optional; `order` is the display order from the CMS. */
export type Theme = {
  id: string
  name: string
  category: ThemeCategory
  cover?: string
  normalPrice: number
  discountPrice?: number
  bestSeller: boolean
  description: string
  features: string[]
  checkoutUrl: string
  demoUrl?: string
  order: number
}

export type ThemePricing = {
  /** Main price shown to visitors. */
  price: number
  /** Struck-through normal price; only present for a real discount. */
  compareAtPrice?: number
  discountPercent: number
  savings: number
}

// Price rule (PRD §6.5): an empty, non-positive or >= normalPrice discount is ignored, so the normal
// price becomes the main price with no strikethrough, discount chip, or "Hemat" line.
export function getThemePricing(theme: Pick<Theme, 'normalPrice' | 'discountPrice'>): ThemePricing {
  const normal = theme.normalPrice
  const discount = theme.discountPrice
  if (typeof discount !== 'number' || !Number.isFinite(discount) || discount <= 0 || discount >= normal) {
    return { price: normal, discountPercent: 0, savings: 0 }
  }
  return {
    price: discount,
    compareAtPrice: normal,
    discountPercent: Math.round((1 - discount / normal) * 100),
    savings: normal - discount,
  }
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const PALETTES = {
  sage: ['#E6ECE2', '#2E3D32', '#7E937B'],
  ivory: ['#F5EFE3', '#463B2E', '#B5965F'],
  rose: ['#F3E3E1', '#5A383C', '#C28C8C'],
  navy: ['#17243F', '#F0E6CF', '#C9A86A'],
  terra: ['#EFE0D4', '#693827', '#C0724D'],
  mocha: ['#ECE4DC', '#3D3129', '#A5876C'],
  forest: ['#1E3831', '#ECE7D8', '#B7C5A3'],
  blush: ['#FAE8EB', '#663A45', '#D79CA9'],
  slate: ['#E4EAF0', '#1E2C3C', '#7B93B2'],
  sand: ['#F2E9D9', '#493C2A', '#C1A168'],
  plum: ['#2A1E33', '#F1E5EB', '#C59AC0'],
  olive: ['#E8E6D6', '#3B3C29', '#97976A'],
  teal: ['#DDEBEA', '#1D3E44', '#72A1A4'],
  wine: ['#3A1622', '#F3E2DC', '#C88E85'],
  pearl: ['#F3F3F1', '#2A2A2D', '#A6A6B0'],
  powder: ['#E3EBF6', '#213149', '#84A2D4'],
  espresso: ['#2B211B', '#EFE2D2', '#B98D62'],
  mist: ['#EEF1F4', '#334155', '#94A3B8'],
} as const

type PaletteName = keyof typeof PALETTES

const FEATURE_LABELS = {
  galeri: 'Galeri hingga 25 foto', rsvp: 'RSVP tamu online', bukutamu: 'Buku tamu digital',
  musik: 'Musik latar', countdown: 'Countdown acara', maps: 'Peta lokasi (Google Maps)',
  love: 'Love story', gift: 'Wedding gift digital', qr: 'QR check-in tamu',
  wa: 'Kirim via WhatsApp', dresscode: 'Dresscode', live: 'Live streaming acara',
  domain: 'Domain kustom (1 tahun)', revisi: 'Revisi desain 2×', guide: 'Panduan tamu digital',
  pendamping: 'Pendampingan desainer',
} as const

type FeatureKey = keyof typeof FEATURE_LABELS

// Category rule (PRD §6.5): Aesthetic has no couple photos, so Aesthetic themes carry no photo
// features (`galeri`, `love`) and descriptions must not promise photos. Platinum has photos without
// animation; Exclusive has photos and animation. The 25-photo gallery limit applies only to
// Platinum and Exclusive.

// [name, category, normalPrice, discountPrice, bestSeller, palette, motif, couple, date, description, features]
type RawTheme = readonly [
  name: string, category: ThemeCategory, normalPrice: number, discountPrice: number, bestSeller: boolean,
  palette: PaletteName, motif: CoverMotif, couple: string, date: string, description: string, features: readonly FeatureKey[],
]

const RAW: readonly RawTheme[] = [
  ['Garden 001', 'Aesthetic', 249000, 149000, true, 'sage', 'arch', 'Raka & Nadia', '28 · 12 · 2026', 'Nuansa taman yang tenang dengan tipografi serif lembut. Cocok untuk pernikahan siang di ruang terbuka.', ['rsvp', 'bukutamu', 'musik']],
  ['Serene', 'Aesthetic', 199000, 129000, true, 'ivory', 'frame', 'Dimas & Kirana', '14 · 02 · 2027', 'Desain minimal dengan banyak ruang kosong dan alur yang lapang. Pas untuk pasangan yang menyukai kesederhanaan.', ['rsvp', 'bukutamu', 'countdown']],
  ['Dusty Rose', 'Aesthetic', 299000, 179000, false, 'rose', 'plain', 'Fajar & Alya', '07 · 03 · 2027', 'Sentuhan merah muda yang lembut dengan aksen tipis. Hangat dan mudah dibaca di semua layar.', ['rsvp', 'musik', 'maps']],
  ['Sage Studio', 'Aesthetic', 229000, 149000, false, 'sage', 'band', 'Bayu & Diandra', '21 · 03 · 2027', 'Hijau sage dengan blok warna bersih dan garis tegas. Segar untuk akad pagi atau garden party.', ['rsvp', 'bukutamu', 'wa']],
  ['Terracotta', 'Aesthetic', 279000, 169000, false, 'terra', 'frame', 'Arga & Salsa', '04 · 04 · 2027', 'Palet tanah yang hangat dengan bingkai klasik. Memberi kesan rustik dan akrab.', ['rsvp', 'musik']],
  ['Soft Sand', 'Aesthetic', 249000, 159000, false, 'sand', 'arch', 'Reza & Intan', '18 · 04 · 2027', 'Krem pasir dengan lengkungan lembut di tengah layar. Netral dan mudah dipadukan dengan dekorasi apa pun.', ['rsvp', 'bukutamu', 'countdown']],
  ['Ivory Bloom', 'Aesthetic', 319000, 199000, true, 'ivory', 'arch', 'Naufal & Zahra', '02 · 05 · 2027', 'Ivory hangat dengan aksen emas tipis. Manis, elegan, dan tetap ringan dibuka di ponsel.', ['rsvp', 'bukutamu', 'musik']],
  ['Paper White', 'Aesthetic', 199000, 119000, false, 'pearl', 'frame', 'Yoga & Putri', '16 · 05 · 2027', 'Putih kertas dengan garis rambut tipis. Pilihan aman untuk acara formal maupun santai.', ['rsvp', 'bukutamu']],
  ['Olive Note', 'Aesthetic', 259000, 149000, false, 'olive', 'band', 'Bima & Laras', '30 · 05 · 2027', 'Hijau zaitun kalem dengan tata letak jurnal. Cocok untuk pernikahan intim di rumah atau villa.', ['rsvp', 'musik', 'dresscode']],
  ['Cloud Nine', 'Aesthetic', 299000, 189000, false, 'powder', 'plain', 'Galih & Ratna', '13 · 06 · 2027', 'Biru langit pucat dengan tipografi tegas. Terasa ringan, modern, dan playful.', ['rsvp', 'bukutamu', 'countdown']],
  ['Sunday Muse', 'Aesthetic', 219000, 139000, false, 'blush', 'frame', 'Rizky & Amira', '27 · 06 · 2027', 'Merah muda cerah dengan bingkai tipis yang manis. Pas untuk acara siang bersama keluarga.', ['rsvp', 'musik', 'maps']],
  ['Little Daisy', 'Aesthetic', 239000, 149000, false, 'mist', 'band', 'Wahyu & Tari', '11 · 07 · 2027', 'Abu lembut dengan aksen segar di bagian atas. Bersih dan mudah dikustomisasi.', ['rsvp', 'bukutamu', 'wa']],
  ['Aurora', 'Platinum', 499000, 299000, true, 'navy', 'arch', 'Ilham & Dinda', '25 · 07 · 2027', 'Biru malam dengan aksen emas dan lengkungan megah. Memberi kesan mewah yang tetap modern.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'maps']],
  ['Monochrome', 'Platinum', 449000, 279000, false, 'pearl', 'frame', 'Surya & Kirana', '08 · 08 · 2027', 'Hitam-putih editorial dengan kontras tinggi. Untuk pasangan yang ingin tampil berbeda dan berkelas.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'love']],
  ['Navy Gold', 'Platinum', 599000, 349000, false, 'navy', 'frame', 'Panji & Sekar', '22 · 08 · 2027', 'Biru navy dalam dengan garis emas di setiap sudut. Elegan untuk resepsi malam di ballroom.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'gift']],
  ['Mocha Luxe', 'Platinum', 549000, 329000, false, 'mocha', 'band', 'Rangga & Ayu', '05 · 09 · 2027', 'Cokelat mocha hangat dengan blok warna lembut. Terasa premium tanpa berlebihan.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'dresscode']],
  ['Pearl Editorial', 'Platinum', 479000, 299000, false, 'pearl', 'arch', 'Bagas & Wulan', '19 · 09 · 2027', 'Tata letak majalah dengan foto besar dan tipografi serif. Cerita cinta jadi pusat perhatian.', ['galeri', 'rsvp', 'bukutamu', 'love', 'gift']],
  ['Slate Modern', 'Platinum', 529000, 319000, false, 'slate', 'band', 'Satria & Dewi', '03 · 10 · 2027', 'Abu kebiruan dengan grid rapi dan garis tegas. Pilihan untuk pasangan yang menyukai gaya minimalis.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'countdown', 'maps']],
  ['Champagne', 'Platinum', 449000, 269000, false, 'sand', 'arch', 'Eko & Rini', '17 · 10 · 2027', 'Krem sampanye dengan lengkungan klasik. Lembut, hangat, dan sulit salah.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'love']],
  ['Velvet Bloom', 'Platinum', 629000, 399000, true, 'plum', 'arch', 'Andra & Mila', '31 · 10 · 2027', 'Ungu beludru dengan aksen rose gold. Dramatis dan berkelas untuk acara malam.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'gift', 'qr']],
  ['Emerald Line', 'Platinum', 499000, 299000, false, 'forest', 'frame', 'Rafi & Hana', '14 · 11 · 2027', 'Hijau emerald dengan bingkai emas tipis. Klasik, tenang, dan mewah.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'countdown']],
  ['Royal Jawa', 'Exclusive', 1299000, 899000, true, 'espresso', 'arch', 'Dika & Salsa', '28 · 11 · 2027', 'Perpaduan adat Jawa dan tata letak modern: aksara, ornamen geometris, dan urutan acara lengkap. Dikerjakan khusus oleh desainer kami.', ['galeri', 'rsvp', 'bukutamu', 'love', 'gift', 'qr']],
  ['Maharani', 'Exclusive', 1499000, 999000, true, 'wine', 'frame', 'Hendra & Sari', '12 · 12 · 2027', 'Merah marun dengan detail emas dan tipografi serif besar. Megah untuk resepsi besar dengan banyak tamu.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'gift', 'live']],
  ['Wastra Nusantara', 'Exclusive', 1199000, 799000, false, 'forest', 'band', 'Joko & Sri', '26 · 12 · 2027', 'Terinspirasi kain wastra: palet hijau tua, motif garis, dan tipografi hangat. Untuk pernikahan bernuansa budaya.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'guide', 'revisi']],
  ['Pesona Bali', 'Exclusive', 1799000, 1199000, false, 'teal', 'arch', 'Adit & Mega', '09 · 01 · 2028', 'Hijau toska dan bingkai lengkung khas Bali. Segar untuk akad dan resepsi di destinasi.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'maps', 'qr']],
  ['Sekar Ayu', 'Exclusive', 1599000, 1099000, false, 'plum', 'frame', 'Dani & Nisa', '23 · 01 · 2028', 'Ungu tua dengan detail geometris dan domain kustom. Paket lengkap dengan pendampingan desainer.', ['galeri', 'rsvp', 'bukutamu', 'musik', 'domain', 'pendamping']],
]

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// Dusty Rose intentionally has no demoUrl so the hidden "Lihat Demo" state stays represented.
const NO_DEMO = new Set(['Dusty Rose'])

const placeholderCovers = new Map<string, CoverPlaceholder>()

// Placeholder content: 26 invented themes (names, couples, prices, slugs). Replace with the CMS "Undangan
// Digital" module (PRD §6.5) once the Laravel API exists; there is no invented endpoint here.
// The placeholder checkout/demo URLs below MUST be replaced before launch (PRD §16).
const placeholderThemes: Theme[] = RAW.map((row, i) => {
  const [name, category, normalPrice, discountPrice, bestSeller, palette, motif, couple, date, description, featureKeys] = row
  const slug = slugify(name)
  const id = `${category.toLowerCase()}-${slug}`
  const [bg, ink, accent] = PALETTES[palette]
  placeholderCovers.set(id, { bg, ink, accent, motif, couple, date })
  return {
    id, name, category, normalPrice, discountPrice, bestSeller, description,
    features: featureKeys.map(key => FEATURE_LABELS[key]),
    checkoutUrl: `https://app.diamengundang.id/checkout/${slug}/?coupon=DISKON50`,
    demoUrl: NO_DEMO.has(name) ? undefined : `https://diamengundang.id/demo/${slug}`,
    order: i + 1,
  }
})

// Replace with the CMS API when Laravel exists; no invented endpoint.
export async function getThemes(): Promise<Theme[]> {
  if (CMS_ENABLED) return ((await loadSiteContent())?.themes ?? []).slice().sort((a, b) => a.order - b.order)
  return placeholderThemes.slice().sort((a, b) => a.order - b.order)
}

export function getPlaceholderCover(theme: Theme): CoverPlaceholder {
  const [bg, ink, accent] = PALETTES.mist
  return placeholderCovers.get(theme.id) ?? { bg, ink, accent, motif: 'plain', couple: theme.name, date: '' }
}
