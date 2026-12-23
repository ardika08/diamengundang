import type { LeadSource, LeadStatus, ManualLeadStatus, ThemeCategory } from './api'

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = { baru: 'Baru', dihubungi: 'Dihubungi', selesai: 'Selesai', gagal_kirim: 'Gagal kirim' }
export const MANUAL_STATUSES: ManualLeadStatus[] = ['baru', 'dihubungi', 'selesai']

/** Same labels as the public form dropdown (PRD §6.1). */
export const LEAD_SOURCE_LABEL: Record<LeadSource, string> = {
  teman: 'Rekomendasi teman', instagram: 'Instagram', tiktok: 'TikTok', undangan_teman: 'Undangan teman', vendor: 'Vendor partner', lainnya: 'Lainnya',
}

export const sourceText = (l: { source: LeadSource; sourceOther?: string }) => l.source === 'lainnya' && l.sourceOther ? `Lainnya: ${l.sourceOther}` : LEAD_SOURCE_LABEL[l.source]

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
export const PHOTO_FEATURES = new Set(['Galeri hingga 25 foto', 'Love story'])
