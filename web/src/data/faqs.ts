import { CMS_ENABLED, loadSiteContent } from '../lib/site-content'

export type FaqContext = 'landing' | 'tema' | 'bukutamu'

export type Faq = {
  id: string
  question: string
  answer: string
  order: number
  context: FaqContext
}

/**
 * PLACEHOLDER seed content (approved copy) until the CMS FAQ module exists. The FAQ is managed
 * through the CMS FAQ module (PRD §5.4 / §9.4), not hard-coded in production; FAQPage JSON-LD is
 * generated from the same records on the landing page only (PRD §11).
 */
const SEED_FAQS: Faq[] = [
  {
    id: 'lama-undangan',
    question: 'Berapa lama undangan selesai dibuat?',
    answer: 'Setelah pembayaran berhasil, kamu bisa langsung membuat undangan sendiri. Cukup isi data mempelai dan detail acara, dan undangan siap dibagikan dalam 5–10 menit.',
    order: 1,
    context: 'landing',
  },
  {
    id: 'kategori-tema',
    question: 'Apa perbedaan kategori Aesthetic, Platinum, dan Exclusive?',
    answer: 'Ketiganya dibedakan dari pemakaian foto dan animasi. Aesthetic tanpa foto mempelai, Platinum memakai foto tanpa animasi, dan Exclusive memakai foto sekaligus animasi.',
    order: 2,
    context: 'landing',
  },
  {
    id: 'revisi-undangan',
    question: 'Apakah undangan bisa direvisi?',
    answer: 'Bisa. Kamu bebas mengubah isi undangan sepuasnya, kapan saja, sampai hari acara.',
    order: 3,
    context: 'landing',
  },
  {
    id: 'ubah-tema',
    question: 'Apakah warna dan ornamen tema bisa diubah?',
    answer: 'Warna, ornamen, dan elemen desain tema tidak bisa diubah sendiri. Kalau ingin tampilan yang berbeda, hubungi admin untuk memesan paket custom desain.',
    order: 4,
    context: 'landing',
  },
  {
    id: 'ganti-tema',
    question: 'Apakah tema bisa diganti setelah membeli?',
    answer: 'Bisa, selama tema baru masih dalam kategori yang sama dengan tema yang kamu beli.',
    order: 5,
    context: 'landing',
  },
  {
    id: 'masa-aktif',
    question: 'Berapa lama undangan bisa diakses?',
    answer: 'Undangan tetap aktif tanpa batas waktu selama layanan Diamengundang beroperasi.',
    order: 6,
    context: 'landing',
  },
  {
    id: 'pembayaran',
    question: 'Metode pembayaran apa saja yang tersedia?',
    answer: 'Pembayaran diproses melalui payment gateway, jadi tersedia banyak pilihan, termasuk QRIS. Semua metode yang bisa dipakai akan tampil di halaman pembayaran.',
    order: 7,
    context: 'landing',
  },
  {
    id: 'batas-tamu-foto',
    question: 'Apakah ada batasan jumlah tamu dan foto?',
    answer: 'Jumlah tamu undangan tidak dibatasi. Untuk kategori Platinum dan Exclusive, kamu bisa mengunggah hingga 25 foto, termasuk foto profil mempelai.',
    order: 8,
    context: 'landing',
  },
  {
    id: 'syarat-bukutamu',
    question: 'Apa yang dibutuhkan untuk memakai Bukutamu Digital?',
    answer: 'Cukup ponsel untuk memindai QR code tamu di lokasi acara. Kalau ingin lebih praktis, tersedia paket lengkap dengan petugas dan perangkat dari tim Diamengundang.',
    order: 9,
    context: 'landing',
  },
]

/**
 * Temporary frontend adapter. There is no backend endpoint yet; do not invent one here.
 * Future production shape: call the Laravel CMS FAQ endpoint (FAQ module filtered by `context`,
 * ordered by `order`). Until then this resolves to the approved seed records for the context.
 */
export async function getFaqs(context: FaqContext): Promise<Faq[]> {
  if (CMS_ENABLED) return ((await loadSiteContent())?.faqs[context] ?? []).slice().sort((a, b) => a.order - b.order)
  return SEED_FAQS.filter(faq => faq.context === context).sort((a, b) => a.order - b.order)
}
