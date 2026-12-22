/**
 * "Cara Check-in" section of /bukutamu. The three methods were confirmed by the owner (22 Des 2026):
 * QR via phone/tablet camera or a QR scanner device, search by name, and adding walk-in guests on the spot.
 * Demo names/tables are invented sample data.
 */
export type CheckinKey = 'scan' | 'cari' | 'manual'

export const CHECKIN_TURN_MS = 6000

export const CHECKIN_COPY = {
  eyebrow: 'Cara Check-in',
  /** `keep` never breaks inside ("check-in" must not split at the hyphen). */
  title: { before: 'Tiga cara ', keep: 'check-in,', accent: 'satu daftar hadir' },
  lead: 'Tamu yang membawa QR cukup dipindai. Yang tidak membawa QR dicari namanya, dan tamu di luar daftar bisa ditambahkan di tempat. Semuanya masuk ke daftar hadir yang sama.',
} as const

export const CHECKIN_METHODS: Array<{ key: CheckinKey; title: string; desc: string }> = [
  { key: 'scan', title: 'Scan QR Code', desc: 'Pindai QR tamu dengan kamera HP atau tablet, atau dengan alat scanner QR. Kehadirannya langsung tercatat.' },
  { key: 'cari', title: 'Cari Tamu', desc: 'Untuk tamu yang tidak membawa QR: ketik namanya, pilih dari daftar undangan, lalu check-in. Nomor mejanya ikut terlihat.' },
  { key: 'manual', title: 'Tambah Manual', desc: 'Untuk tamu di luar daftar undangan: isi nama dan jumlah orang, tamu langsung tercatat hadir.' },
]
