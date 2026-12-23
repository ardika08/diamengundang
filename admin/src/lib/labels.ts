import type { LeadSource, LeadStatus, ManualLeadStatus, ThemeCategory, UsherMode, FaqContext, MiniUiKey } from './api'

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = { baru: 'Baru', dihubungi: 'Dihubungi', selesai: 'Selesai', gagal_kirim: 'Gagal kirim' }
export const MANUAL_STATUSES: ManualLeadStatus[] = ['baru', 'dihubungi', 'selesai']

/** Same labels as the public form dropdown (PRD §6.1). */
export const LEAD_SOURCE_LABEL: Record<LeadSource, string> = {
  teman: 'Rekomendasi teman', instagram: 'Instagram', tiktok: 'TikTok', undangan_teman: 'Undangan teman', vendor: 'Vendor partner', lainnya: 'Lainnya',
}

type SourceLike = { source: LeadSource | null; sourceOther?: string | null; origin?: 'landing' | 'booking' }
export const sourceText = (l: SourceLike) => l.origin === 'booking' || !l.source ? 'Booking slot' : l.source === 'lainnya' && l.sourceOther ? `Lainnya: ${l.sourceOther}` : LEAD_SOURCE_LABEL[l.source]
/** Short form for tables: "Lainnya" shows the typed source. */
export const sourceShort = (l: SourceLike) => l.origin === 'booking' || !l.source ? 'Booking slot' : l.source === 'lainnya' && l.sourceOther ? l.sourceOther : LEAD_SOURCE_LABEL[l.source]

export const CHANNEL_LABEL = { pelanggan: 'Pesan pelanggan', admin: 'Pesan admin', keduanya: 'Pesan pelanggan & admin' } as const

export const THEME_CATEGORIES: ThemeCategory[] = ['Aesthetic', 'Platinum', 'Exclusive']

/** Category rule confirmed by the owner (PRD §6.5). */
export const CATEGORY_HINT: Record<ThemeCategory, string> = {
  Aesthetic: 'Tanpa foto mempelai. Jangan menjanjikan foto, galeri, atau love story.',
  Platinum: 'Memakai foto, tanpa animasi. Galeri hingga 25 foto termasuk foto profil.',
  Exclusive: 'Memakai foto dan animasi. Galeri hingga 25 foto termasuk foto profil.',
}

/** Feature labels already used on the site (web/src/data/themes.ts), offered as quick-add suggestions. */
export const THEME_FEATURE_SUGGESTIONS = [
  'Galeri hingga 25 foto', 'RSVP tamu online', 'Buku tamu digital', 'Musik latar', 'Countdown acara', 'Peta lokasi (Google Maps)',
  'Love story', 'Wedding gift digital', 'QR check-in tamu', 'Kirim via WhatsApp', 'Dresscode', 'Live streaming acara',
]
/** Same labels as the /bukutamu pricing switch (web/src/data/bukutamu-pricing.ts). */
export const USHER_MODES: Array<{ value: UsherMode; label: string; hint: string }> = [
  { value: 'tanpa', label: 'Tanpa Usher', hint: 'Tampil di tab "Tanpa Usher" pada bagian Harga /bukutamu.' },
  { value: 'pakai', label: 'Pakai Usher', hint: 'Tampil di tab "Pakai Usher" dengan keterangan "Termasuk usher".' },
]
export const USHER_LABEL: Record<UsherMode, string> = { tanpa: 'Tanpa Usher', pakai: 'Pakai Usher' }

/** Feature names already shown on /bukutamu, offered as quick-add suggestions. */
export const PACKAGE_FEATURE_SUGGESTIONS = [
  'QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management', 'Selfie Check-in',
  'Layar Sapa', 'Table Management', 'Doorprize', 'Portal Usher',
]

export const FAQ_CONTEXTS: Array<{ value: FaqContext; label: string; hint: string }> = [
  { value: 'landing', label: 'Beranda', hint: 'Bagian FAQ di halaman utama.' },
  { value: 'tema', label: 'Halaman Tema', hint: 'Halaman /tema (saat ini tanpa bagian FAQ).' },
  { value: 'bukutamu', label: 'Halaman Bukutamu', hint: 'Halaman /bukutamu (bagian FAQ belum dibangun).' },
]
export const FAQ_CONTEXT_LABEL: Record<FaqContext, string> = { landing: 'Beranda', tema: 'Halaman Tema', bukutamu: 'Halaman Bukutamu' }

/** `fitur_key` values with a code-managed mini-UI (web/src/components/Features.tsx). */
export const MINI_UI_LABEL: Record<MiniUiKey, string> = { rsvp: 'RSVP', countdown: 'Countdown', qr: 'QR Check-in' }

export const PHOTO_FEATURES = new Set(['Galeri hingga 25 foto', 'Love story'])
