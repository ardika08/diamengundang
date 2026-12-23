export type LeadSource = 'teman' | 'instagram' | 'tiktok' | 'undangan_teman' | 'vendor' | 'lainnya'

export type LeadField = 'name' | 'whatsapp' | 'eventDate' | 'city' | 'source' | 'sourceOther'

export type LeadFormValues = Record<LeadField, string>

export type LeadPayload = {
  name: string
  whatsapp: string
  eventDate: string
  city: string
  source: LeadSource
  sourceOther?: string
  website: string
  origin?: 'landing'
}

/** /booking form: only name + WhatsApp are required; `theme` is a theme id from the catalog. */
export type BookingPayload = {
  origin: 'booking'
  name: string
  whatsapp: string
  eventDate?: string
  city?: string
  theme?: string
  website: string
}

export type LeadFailureReason = 'not-configured' | 'server' | 'timeout' | 'network'

export type LeadResult = { ok: true } | { ok: false; reason: LeadFailureReason }

export type LeadCleaned = {
  name: string
  whatsapp: string
  eventDate: string
  city: string
  source: LeadSource | ''
  sourceOther: string
}

export const LEAD_FIELD_ORDER: readonly LeadField[] = ['name', 'whatsapp', 'eventDate', 'city', 'source', 'sourceOther']

export const LEAD_SOURCES: ReadonlyArray<{ value: LeadSource; label: string }> = [
  { value: 'teman', label: 'Rekomendasi teman' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'undangan_teman', label: 'Undangan teman' },
  { value: 'vendor', label: 'Vendor partner' },
  { value: 'lainnya', label: 'Lainnya' },
]

export const LEAD_MESSAGES = {
  nameRequired: 'Nama wajib diisi.',
  nameMin: 'Nama minimal 2 karakter.',
  nameMax: 'Nama maksimal 80 karakter.',
  waRequired: 'Nomor WhatsApp wajib diisi.',
  waDigits: 'Nomor WhatsApp hanya boleh berisi angka.',
  waPrefix: 'Nomor WhatsApp harus diawali 08.',
  waLength: 'Nomor WhatsApp harus 10–14 digit.',
  dateRequired: 'Tanggal acara wajib diisi.',
  dateInvalid: 'Format tanggal acara tidak dikenali.',
  datePast: 'Tanggal acara tidak boleh sebelum hari ini.',
  cityRequired: 'Kota asal wajib diisi.',
  cityMin: 'Kota asal minimal 2 karakter.',
  cityMax: 'Kota asal maksimal 60 karakter.',
  sourceRequired: 'Pilih salah satu sumber terlebih dahulu.',
  sourceInvalid: 'Pilihan sumber tidak dikenali.',
  sourceOtherRequired: 'Sumber lainnya wajib diisi.',
  sourceOtherMin: 'Sumber lainnya minimal 2 karakter.',
  sourceOtherMax: 'Sumber lainnya maksimal 80 karakter.',
  summaryTitle: 'Periksa kembali data berikut:',
  serverError: 'Data belum terkirim. Coba lagi sebentar lagi.',
  serverSub: 'Isianmu masih tersimpan di form ini.',
  retry: 'Coba lagi',
  waConverted: 'Disesuaikan otomatis ke format 08: ',
  success: 'Data berhasil dikirim. Admin Diamengundang akan menghubungi Anda melalui WhatsApp.',
  successAgain: 'Kirim data lain',
} as const

const PHONE_RE = /^08\d{8,12}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
export const LEAD_SIM_DELAY_MS = 900
const LEAD_TIMEOUT_MS = 10_000

const collapse = (value: string) => value.trim().replace(/\s+/g, ' ')

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date as YYYY-MM-DD (never UTC, so "today" matches the visitor's clock). */
export function todayISO(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatEventDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  try {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date)
  } catch {
    return iso
  }
}

/** Strips spaces and `- . ( )`; converts a leading `+62` / `62` to `08`. */
export function normalizePhone(raw: string): { value: string; converted: boolean } {
  let value = raw.trim().replace(/[\s\-().]/g, '')
  let converted = false
  if (value.startsWith('+62')) {
    value = `0${value.slice(3)}`
    converted = true
  } else if (value.startsWith('62')) {
    value = `0${value.slice(2)}`
    converted = true
  }
  return { value, converted }
}

