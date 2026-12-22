/**
 * Feature showcase sections of /bukutamu (one entry = one section: pill, heading, animated scene, 4 benefits,
 * field-photo carousel). Only QR Check-in for now; add entries (and a scene) for other features later.
 * Benefits only restate features already listed in data/guestbook-features.ts; no numbers or claims.
 *
 * Photos: real documentation from client events. Until the owner supplies them `photos` is empty: dev shows
 * labelled placeholder slots, production hides the carousel. Put files in `src/assets/`, import them here,
 * and give the real pixel size (any landscape photo; it is cropped to 4:3). Faces of guests need consent (PRD §16).
 */
export type ShowcasePhoto = { src: string; alt: string; width: number; height: number }
export type ShowcaseScene = 'qr'

export type BukutamuShowcase = {
  id: string
  scene: ShowcaseScene
  pill: string
  /** Heading split so the middle part gets the blue accent. */
  title: { before: string; accent: string; after: string }
  lead: string
  benefits: Array<{ title: string; desc: string }>
  photos: ShowcasePhoto[]
  /** Accessible name of the photo carousel. */
  photosLabel: string
}

export const BUKUTAMU_SHOWCASES: BukutamuShowcase[] = [
  {
    id: 'qr-checkin',
    scene: 'qr',
    pill: 'QR Check-in',
    title: { before: 'Penerimaan tamu lebih rapi dengan ', accent: 'QR Check-in', after: '' },
    lead: 'Dari meja penerima tamu sampai laporan setelah acara, setiap kehadiran tercatat di satu tempat.',
    benefits: [
      { title: 'Sekali pindai, langsung tercatat', desc: 'Tamu cukup menunjukkan QR, kehadirannya tercatat tanpa tulis tangan.' },
      { title: 'Pantau kehadiran real‑time', desc: 'Tamu yang sudah hadir dan yang belum terlihat langsung di dashboard.' },
      { title: 'Nomor meja langsung ketemu', desc: 'Penerima tamu mencari nama dan melihat nomor mejanya lewat Portal Usher.' },
      { title: 'Laporan siap diunduh', desc: 'Rekap kehadiran bisa diunduh setelah acara selesai.' },
    ],
    photos: [],
    photosLabel: 'Dokumentasi QR Check-in di acara klien',
  },
]
