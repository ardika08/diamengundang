import {
  ApiError,
  type AdminApi, type AdminPackage, type PackageInput, type UsherMode, type AdminTheme,
  type ContentFields, type ContentInput, type ContentKind, type ContentRecord, type FooterContent, type MiniUiKey, type ProductPage, type Announcement, type BookingPopup, type BookingQuota, type BookingFeedItem, type SiteSettings, type AdminUser, type DashboardData, type FailedLead, type LeadDetail, type LeadFilter,
  type LeadSource, type LeadStatus, type LeadSummary, type MessageChannel, type MessageLog, type ThemeCategory, type ThemeInput,
} from './types'
import { buildXlsx } from './xlsx'
import { normalizeInstagramUrl } from '../utils'

/**
 * DEV-ONLY mock of the Laravel admin API (never bundled into a production build: see api/index.ts).
 * All names, numbers and URLs are invented sample data. State lives in memory and resets on a full page reload.
 * Credentials: admin@diamengundang.id / admin12345.
 * Dev hooks (query string, read per call): ?mock=empty | error | slow | resendfail
 */
export const MOCK_CREDENTIALS = { email: 'admin@diamengundang.id', password: 'admin12345' }
const KEY = 'dm-admin-mock-session'
const USER: AdminUser = { email: MOCK_CREDENTIALS.email, name: 'Admin' }
const PER_PAGE = 20
const TZ = 'Asia/Jakarta'

const hook = () => new URLSearchParams(location.search).get('mock')
const wait = (ms: number) => new Promise(r => setTimeout(r, hook() === 'slow' ? ms + 2500 : ms))
const ago = (min: number) => new Date(Date.now() - min * 60000).toISOString()
const wibDay = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso))
const monthKey = (offset = 0) => {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' }).format(new Date()).split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + offset, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

function guard() {
  if (!session()) throw new ApiError('unauthorized', 'Sesi berakhir.')
  if (hook() === 'error') throw new ApiError('server', 'Data gagal dimuat.')
}

/* ---------------------------------------------------------------- leads */

type StoredLead = LeadSummary & { messages: MessageLog[] }

let seed = 7
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)]

