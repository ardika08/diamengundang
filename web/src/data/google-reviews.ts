import avatar1 from '../assets/review-avatar-1.svg'
import avatar2 from '../assets/review-avatar-2.svg'
import avatar3 from '../assets/review-avatar-3.svg'
import { CMS_ENABLED, loadGoogleReviews } from '../lib/site-content'

export type GoogleReview = {
  /** Google reviewer display name (Places `author_name`). */
  authorName: string
  /** Profile link (Places `author_url`); the author name becomes a link only when present. */
  authorUrl?: string
  /** Profile photo (Places `profile_photo_url`); missing or broken falls back to an initials avatar. */
  profilePhotoUrl?: string
  /** Integer 1–5 from Google. */
  rating: number
  /** Relative time already localized by Google (Places `relative_time_description`), e.g. "2 bulan lalu". */
  relativeTime: string
  /** Review body in the reviewer's language. Clamped in the UI to ~5 lines with a "Baca selengkapnya" link. */
  text: string
  /** Permalink to the individual review when available; falls back to `mapsUrl`. */
  originalUrl?: string
}

export type GoogleReviewsData = {
  placeName: string
  /** Average rating 1.0–5.0 (Places `rating`). */
  rating: number
  /** Total review count (Places `user_ratings_total`). */
  totalRatings: number
  /** Link to the business profile on Google Maps (used by every Maps CTA). */
  mapsUrl: string
  /** "Write a review" deep link (`writereview?placeid=…`); falls back to `mapsUrl` while absent. */
  writeReviewUrl?: string
  /** Places returns at most 5 reviews; the UI tolerates up to `MAX_GOOGLE_REVIEWS` (10). */
  reviews: GoogleReview[]
  /** True while data is invented sample content instead of Google's. Drives the notice + "Contoh" chip. */
  isPlaceholder?: boolean
  /** Optional display override for the total (e.g. "120+" in the approved wireframe); defaults to id-ID `totalRatings`. */
  totalLabel?: string
}

/**
 * Real Google Business Profile: "Diamengundang - Undangan Website Instan".
 * Short link resolves to coordinates -6.2058985, 106.598668 and CID 13513465469110609952
 * (hex 0xbb89793f2ad86820). The Places `place_id` is NOT known yet.
 */
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8'
export const GOOGLE_BUSINESS_CID = '13513465469110609952'

/** Places Place Details returns at most 5 reviews; the adapter keeps the wall tolerant up to 10. */
export const MAX_GOOGLE_REVIEWS = 10

/**
 * "Tulis ulasan" target once the backend knows the Place ID. The Laravel layer should resolve the
 * place_id from the CID/business name (Text Search) or read GOOGLE_PLACE_ID, then return it as
 * `writeReviewUrl = https://search.google.com/local/writereview?placeid=<PLACE_ID>`.
 * TODO(place_id): until then `writeReviewUrl` stays unset and the button points at `mapsUrl`.
 */

/** "4,9" — Indonesian decimal comma. */
export function formatRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',')
}

/**
 * PLACEHOLDER — invented names, generic texts, neutral silhouette avatars, and sample numbers
 * (4.9 · "120+" · 5 reviews). Must never ship: replace with the Laravel response once the backend
 * wraps Google Places API Place Details. `isPlaceholder` keeps the visible notice and "Contoh" chip.
 */