export function validateLeadField(
  field: LeadField,
  raw: string,
  all?: Pick<LeadFormValues, 'source'>,
): { value: string; error: string; converted?: boolean } {
  const s = raw ?? ''
  switch (field) {
    case 'name': {
      const value = collapse(s)
      if (!value) return { value, error: LEAD_MESSAGES.nameRequired }
      if (value.length < 2) return { value, error: LEAD_MESSAGES.nameMin }
      if (value.length > 80) return { value, error: LEAD_MESSAGES.nameMax }
      return { value, error: '' }
    }
    case 'whatsapp': {
      if (!s.trim()) return { value: '', error: LEAD_MESSAGES.waRequired, converted: false }
      const phone = normalizePhone(s)
      if (!/^\+?\d+$/.test(phone.value)) return { value: phone.value, error: LEAD_MESSAGES.waDigits, converted: false }
      if (!phone.value.startsWith('08')) return { value: phone.value, error: LEAD_MESSAGES.waPrefix, converted: phone.converted }
      if (!PHONE_RE.test(phone.value)) return { value: phone.value, error: LEAD_MESSAGES.waLength, converted: phone.converted }
      return { value: phone.value, error: '', converted: phone.converted }
    }
    case 'eventDate': {
      const value = s.trim()
      if (!value) return { value: '', error: LEAD_MESSAGES.dateRequired }
      if (!DATE_RE.test(value)) return { value, error: LEAD_MESSAGES.dateInvalid }
      const parsed = new Date(`${value}T00:00:00`)
      if (Number.isNaN(parsed.getTime()) || todayISO(parsed) !== value) return { value, error: LEAD_MESSAGES.dateInvalid }
      if (value < todayISO()) return { value, error: LEAD_MESSAGES.datePast }
      return { value, error: '' }
    }
    case 'city': {
      const value = collapse(s)
      if (!value) return { value, error: LEAD_MESSAGES.cityRequired }
      if (value.length < 2) return { value, error: LEAD_MESSAGES.cityMin }
      if (value.length > 60) return { value, error: LEAD_MESSAGES.cityMax }
      return { value, error: '' }
    }
    case 'source': {
      const value = s.trim()
      if (!value) return { value: '', error: LEAD_MESSAGES.sourceRequired }
      if (!LEAD_SOURCES.some(option => option.value === value)) return { value, error: LEAD_MESSAGES.sourceInvalid }
      return { value, error: '' }
    }
    case 'sourceOther': {
      if ((all?.source ?? '').trim() !== 'lainnya') return { value: '', error: '' }
      const value = collapse(s)
      if (!value) return { value, error: LEAD_MESSAGES.sourceOtherRequired }
      if (value.length < 2) return { value, error: LEAD_MESSAGES.sourceOtherMin }
      if (value.length > 80) return { value, error: LEAD_MESSAGES.sourceOtherMax }
      return { value, error: '' }
    }
  }
}

export function validateLead(values: LeadFormValues): { errors: Partial<Record<LeadField, string>>; cleaned: LeadCleaned } {
  const errors: Partial<Record<LeadField, string>> = {}
  for (const field of LEAD_FIELD_ORDER) {
    const result = validateLeadField(field, values[field], values)
    if (result.error) errors[field] = result.error
  }
  const rawSource = values.source.trim()
  const source = LEAD_SOURCES.some(option => option.value === rawSource) ? (rawSource as LeadSource) : ''
  return {
    errors,
    cleaned: {
      name: collapse(values.name),
      whatsapp: normalizePhone(values.whatsapp).value,
      eventDate: values.eventDate.trim(),
      city: collapse(values.city),
      source,
      sourceOther: source === 'lainnya' ? collapse(values.sourceOther) : '',
    },
  }
}

export function sourceLabel(source: string): string {
  return LEAD_SOURCES.find(option => option.value === source)?.label ?? source
}

/**
 * Sends a lead. With `VITE_LEAD_ENDPOINT` set: JSON POST with a 10s abort timeout; any non-2xx
 * response is a failure. Without it: dev simulates success after ~900ms (no request), while a
 * production build reports `not-configured` so a real lead is never silently lost.
 */
export async function submitLead(payload: LeadPayload | BookingPayload): Promise<LeadResult> {
  // VITE_LEAD_ENDPOINT wins; otherwise the Laravel API's POST /api/leads when VITE_API_URL is set.
  const apiBase = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').trim().replace(/\/$/, '')
  const endpoint = ((import.meta.env.VITE_LEAD_ENDPOINT as string | undefined) ?? '').trim() || (apiBase ? `${apiBase}/api/leads` : '')
  if (endpoint) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), LEAD_TIMEOUT_MS)
    try {
      // Laravel endpoint must persist the lead before calling StarSender (PRD §6.2).
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      if (!response.ok) return { ok: false, reason: 'server' }
      return { ok: true }
    } catch (error) {
      const aborted = error instanceof DOMException && error.name === 'AbortError'
      return { ok: false, reason: aborted ? 'timeout' : 'network' }
    } finally {
      clearTimeout(timer)
    }
  }
  if (import.meta.env.DEV) {
    await new Promise(resolve => setTimeout(resolve, LEAD_SIM_DELAY_MS))
    // Dev-only hook for verify.mjs: /?leadFail=1 simulates an unreachable endpoint.
    if (new URLSearchParams(window.location.search).get('leadFail') === '1') return { ok: false, reason: 'server' }
    console.info('[lead] VITE_LEAD_ENDPOINT belum diatur: simulasi sukses (mode dev), tidak ada request dikirim.')
    return { ok: true }
  }
  return { ok: false, reason: 'not-configured' }
}
