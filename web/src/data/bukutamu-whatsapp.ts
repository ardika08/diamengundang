export type WhatsappKind = 'official' | 'manual'

export const WHATSAPP_METHODS = [
  { kind: 'official', title: 'WhatsApp Official', description: 'Undangan terkirim otomatis ke banyak tamu sekaligus, langsung dari dashboard kelola tamu.' },
  { kind: 'manual', title: 'WhatsApp Manual', description: 'Kirim sendiri dari WhatsApp pribadimu, satu per satu ke tamu yang dituju.' },
] as const

export const WHATSAPP_FEATURES = [
  'Kirim ke banyak tamu sekaligus',
  'Dikirim dari nomor resmi Diamengundang',
  'Lebih aman dari risiko nomor diblokir',
  'Pesan tidak bisa diteruskan tamu',
  'Tombol konfirmasi kehadiran di dalam pesan',
  'Kirim QR Card (QR check-in pribadi) ke tiap tamu',
] as const