const placeholder: GoogleReviewsData = {
  isPlaceholder: true,
  placeName: 'Diamengundang - Undangan Website Instan',
  rating: 4.9,
  totalRatings: 120,
  totalLabel: '120+',
  mapsUrl: GOOGLE_MAPS_URL,
  reviews: [
    {
      authorName: 'Rani & Dimas',
      profilePhotoUrl: avatar1,
      rating: 5,
      relativeTime: '2 bulan lalu',
      text: 'Undangannya rapi dan enak dibaca di ponsel, jadi tamu tidak perlu bertanya ulang soal lokasi atau jadwal. Waktu hari-H, semuanya terasa lebih tenang karena tamu sudah tahu harus ke mana.',
    },
    {
      authorName: 'Sinta Maharani',
      rating: 5,
      relativeTime: '3 minggu lalu',
      text: 'Buku tamunya bikin meja registrasi tidak menumpuk. Tamu tinggal pindai QR, hadirnya langsung tercatat, dan kami bisa lihat siapa yang belum datang tanpa bolak-balik cek daftar.',
    },
    {
      authorName: 'Fajar & Alya',
      profilePhotoUrl: avatar2,
      rating: 5,
      relativeTime: '2 bulan lalu',
      text: 'Tema yang kami pilih sesuai dengan suasana acara. Proses menyusun nama tamu dan mengirim tautannya juga cepat, tidak perlu kirim satu per satu secara manual.',
    },
    {
      authorName: 'Bayu Laksmana',
      rating: 4,
      relativeTime: '5 bulan lalu',
      text: 'Awalnya saya ragu karena ingin undangan yang tetap terasa personal meskipun dikirim lewat tautan digital. Ternyata semua yang kami butuhkan sudah ada: nama tamu bisa dipersonalisasi, lagu latar berjalan mulus, dan galeri foto kami tampil jelas tanpa membuat halaman berat dibuka. Yang paling membantu justru fitur RSVP, karena jawaban tamu langsung terangkum sehingga kami tidak perlu mencatat ulang di buku terpisah. Saya sempat minta bantuan saat mengatur urutan acara, dan dibalas dengan sabar sampai selesai. Kalau ada masukan, mungkin pilihan variasi desain amplop digital bisa ditambah, tapi secara keseluruhan pengalaman kami menyenangkan dan saya akan merekomendasikan ini ke teman yang sedang menyiapkan pernikahan.',
    },
    {
      authorName: 'Nadia & Reza',
      profilePhotoUrl: avatar3,
      rating: 5,
      relativeTime: '1 bulan lalu',
      text: 'Souvenir dan absensi jadi satu alur. Panitia tidak perlu membawa banyak berkas, cukup buka laporan di laptop dan semuanya sudah terlihat.',
    },
  ],
}

/**
 * Temporary frontend adapter. There is no backend or API key yet, so it resolves to clearly-marked
 * placeholder data and never contacts Google from the browser.
 *
 * Future production shape: fetch the Laravel endpoint that wraps Google Places API Place Details
 * (rating, user_ratings_total, reviews — max 5 per place; author_name, author_url, profile_photo_url,
 * rating, relative_time_description, text) server-side with GOOGLE_PLACES_API_KEY + place_id config.
 * No endpoint URL exists yet; do not invent one here. The backend owns caching and attribution
 * compliance (Google Maps Platform terms + branding rules); the frontend only renders the payload
 * and falls back to a compact Maps CTA when it is null or empty.
 */
export async function getGoogleReviews(): Promise<GoogleReviewsData | null> {
  // With the API: Laravel wraps Places API (New) server-side; null → the Maps fallback.
  if (CMS_ENABLED) return loadGoogleReviews()
  // Dev-only hook so verify.mjs can exercise the fallback: /?ulasanFallback=1
  if (import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('ulasanFallback')) {
    return null
  }
  return placeholder
}

/** Normalized view model: caps the list, parses ratings, and resolves safe fallbacks. */
export function normalizeGoogleReviews(data: GoogleReviewsData | null): GoogleReviewsData | null {
  if (!data || !Array.isArray(data.reviews)) return null
  const reviews = data.reviews
    .filter(review => review && typeof review.authorName === 'string' && typeof review.text === 'string' && review.text.trim() !== '')
    .slice(0, MAX_GOOGLE_REVIEWS)
    .map(review => ({
      ...review,
      rating: Number.isFinite(review.rating) ? Math.max(1, Math.min(5, Math.round(review.rating))) : 5,
      relativeTime: review.relativeTime || '',
      text: review.text.trim(),
    }))
  if (reviews.length === 0) return null
  const rating = Number.isFinite(data.rating) ? Math.max(0, Math.min(5, data.rating)) : reviews[0].rating
  const totalRatings = Number.isFinite(data.totalRatings) ? Math.max(reviews.length, Math.round(data.totalRatings)) : reviews.length
  return {
    ...data,
    rating,
    totalRatings,
    mapsUrl: data.mapsUrl || GOOGLE_MAPS_URL,
    reviews,
  }
}