const FIRST = ['Andi', 'Bella', 'Citra', 'Dewa', 'Eka', 'Farah', 'Gilang', 'Hana', 'Indra', 'Jihan', 'Kevin', 'Lia', 'Mira', 'Niko', 'Oki', 'Prita', 'Qori', 'Rendi', 'Sinta', 'Tomi', 'Umi', 'Vina', 'Wira', 'Yuni', 'Zaki']
const SECOND = ['Pratama', 'Lestari', 'Saputra', 'Anggraini', 'Nugroho', 'Permata', 'Hidayat', 'Kusuma', 'Ramadhan', 'Wulandari']
const CITIES = ['Jakarta', 'Tangerang', 'Bekasi', 'Depok', 'Bogor', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Malang', 'Medan', 'Makassar']
const SOURCES: LeadSource[] = ['teman', 'instagram', 'instagram', 'tiktok', 'tiktok', 'undangan_teman', 'vendor', 'lainnya']
const OTHER = ['Google', 'YouTube', 'Pameran pernikahan', 'Facebook']

function logs(id: string, createdAt: string, failed: Partial<Record<MessageChannel, string>> = {}): MessageLog[] {
  const at = new Date(new Date(createdAt).getTime() + 4000).toISOString()
  return (['pelanggan', 'admin'] as const).map(channel => ({
    id: `${id}-${channel}-1`, channel, attempt: 1, at,
    status: failed[channel] ? 'gagal' as const : 'terkirim' as const,
    detail: failed[channel] ?? 'Terkirim (contoh respons StarSender)',
  }))
}

function makeLead(l: Omit<LeadSummary, 'status'> & { status?: LeadStatus }, failed?: Partial<Record<MessageChannel, string>>): StoredLead {
  return { ...l, status: failed ? 'gagal_kirim' : l.status ?? 'baru', messages: logs(l.id, l.createdAt, failed) }
}

function seedLeads(): StoredLead[] {
  const fixed: StoredLead[] = [
    makeLead({ id: 'l-101', name: 'Rani & Bagas', whatsapp: '081234567801', eventDate: '2027-02-14', city: 'Bandung', source: 'instagram', createdAt: ago(10) }, { pelanggan: 'Nomor tidak terdaftar di WhatsApp' }),
    makeLead({ id: 'l-100', name: 'Putri Maharani', whatsapp: '085711223344', eventDate: '2027-03-06', city: 'Tangerang', source: 'tiktok', createdAt: ago(42) }),
    makeLead({ id: 'l-099', name: 'Dimas Prakoso', whatsapp: '081399887766', eventDate: '2027-01-20', city: 'Bekasi', source: 'teman', createdAt: ago(125) }),
    makeLead({ id: 'l-098', name: 'Ayu Lestari', whatsapp: '082155667788', eventDate: '2026-12-28', city: 'Jakarta', source: 'undangan_teman', status: 'dihubungi', createdAt: ago(20 * 60) }),
    makeLead({ id: 'l-097', name: 'Hendra Wijaya', whatsapp: '081277788899', eventDate: '2027-05-01', city: 'Surabaya', source: 'lainnya', sourceOther: 'Google', createdAt: ago(23 * 60) }, { admin: 'StarSender timeout' }),
    makeLead({ id: 'l-096', name: 'Fajar & Nisa', whatsapp: '089612345678', eventDate: '2027-04-11', city: 'Depok', source: 'vendor', status: 'selesai', createdAt: ago(27 * 60) }),
    makeLead({ id: 'l-090', name: 'Salsa & Rizky', whatsapp: '087812340090', eventDate: '2027-06-19', city: 'Bogor', source: 'instagram', createdAt: ago(3 * 24 * 60) }, { pelanggan: 'Kuota perangkat StarSender habis', admin: 'Kuota perangkat StarSender habis' }),
  ]
  // l-090 already had one failed resend, so the history shows more than the first attempt.
  const l090 = fixed[6]
  const retryAt = new Date(new Date(l090.createdAt).getTime() + 3 * 3600e3).toISOString()
  l090.messages.push(
    { id: 'l-090-pelanggan-2', channel: 'pelanggan', attempt: 2, at: retryAt, status: 'gagal', detail: 'Kuota perangkat StarSender habis' },
    { id: 'l-090-admin-2', channel: 'admin', attempt: 2, at: retryAt, status: 'gagal', detail: 'Kuota perangkat StarSender habis' },
  )
  const used = new Set(fixed.map(l => l.id))
  const rest: StoredLead[] = []
  let minutes = 28 * 60
  for (let n = 95; rest.length < 55; n--) {
    const id = `l-${String(n).padStart(3, '0')}`
    if (used.has(id)) continue
    minutes += Math.round(180 + rand() * 1500)
    const source = pick(SOURCES)
    const couple = rand() < 0.35
    const name = couple ? `${pick(FIRST)} & ${pick(FIRST)}` : `${pick(FIRST)} ${pick(SECOND)}`
    const event = new Date(Date.UTC(2027, Math.floor(rand() * 10), 1 + Math.floor(rand() * 27)))
    const age = minutes / 60 / 24
    const status: LeadStatus = age > 20 ? (rand() < 0.7 ? 'selesai' : 'dihubungi') : age > 6 ? pick(['dihubungi', 'selesai', 'baru'] as const) : 'baru'
    rest.push(makeLead({
      id, name, source, status, city: pick(CITIES), createdAt: ago(minutes),
      whatsapp: `08${Math.floor(1e9 + rand() * 9e9)}`.slice(0, 12),
      eventDate: event.toISOString().slice(0, 10),
      sourceOther: source === 'lainnya' ? pick(OTHER) : undefined,
    }))
  }
  return [...fixed, ...rest].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

let leads = seedLeads()
const summary = ({ messages: _m, ...l }: StoredLead): LeadSummary => l
const detail = (l: StoredLead): LeadDetail => ({ ...l, messages: [...l.messages].sort((a, b) => b.at.localeCompare(a.at) || a.channel.localeCompare(b.channel)) })
function findLead(id: string) {
  const l = leads.find(x => x.id === id)
  if (!l) throw new ApiError('not_found', 'Lead tidak ditemukan. Mungkin sudah dihapus.')
  return l
}
/** Latest attempt per channel that failed. */
function failedChannels(l: StoredLead) {
  return (['pelanggan', 'admin'] as const).flatMap(ch => {
    const last = l.messages.filter(m => m.channel === ch).sort((a, b) => b.attempt - a.attempt)[0]
    return last?.status === 'gagal' ? [last] : []
  })
}

function filterLeads(f: LeadFilter, withStatus = true) {
  if (hook() === 'empty') return []
  const q = f.q?.trim().toLowerCase()
  const digits = q?.replace(/\D/g, '')
  return leads.filter(l => {
    if (q && !l.name.toLowerCase().includes(q) && !(digits && digits.length >= 3 && l.whatsapp.includes(digits))) return false
    const day = wibDay(l.createdAt)
    if (f.from && day < f.from) return false
    if (f.to && day > f.to) return false
    return !withStatus || !f.status || l.status === f.status
  })
}

const SOURCE_LABEL: Record<LeadSource, string> = { teman: 'Rekomendasi teman', instagram: 'Instagram', tiktok: 'TikTok', undangan_teman: 'Undangan teman', vendor: 'Vendor partner', lainnya: 'Lainnya' }
const STATUS_LABEL: Record<LeadStatus, string> = { baru: 'Baru', dihubungi: 'Dihubungi', selesai: 'Selesai', gagal_kirim: 'Gagal kirim' }
/** Excel workbook of the given leads (text cells only: keeps 08… and never runs formulas from the public form). */
function leadsToXlsx(rows: LeadSummary[]) {
  const head = ['Nama', 'WhatsApp', 'Tanggal acara', 'Kota', 'Sumber', 'Sumber lainnya', 'Status', 'Masuk (WIB)']
  const time = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  const lines = rows.map(l => [l.name, l.whatsapp, l.eventDate ?? '', l.city ?? '', l.source ? SOURCE_LABEL[l.source] : 'Booking slot', l.sourceOther ?? '', STATUS_LABEL[l.status], time.format(new Date(l.createdAt))])
  return buildXlsx('Leads', head, lines, [24, 16, 14, 16, 20, 20, 12, 18])
}

/* ---------------------------------------------------------------- themes */

const FEATURES_BASE = ['RSVP tamu online', 'Buku tamu digital', 'Musik latar']
const FEATURES_PHOTO = ['Galeri hingga 25 foto', 'RSVP tamu online', 'Buku tamu digital', 'Musik latar', 'Countdown acara']
const THEME_SEED: Array<[string, ThemeCategory, number, number | null, boolean, string, boolean]> = [
  ['Garden 001', 'Aesthetic', 249000, 149000, true, 'Nuansa taman yang tenang dengan tipografi serif lembut. Cocok untuk pernikahan siang di ruang terbuka.', true],
  ['Serene', 'Aesthetic', 199000, 129000, true, 'Desain minimal dengan banyak ruang kosong dan alur yang lapang.', true],
  ['Dusty Rose', 'Aesthetic', 299000, 179000, false, 'Sentuhan merah muda yang lembut dengan aksen tipis.', false],
  ['Sage Studio', 'Aesthetic', 229000, null, false, 'Hijau sage dengan blok warna bersih dan garis tegas.', true],
  ['Aurora', 'Platinum', 499000, 299000, true, 'Biru malam dengan aksen emas dan lengkungan megah.', true],
  ['Monochrome', 'Platinum', 449000, 279000, false, 'Hitam-putih editorial dengan kontras tinggi.', true],
  ['Navy Gold', 'Platinum', 599000, 349000, false, 'Biru navy dalam dengan garis emas di setiap sudut.', true],
  ['Royal Jawa', 'Exclusive', 1299000, 899000, true, 'Perpaduan adat Jawa dan tata letak modern.', true],
  ['Maharani', 'Exclusive', 1499000, 999000, true, 'Merah marun dengan detail emas dan tipografi serif besar.', true],
  ['Pesona Bali', 'Exclusive', 1799000, 1199000, false, 'Hijau toska dan bingkai lengkung khas Bali.', true],
]
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
let themes: AdminTheme[] = THEME_SEED.map(([name, category, normalPrice, discountPrice, bestSeller, description, demo], i) => ({
  id: `t-${slug(name)}`, name, category, coverUrl: null, normalPrice, discountPrice, bestSeller, description,
  features: category === 'Aesthetic' ? FEATURES_BASE : FEATURES_PHOTO,
  checkoutUrl: `https://app.diamengundang.id/checkout/${slug(name)}/?coupon=DISKON50`,
  demoUrl: demo ? `https://diamengundang.id/demo/${slug(name)}` : null,
  order: i + 1, updatedAt: ago((i + 1) * 1440),
}))
const isUrl = (v: string) => { try { return ['http:', 'https:'].includes(new URL(v).protocol) } catch { return false } }

function validateTheme(input: ThemeInput, id?: string) {
  const fields: Record<string, string> = {}
  if (themes.some(t => t.id !== id && t.name.trim().toLowerCase() === input.name.trim().toLowerCase())) fields.name = 'Nama tema sudah dipakai tema lain.'
  if (!isUrl(input.checkoutUrl)) fields.checkoutUrl = 'URL checkout harus diawali http:// atau https://.'
  if (input.demoUrl && !isUrl(input.demoUrl)) fields.demoUrl = 'URL demo harus diawali http:// atau https://.'
  if (input.discountPrice !== null && input.discountPrice >= input.normalPrice) fields.discountPrice = 'Harga diskon harus lebih kecil dari harga normal.'
  if (Object.keys(fields).length) throw new ApiError('validation', 'Periksa isian yang ditandai.', fields)
}
function applyCover(input: ThemeInput, current: string | null) {
  if (input.cover === 'remove') return null
  if (input.cover instanceof File) return URL.createObjectURL(input.cover)
  return current
}
function themeFields({ cover: _c, ...rest }: ThemeInput) { return { ...rest, name: rest.name.trim() } }
function findTheme(id: string) {
  const t = themes.find(x => x.id === id)
  if (!t) throw new ApiError('not_found', 'Tema tidak ditemukan. Mungkin sudah dihapus.')
  return t
}

/* ---------------------------------------------------------------- guestbook packages */

// Same invented sample packages as web/src/data/bukutamu-pricing.ts (PRICING_IS_PLACEHOLDER) until the owner sends real data.
const PKG_SEED: Array<[UsherMode, string, string, number, number | null, boolean, string[]]> = [
  ['tanpa', 'Basic', 'Contoh paket untuk acara kecil.', 500000, 350000, false, ['QR Code Check-in', 'Dashboard', 'Laporan Export']],
  ['tanpa', 'Gold', 'Contoh paket paling lengkap untuk resepsi.', 1200000, 900000, true, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management']],
  ['tanpa', 'Platinum', 'Contoh paket dengan semua fitur.', 2000000, null, false, ['Semua fitur Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize']],
  ['pakai', 'Usher Basic', 'Contoh paket dengan usher untuk acara kecil.', 1000000, 750000, false, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'Portal Usher']],
  ['pakai', 'Usher Gold', 'Contoh paket dengan usher untuk resepsi.', 2200000, 1800000, true, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management', 'Portal Usher']],
  ['pakai', 'Usher Platinum', 'Contoh paket dengan usher dan semua fitur.', 3500000, null, false, ['Semua fitur Usher Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize']],
]
let packages: AdminPackage[] = PKG_SEED.map(([usherMode, name, description, normalPrice, discountPrice, popular, features], i) => ({
  id: `p-${usherMode}-${slug(name)}`, usherMode, name, description, normalPrice, discountPrice, popular, features,
  order: (i % 3) + 1, updatedAt: ago((i + 2) * 1440),
}))
const sortPackages = (list: AdminPackage[]) => [...list].sort((a, b) => a.usherMode.localeCompare(b.usherMode) * -1 || a.order - b.order)
/** Renumber `order` 1..n inside each mode, keeping the current relative order. */
function renumber(list: AdminPackage[]) {
  return (['tanpa', 'pakai'] as const).flatMap(m => list.filter(p => p.usherMode === m).sort((a, b) => a.order - b.order).map((p, i) => ({ ...p, order: i + 1 })))
}
function findPackage(id: string) {
  const p = packages.find(x => x.id === id)
  if (!p) throw new ApiError('not_found', 'Paket tidak ditemukan. Mungkin sudah dihapus.')
  return p
}
function validatePackage(input: PackageInput, id?: string) {
  const fields: Record<string, string> = {}
  if (packages.some(p => p.id !== id && p.usherMode === input.usherMode && p.name.trim().toLowerCase() === input.name.trim().toLowerCase())) fields.name = 'Nama paket sudah dipakai di mode ini.'
  if (input.discountPrice !== null && input.discountPrice >= input.normalPrice) fields.discountPrice = 'Harga diskon harus lebih kecil dari harga normal.'
  if (Object.keys(fields).length) throw new ApiError('validation', 'Periksa isian yang ditandai.', fields)
}

/* ---------------------------------------------------------------- content lists */

// Same placeholder records as web/src/data/{recent-activity,testimonials,features,faqs}.ts (invented names, approved FAQ seed copy).
type AnyRecord = ContentRecord<ContentKind>
const stamp = (i: number) => ago((i + 3) * 1440)
const ACTIVITY_SEED: Array<[string, string, ThemeCategory]> = [
  ['Raka & Nadia', 'Tema Garden 001', 'Aesthetic'], ['Bima & Sekar', 'Tema Royal Jawa', 'Exclusive'], ['Fajar & Laras', 'Tema Serene', 'Platinum'],
  ['Dimas & Ayu', 'Tema Vintage Jawa 002', 'Aesthetic'], ['Arga & Kirana', 'Tema Minang 02', 'Exclusive'], ['Yoga & Citra', 'Tema Garden 003', 'Aesthetic'],
  ['Reza & Anisa', 'Tema Monochrome', 'Platinum'], ['Galih & Puspa', 'Tema Sunda Klasik', 'Exclusive'], ['Hanif & Tiara', 'Tema Botanical', 'Platinum'],
  ['Ilham & Wulan', 'Tema Garden 001', 'Aesthetic'],
]
const TESTI_SEED: Array<[string, string]> = [
  ['Nadia & Raka', 'Undangannya cantik, tamu gampang membukanya.'], ['Diandra & Bayu', 'Buku tamu digitalnya bikin acara lebih rapi.'],
  ['Salsa & Arga', 'Fitur RSVP membantu kami menghitung tamu.'], ['Kirana & Dimas', 'Tampilannya elegan di semua perangkat.'],
  ['Intan & Reza', 'Semua informasi acara ada dalam satu tautan.'], ['Alya & Fajar', 'Tamu cukup buka satu tautan untuk semuanya.'],
]
const FEATURE_SEED: Array<[MiniUiKey | null, string, string, string]> = [
  ['rsvp', 'heart', 'RSVP & Ucapan', 'Tamu konfirmasi hadir atau berhalangan, lalu menulis ucapan. Rekap kehadiran tersimpan otomatis.'],
  ['countdown', 'calendar', 'Countdown Timer', 'Hitung mundur menuju hari acara, lengkap dengan tanggal dan jam akad.'],
  ['qr', 'qr', 'QR Check-in', 'Scan QR di pintu masuk, nama tamu langsung tercatat di buku tamu digital.'],
  [null, 'pin', 'Google Maps', 'Lokasi acara yang bisa langsung dibuka tamu di peta.'],
  [null, 'music', 'Musik', 'Musik latar yang menemani tamu saat membuka undangan.'],
  [null, 'images', 'Photo Gallery', 'Galeri hingga 25 foto untuk menampilkan momen berdua.'],
  [null, 'book', 'Love Story', 'Cerita singkat perjalanan kalian, ditampilkan berurutan.'],
  [null, 'gift', 'Wedding Gift', 'Amplop digital untuk tamu yang ingin mengirim hadiah.'],
  [null, 'shirt', 'Dresscode', 'Panduan busana dan palet warna untuk tamu yang hadir.'],
  [null, 'send', 'Kirim via WhatsApp', 'Satu tautan undangan untuk semua tamu, dibagikan lewat WhatsApp.'],
]
const FAQ_SEED: Array<[string, string]> = [
  ['Berapa lama undangan selesai dibuat?', 'Setelah pembayaran berhasil, kamu bisa langsung membuat undangan sendiri. Cukup isi data mempelai dan detail acara, dan undangan siap dibagikan dalam 5–10 menit.'],
  ['Apa perbedaan kategori Aesthetic, Platinum, dan Exclusive?', 'Ketiganya dibedakan dari pemakaian foto dan animasi. Aesthetic tanpa foto mempelai, Platinum memakai foto tanpa animasi, dan Exclusive memakai foto sekaligus animasi.'],
  ['Apakah undangan bisa direvisi?', 'Bisa. Kamu bebas mengubah isi undangan sepuasnya, kapan saja, sampai hari acara.'],
  ['Apakah warna dan ornamen tema bisa diubah?', 'Warna, ornamen, dan elemen desain tema tidak bisa diubah sendiri. Kalau ingin tampilan yang berbeda, hubungi admin untuk memesan paket custom desain.'],
  ['Apakah tema bisa diganti setelah membeli?', 'Bisa, selama tema baru masih dalam kategori yang sama dengan tema yang kamu beli.'],
  ['Berapa lama undangan bisa diakses?', 'Undangan tetap aktif tanpa batas waktu selama layanan Diamengundang beroperasi.'],
  ['Metode pembayaran apa saja yang tersedia?', 'Pembayaran diproses melalui payment gateway, jadi tersedia banyak pilihan, termasuk QRIS. Semua metode yang bisa dipakai akan tampil di halaman pembayaran.'],
  ['Apakah ada batasan jumlah tamu dan foto?', 'Jumlah tamu undangan tidak dibatasi. Untuk kategori Platinum dan Exclusive, kamu bisa mengunggah hingga 25 foto, termasuk foto profil mempelai.'],
  ['Apa yang dibutuhkan untuk memakai Bukutamu Digital?', 'Cukup ponsel untuk memindai QR code tamu di lokasi acara. Kalau ingin lebih praktis, tersedia paket lengkap dengan petugas dan perangkat dari tim Diamengundang.'],
]
const content: { [K in ContentKind]: ContentRecord<K>[] } = {
  activity: ACTIVITY_SEED.map(([couple, theme, category], i) => ({ id: `a-${i + 1}`, couple, theme, category, active: true, order: i + 1, updatedAt: stamp(i) })),
  testimonials: TESTI_SEED.map(([name, quote], i) => ({ id: `t-${i + 1}`, instagramUrl: null, handle: '@namaartis', name, quote, posterUrl: null, active: true, order: i + 1, updatedAt: stamp(i) })),
  features: FEATURE_SEED.map(([featureKey, icon, title, description], i) => ({ id: `f-${i + 1}`, featureKey, icon, title, description, order: i + 1, updatedAt: stamp(i) })),
  faq: FAQ_SEED.map(([question, answer], i) => ({ id: `q-${i + 1}`, question, answer, context: 'landing' as const, order: i + 1, updatedAt: stamp(i) })),
}
const CONTENT_NOUN: Record<ContentKind, string> = { activity: 'Aktivitas', testimonials: 'Testimoni', features: 'Fitur', faq: 'Pertanyaan' }
/** FAQ order is per context; other lists have one scope. */
const scopeOf = (kind: ContentKind, r: AnyRecord) => kind === 'faq' ? (r as ContentRecord<'faq'>).context : 'all'
const contentList = (kind: ContentKind) => content[kind] as AnyRecord[]
function setContentList(kind: ContentKind, list: AnyRecord[]) {
  // renumber 1..n inside each scope, keeping relative order
  const scopes = [...new Set(list.map(r => scopeOf(kind, r)))]
  ;(content as Record<ContentKind, AnyRecord[]>)[kind] = scopes.flatMap(s => list.filter(r => scopeOf(kind, r) === s).sort((a, b) => a.order - b.order).map((r, i) => ({ ...r, order: i + 1 })))
}
function findContent(kind: ContentKind, id: string) {
  const r = contentList(kind).find(x => x.id === id)
  if (!r) throw new ApiError('not_found', `${CONTENT_NOUN[kind]} tidak ditemukan. Mungkin sudah dihapus.`)
  return r
}
/** Server-side checks the form can't do alone (uniqueness), plus a re-check of the Instagram permalink. */
function normalizeContent<K extends ContentKind>(kind: K, input: ContentInput<K>, id?: string, prev?: AnyRecord): ContentFields[K] {
  const fields: Record<string, string> = {}
  const others = contentList(kind).filter(r => r.id !== id)
  let out: ContentFields[ContentKind]
  if (kind === 'testimonials') {
    const t = input as ContentInput<'testimonials'>
    const url = t.instagramUrl ? normalizeInstagramUrl(t.instagramUrl) : null
    if (t.instagramUrl && !url) fields.instagramUrl = 'Bukan tautan post atau reel Instagram.'
    const oldPoster = (prev as ContentRecord<'testimonials'> | undefined)?.posterUrl ?? null
    const { poster, ...rest } = t
    out = { ...rest, instagramUrl: url, posterUrl: poster instanceof File ? URL.createObjectURL(poster) : poster === 'remove' ? null : oldPoster }
  } else out = { ...(input as ContentFields[ContentKind]) }
  if (kind === 'features') {
    const f = out as ContentFields['features']
    const dupe = f.featureKey && (others as ContentRecord<'features'>[]).find(r => r.featureKey === f.featureKey)
    if (dupe) fields.featureKey = `Mini-UI ini sudah dipakai fitur ${dupe.title}.`
  }
  if (kind === 'faq') {
    const q = out as ContentFields['faq']
    if ((others as ContentRecord<'faq'>[]).some(r => r.context === q.context && r.question.trim().toLowerCase() === q.question.trim().toLowerCase())) fields.question = 'Pertanyaan ini sudah ada di halaman yang sama.'
  }
  if (Object.keys(fields).length) throw new ApiError('validation', 'Periksa isian yang ditandai.', fields)
  return out as ContentFields[K]
}
let contentSeq = 100

let footer: FooterContent = {
  tagline: 'Undangan website dan bukutamu digital untuk hari istimewamu.',
  whatsapp: '085924540663', email: 'diamengundang@gmail.com',
  address: 'Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia', mapsUrl: 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8',
  instagramUrl: 'https://www.instagram.com/diamengundang/', tiktokUrl: 'https://www.tiktok.com/@diamengundang',
  groups: [
    { id: 'produk', title: 'Produk', links: [{ label: 'Undangan Digital', url: '/tema' }, { label: 'Bukutamu Digital', url: '/bukutamu' }] },
    { id: 'jelajahi', title: 'Jelajahi', links: [{ label: 'Testimoni', url: '/#testimoni' }, { label: 'Katalog', url: '/#katalog' }, { label: 'FAQ', url: '/#faq' }, { label: 'Konsultasi', url: '/#form-lead' }] },
    { id: 'legal', title: 'Legal', links: [{ label: 'Kebijakan Privasi', url: '/privacy-policy' }, { label: 'Syarat & Ketentuan', url: '/terms-and-conditions' }] },
  ],
  copyright: 'Copyright ©{year} All rights reserved | Diamengundang',
  updatedAt: ago(9 * 1440),
}

// Current code copy of /tema (TemaPage.tsx) and /bukutamu (BukutamuHero.tsx) + document titles from web/src/App.tsx.
// No meta descriptions exist per page yet, so they start empty.
let pages: ProductPage[] = [
  { key: 'tema', path: '/tema', heroTitle: 'Undangan Digital', heroTitleLine2: '', heroHighlight: '',
    heroSubtitle: 'Pilih tema undangan digital yang paling cocok dengan gaya acaramu. Daftar tema dan harga masih berupa contoh sampai katalog resmi tersedia.',
    seoTitle: 'Tema undangan | Diamengundang', seoDescription: '', ogImageUrl: null, updatedAt: ago(9 * 1440) },
  { key: 'bukutamu', path: '/bukutamu', heroTitle: 'Bukutamu digital,', heroTitleLine2: 'tamu datang tanpa antre', heroHighlight: 'tanpa antre',
    heroSubtitle: 'Catat kehadiran lewat QR atau selfie, pantau tamu yang hadir, dan atur meja dalam satu tempat.',
    seoTitle: 'Bukutamu digital | Diamengundang', seoDescription: '', ogImageUrl: null, updatedAt: ago(9 * 1440) },
]
function findPage(key: string) {
  const p = pages.find(x => x.key === key)
  if (!p) throw new ApiError('not_found', 'Halaman tidak ditemukan.')
  return p
}

/* ---------------------------------------------------------------- promotions */

/** Last second of the current WIB month, as ISO. */
const monthEnd = () => new Date(Date.parse(`${monthKey(1)}-01T00:00:00+07:00`) - 1000).toISOString()
const isLive = (p: { active: boolean; startsAt: string | null; endsAt: string | null }, now = Date.now()) =>
  p.active && !(p.startsAt && now < Date.parse(p.startsAt)) && !(p.endsAt && now > Date.parse(p.endsAt))

let announcement: Announcement = { text: 'Promo akhir tahun (contoh)', url: '/tema', color: 'dark', active: true, startsAt: null, endsAt: monthEnd(), updatedAt: ago(3 * 1440) }
let bookingPopup: BookingPopup = { active: true, startsAt: `${monthKey()}-01T00:00:00+07:00`, endsAt: monthEnd(), updatedAt: ago(3 * 1440) }
// Next month intentionally unset so the dashboard and popup page show the "isi kuota bulan depan" reminder.
let quotas: BookingQuota[] = [{ month: monthKey(), quota: 30, filled: 18 }]
const dateIn = (months: number, day: number) => `${monthKey(months)}-${String(day).padStart(2, '0')}`
// Same invented names as web/src/data/booking.ts, plus one form booking without consent yet.
let feed: BookingFeedItem[] = [
  { id: 'b-1', name: 'Raka & Nisa', eventDate: dateIn(3, 14), bookedAt: ago(18), source: 'form', consent: true },
  { id: 'b-2', name: 'Arga & Kirana', eventDate: dateIn(2, 20), bookedAt: ago(60), source: 'form', consent: false },
  { id: 'b-3', name: 'Dimas & Laras', eventDate: dateIn(2, 7), bookedAt: ago(104), source: 'form', consent: true },
  { id: 'b-4', name: 'Fajar & Intan', eventDate: null, bookedAt: ago(185), source: 'manual', consent: true },
  { id: 'b-5', name: 'Bima & Sekar', eventDate: dateIn(5, 21), bookedAt: ago(330), source: 'form', consent: true },
  { id: 'b-6', name: 'Yoga & Putri', eventDate: dateIn(4, 2), bookedAt: ago(1560), source: 'manual', consent: true },
]
const sortFeed = () => { feed = [...feed].sort((a, b) => b.bookedAt.localeCompare(a.bookedAt)) }
function checkSchedule(p: { startsAt: string | null; endsAt: string | null }) {
  if (p.startsAt && p.endsAt && Date.parse(p.endsAt) <= Date.parse(p.startsAt)) throw new ApiError('validation', 'Periksa isian yang ditandai.', { endsAt: 'Harus setelah waktu mulai.' })
}

/* ---------------------------------------------------------------- settings */

// Admin number = the one used across the site today (wa.me/6285924540663). Analytics IDs are not known yet, so empty.
let settings: SiteSettings = { leadRecipientWhatsapp: '085924540663', siteWhatsapp: '085924540663', ga4Id: '', metaPixelId: '', logoUrl: null, updatedAt: ago(9 * 1440) }

/* ---------------------------------------------------------------- dashboard */

function data(): DashboardData {
  const nextMonth = monthKey(1)
  if (hook() === 'empty') return {
    stats: { newLeads7d: 0, newLeadsToday: 0, failedLeads: 0, quota: null, activePromos: 0 },
    failedLeads: [], recentLeads: [],
    promos: { announcement: null, popup: null, nextMonth, nextMonthQuotaSet: false },
  }
  const today = wibDay(new Date().toISOString())
  const weekAgo = Date.now() - 7 * 864e5
  const failedLeads: FailedLead[] = leads.filter(l => l.status === 'gagal_kirim').map(l => {
    const f = failedChannels(l)
    const last = f.sort((a, b) => b.at.localeCompare(a.at))[0]
    return { id: l.id, name: l.name, channel: f.length > 1 ? 'keduanya' : f[0]?.channel ?? 'pelanggan', reason: last?.detail ?? 'Tidak ada keterangan', failedAt: last?.at ?? l.createdAt }
  })
  return {
    stats: {
      newLeads7d: leads.filter(l => new Date(l.createdAt).getTime() >= weekAgo).length,
      newLeadsToday: leads.filter(l => wibDay(l.createdAt) === today).length,
      failedLeads: failedLeads.length,
      quota: quotas.find(q => q.month === monthKey()) ?? null,
      activePromos: Number(isLive(announcement) && !!announcement.text.trim()) + Number(isLive(bookingPopup)),
    },
    failedLeads,
    recentLeads: leads.slice(0, 5).map(summary),
    promos: {
      announcement: announcement.text.trim() ? { live: isLive(announcement), text: announcement.text, endsAt: announcement.endsAt } : null,
      popup: { live: isLive(bookingPopup), endsAt: bookingPopup.endsAt },
      nextMonth, nextMonthQuotaSet: quotas.some(q => q.month === nextMonth),
    },
  }
}

function session(): AdminUser | null {
  return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) ? USER : null
}

export const mockApi: AdminApi = {
  async me() { await wait(150); return session() },
  async login({ email, password, remember }) {
    await wait(700)
    if (email.trim().toLowerCase() !== MOCK_CREDENTIALS.email || password !== MOCK_CREDENTIALS.password) {
      throw new ApiError('unauthorized', 'Email atau password salah.')
    }
    ;(remember ? localStorage : sessionStorage).setItem(KEY, '1')
    return USER
  },
  async logout() { await wait(200); sessionStorage.removeItem(KEY); localStorage.removeItem(KEY) },
  async forgotPassword() { await wait(700) },
  async resetPassword({ token }) {
    await wait(700)
    if (token === 'expired') throw new ApiError('token_invalid', 'Tautan sudah tidak berlaku.')
  },
  async dashboard() {
    await wait(500)
    guard()
    return data()
  },

  async listLeads(f) {
    await wait(350)
    guard()
    const base = filterLeads(f, false)
    const rows = f.status ? base.filter(l => l.status === f.status) : base
    const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
    const page = Math.min(Math.max(1, f.page ?? 1), pages)
    const counts = { semua: base.length, baru: 0, dihubungi: 0, selesai: 0, gagal_kirim: 0 }
    for (const l of base) counts[l.status]++
    return { items: rows.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(summary), total: rows.length, page, perPage: PER_PAGE, counts }
  },
  async getLead(id) { await wait(300); guard(); return detail(findLead(id)) },
  async updateLeadStatus(id, status) {
    await wait(400); guard()
    const l = findLead(id)
    l.status = status
    return detail(l)
  },
  async deleteLead(id) {
    await wait(500); guard()
    findLead(id)
    leads = leads.filter(l => l.id !== id)
  },
  async exportLeads(f) {
    await wait(600); guard()
    return leadsToXlsx(filterLeads(f).map(summary))
  },
  async resendLead(id) {
    await wait(900); guard()
    const l = findLead(id)
    const failed = failedChannels(l)
    if (!failed.length) { l.status = 'baru'; return detail(l) }
    const at = new Date().toISOString()
    const fail = hook() === 'resendfail'
    for (const m of failed) {
      l.messages.push({ id: `${id}-${m.channel}-${m.attempt + 1}`, channel: m.channel, attempt: m.attempt + 1, at,
        status: fail ? 'gagal' : 'terkirim', detail: fail ? 'StarSender timeout' : 'Terkirim (contoh respons StarSender)' })
    }
    if (fail) throw new ApiError('server', 'Kirim ulang gagal: StarSender timeout. Coba lagi sebentar lagi.')
    l.status = 'baru'
    return detail(l)
  },

  async listThemes() {
    await wait(350); guard()
    return hook() === 'empty' ? [] : [...themes].sort((a, b) => a.order - b.order)
  },
  async getTheme(id) { await wait(300); guard(); return { ...findTheme(id) } },
  async createTheme(input) {
    await wait(700); guard()
    validateTheme(input)
    let id = `t-${slug(input.name) || 'tema'}`
    while (themes.some(t => t.id === id)) id += '-2'
    const t: AdminTheme = { ...themeFields(input), id, coverUrl: applyCover(input, null), order: themes.length + 1, updatedAt: new Date().toISOString() }
    themes = [...themes, t]
    return { ...t }
  },
  async updateTheme(id, input) {
    await wait(700); guard()
    const cur = findTheme(id)
    validateTheme(input, id)
    const t: AdminTheme = { ...cur, ...themeFields(input), coverUrl: applyCover(input, cur.coverUrl), updatedAt: new Date().toISOString() }
    themes = themes.map(x => x.id === id ? t : x)
    return { ...t }
  },
  async deleteTheme(id) {
    await wait(500); guard()
    findTheme(id)
    themes = themes.filter(t => t.id !== id).sort((a, b) => a.order - b.order).map((t, i) => ({ ...t, order: i + 1 }))
  },
  async reorderThemes(ids) {
    await wait(300); guard()
    if (ids.length !== themes.length || ids.some(id => !themes.some(t => t.id === id))) throw new ApiError('validation', 'Daftar tema berubah. Muat ulang halaman.')
    themes = themes.map(t => ({ ...t, order: ids.indexOf(t.id) + 1 }))
  },

  async listPackages() {
    await wait(350); guard()
    return hook() === 'empty' ? [] : sortPackages(packages)
  },
  async getPackage(id) { await wait(300); guard(); return { ...findPackage(id) } },
  async createPackage(input) {
    await wait(600); guard()
    validatePackage(input)
    let id = `p-${input.usherMode}-${slug(input.name) || 'paket'}`
    while (packages.some(p => p.id === id)) id += '-2'
    const p: AdminPackage = { ...input, name: input.name.trim(), id, order: packages.filter(x => x.usherMode === input.usherMode).length + 1, updatedAt: new Date().toISOString() }
    packages = [...packages, p]
    return { ...p }
  },
  async updatePackage(id, input) {
    await wait(600); guard()
    const cur = findPackage(id)
    validatePackage(input, id)
    const moved = cur.usherMode !== input.usherMode
    const p: AdminPackage = { ...cur, ...input, name: input.name.trim(), order: moved ? Number.MAX_SAFE_INTEGER : cur.order, updatedAt: new Date().toISOString() }
    packages = renumber(packages.map(x => x.id === id ? p : x))
    return { ...findPackage(id) }
  },
  async deletePackage(id) {
    await wait(500); guard()
    findPackage(id)
    packages = renumber(packages.filter(p => p.id !== id))
  },
  async reorderPackages(mode, ids) {
    await wait(300); guard()
    const inMode = packages.filter(p => p.usherMode === mode)
    if (ids.length !== inMode.length || ids.some(id => !inMode.some(p => p.id === id))) throw new ApiError('validation', 'Daftar paket berubah. Muat ulang halaman.')
    packages = packages.map(p => p.usherMode === mode ? { ...p, order: ids.indexOf(p.id) + 1 } : p)
  },

  async listContent<K extends ContentKind>(kind: K) {
    await wait(350); guard()
    if (hook() === 'empty') return []
    return contentList(kind).map(r => ({ ...r })) as unknown as ContentRecord<K>[]
  },
  async getContent<K extends ContentKind>(kind: K, id: string) { await wait(300); guard(); return { ...findContent(kind, id) } as unknown as ContentRecord<K> },
  async createContent<K extends ContentKind>(kind: K, input: ContentInput<K>) {
    await wait(500); guard()
    const fields = normalizeContent(kind, input)
    const draft = { ...fields, id: `${kind.charAt(0)}-${++contentSeq}`, order: 0, updatedAt: new Date().toISOString() } as AnyRecord
    draft.order = contentList(kind).filter(r => scopeOf(kind, r) === scopeOf(kind, draft)).length + 1
    setContentList(kind, [...contentList(kind), draft])
    return { ...findContent(kind, draft.id) } as unknown as ContentRecord<K>
  },
  async updateContent<K extends ContentKind>(kind: K, id: string, input: ContentInput<K>) {
    await wait(500); guard()
    const cur = findContent(kind, id)
    const next = { ...cur, ...normalizeContent(kind, input, id, cur), updatedAt: new Date().toISOString() } as AnyRecord
    if (scopeOf(kind, next) !== scopeOf(kind, cur)) next.order = Number.MAX_SAFE_INTEGER
    setContentList(kind, contentList(kind).map(r => r.id === id ? next : r))
    return { ...findContent(kind, id) } as unknown as ContentRecord<K>
  },
  async setContentActive(kind, id, active) {
    await wait(300); guard()
    findContent(kind, id)
    setContentList(kind, contentList(kind).map(r => r.id === id ? { ...r, active, updatedAt: new Date().toISOString() } : r))
  },
  async deleteContent(kind, id) {
    await wait(400); guard()
    findContent(kind, id)
    setContentList(kind, contentList(kind).filter(r => r.id !== id))
  },
  async reorderContent(kind, ids) {
    await wait(300); guard()
    const first = contentList(kind).find(r => r.id === ids[0])
    const scope = first ? scopeOf(kind, first) : ''
    const inScope = contentList(kind).filter(r => scopeOf(kind, r) === scope)
    if (!first || ids.length !== inScope.length || inScope.some(r => !ids.includes(r.id))) throw new ApiError('validation', 'Daftar berubah. Muat ulang halaman.')
    setContentList(kind, contentList(kind).map(r => scopeOf(kind, r) === scope ? { ...r, order: ids.indexOf(r.id) + 1 } : r))
  },

  async getFooter() { await wait(350); guard(); return structuredClone(footer) },
  async updateFooter(input) {
    await wait(600); guard()
    if (!input.copyright.includes('{year}')) throw new ApiError('validation', 'Periksa isian yang ditandai.', { copyright: 'Harus memuat {year}.' })
    footer = { ...structuredClone(input), updatedAt: new Date().toISOString() }
    return structuredClone(footer)
  },

  async listPages() { await wait(300); guard(); return pages.map(p => ({ ...p })) },
  async getPage(key) { await wait(300); guard(); return { ...findPage(key) } },
  async updatePage(key, input) {
    await wait(600); guard()
    const cur = findPage(key)
    const { ogImage, ...rest } = input
    const title = `${rest.heroTitle} ${rest.heroTitleLine2}`
    if (rest.heroHighlight && !title.includes(rest.heroHighlight)) throw new ApiError('validation', 'Periksa isian yang ditandai.', { heroHighlight: 'Harus sama persis dengan kata di judul.' })
    const next: ProductPage = { ...cur, ...rest, ogImageUrl: ogImage instanceof File ? URL.createObjectURL(ogImage) : ogImage === 'remove' ? null : cur.ogImageUrl, updatedAt: new Date().toISOString() }
    pages = pages.map(p => p.key === key ? next : p)
    return { ...next }
  },

  async getAnnouncement() { await wait(300); guard(); return { ...announcement } },
  async updateAnnouncement(input) {
    await wait(500); guard()
    checkSchedule(input)
    announcement = { ...input, updatedAt: new Date().toISOString() }
    return { ...announcement }
  },
  async getBookingPopup() { await wait(300); guard(); return { ...bookingPopup } },
  async updateBookingPopup(input) {
    await wait(500); guard()
    checkSchedule(input)
    bookingPopup = { ...input, updatedAt: new Date().toISOString() }
    return { ...bookingPopup }
  },
  async listQuotas() { await wait(300); guard(); return hook() === 'empty' ? [] : quotas.map(q => ({ ...q })) },
  async saveQuota(input) {
    await wait(400); guard()
    if (input.filled > input.quota) throw new ApiError('validation', 'Periksa isian yang ditandai.', { filled: 'Tidak boleh lebih dari kuota.' })
    quotas = [...quotas.filter(q => q.month !== input.month), { ...input }].sort((a, b) => a.month.localeCompare(b.month))
    return { ...input }
  },
  async deleteQuota(month) { await wait(300); guard(); quotas = quotas.filter(q => q.month !== month) },
  async listBookingFeed() { await wait(300); guard(); return hook() === 'empty' ? [] : feed.map(f => ({ ...f })) },
  async createBookingFeedItem(input) {
    await wait(400); guard()
    const item: BookingFeedItem = { ...input, name: input.name.trim(), id: `b-${++contentSeq}`, source: 'manual' }
    feed = [...feed, item]; sortFeed()
    return { ...item }
  },
  async setBookingFeedConsent(id, consent) {
    await wait(300); guard()
    if (!feed.some(f => f.id === id)) throw new ApiError('not_found', 'Entri tidak ditemukan.')
    feed = feed.map(f => f.id === id ? { ...f, consent } : f)
  },
  async deleteBookingFeedItem(id) { await wait(300); guard(); feed = feed.filter(f => f.id !== id) },

  async getSettings() { await wait(300); guard(); return { ...settings } },
  async updateSettings(input) {
    await wait(600); guard()
    const { logo, ...rest } = input
    settings = { ...settings, ...rest, logoUrl: logo instanceof File ? URL.createObjectURL(logo) : logo === 'remove' ? null : settings.logoUrl, updatedAt: new Date().toISOString() }
    return { ...settings }
  },
}
