import {
  ApiError,
  type AdminApi, type AdminTheme, type AdminUser, type DashboardData, type FailedLead, type LeadDetail, type LeadFilter,
  type LeadSource, type LeadStatus, type LeadSummary, type MessageChannel, type MessageLog, type ThemeCategory, type ThemeInput,
} from './types'
import { buildXlsx } from './xlsx'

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
  const lines = rows.map(l => [l.name, l.whatsapp, l.eventDate, l.city, SOURCE_LABEL[l.source], l.sourceOther ?? '', STATUS_LABEL[l.status], time.format(new Date(l.createdAt))])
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
      quota: { month: monthKey(), quota: 30, filled: 18 },
      activePromos: 2,
    },
    failedLeads,
    recentLeads: leads.slice(0, 5).map(summary),
    promos: {
      announcement: { live: true, text: 'Diskon akhir tahun 30%', endsAt: '2026-12-31T16:59:00Z' },
      popup: { live: true, endsAt: '2027-01-05T16:59:00Z' },
      nextMonth, nextMonthQuotaSet: false,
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
}
