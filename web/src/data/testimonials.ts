import { CMS_ENABLED, loadSiteContent } from '../lib/site-content'

export type Testimonial = {
  id: string
  /** Instagram post/reel permalink. Without a valid one the card renders as a static poster with no play button. */
  instagramUrl?: string
  handle?: string
  name?: string
  quote?: string
  /** Optional poster image for the facade; falls back to the abstract gradient. */
  poster?: string
}

/** At most this many active testimonials are shown on the landing page. */
export const MAX_TESTIMONIALS = 6

// Placeholder entries: invented couple names, generic handles, neutral quotes, and NO instagramUrl
// (so no play button renders). Replace with the CMS "Testimoni" module (admin enters the Instagram
// URL, order, active; optional handle/name/quote/poster) once the Laravel API exists.
// To preview a playable card later, add for example: instagramUrl: 'https://www.instagram.com/reel/<id>/'.
const placeholder: Testimonial[] = [
  { id: 't1', handle: '@namaartis', name: 'Nadia & Raka', quote: 'Undangannya cantik, tamu gampang membukanya.' },
  { id: 't2', handle: '@namaartis', name: 'Diandra & Bayu', quote: 'Buku tamu digitalnya bikin acara lebih rapi.' },
  { id: 't3', handle: '@namaartis', name: 'Salsa & Arga', quote: 'Fitur RSVP membantu kami menghitung tamu.' },
  { id: 't4', handle: '@namaartis', name: 'Kirana & Dimas', quote: 'Tampilannya elegan di semua perangkat.' },
  { id: 't5', handle: '@namaartis', name: 'Intan & Reza', quote: 'Semua informasi acara ada dalam satu tautan.' },
  { id: 't6', handle: '@namaartis', name: 'Alya & Fajar', quote: 'Tamu cukup buka satu tautan untuk semuanya.' },
]

export async function getTestimonials(): Promise<Testimonial[]> {
  if (CMS_ENABLED) return ((await loadSiteContent())?.testimonials ?? []).slice(0, MAX_TESTIMONIALS)
  return placeholder.slice(0, MAX_TESTIMONIALS)
}
