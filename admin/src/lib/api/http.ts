import { ApiError, type AdminApi, type AdminPackage, type ContentInput, type ContentKind, type FooterContent, type PackageInput, type ProductPage, type ProductPageInput, type Announcement, type BookingPopup, type BookingQuota, type BookingFeedItem, type SiteSettings, type AdminTheme, type AdminUser, type DashboardData, type LeadDetail, type LeadFilter, type LeadPage, type ThemeInput } from './types'

/**
 * Laravel adapter (Sanctum SPA cookie auth). Endpoint paths are the PROPOSED contract in admin/README.md;
 * adjust here once the backend exists. Only non-secret config (`VITE_ADMIN_API_URL`) lives in the frontend.
 */
const TIMEOUT_MS = 15000

function xsrf() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : ''
}

function leadQuery(f: LeadFilter) {
  const p = new URLSearchParams()
  if (f.q?.trim()) p.set('q', f.q.trim())
  if (f.status) p.set('status', f.status)
  if (f.from) p.set('from', f.from)
  if (f.to) p.set('to', f.to)
  if (f.page && f.page > 1) p.set('page', String(f.page))
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Theme payload as multipart so the cover file travels with the fields (Laravel: `_method=PUT` for updates). */
function themeForm(input: ThemeInput, method?: 'PUT') {
  const fd = new FormData()
  if (method) fd.set('_method', method)
  fd.set('name', input.name)
  fd.set('category', input.category)
  fd.set('normal_price', String(input.normalPrice))
  fd.set('discount_price', input.discountPrice === null ? '' : String(input.discountPrice))
  fd.set('best_seller', input.bestSeller ? '1' : '0')
  fd.set('description', input.description)
  input.features.forEach((f, i) => fd.set(`features[${i}]`, f))
  fd.set('checkout_url', input.checkoutUrl)
  fd.set('demo_url', input.demoUrl ?? '')
  if (input.cover instanceof File) fd.set('cover', input.cover)
  if (input.cover === 'remove') fd.set('remove_cover', '1')
  return fd
}

const packageBody = (p: PackageInput) => ({
  name: p.name, usher_mode: p.usherMode, description: p.description, normal_price: p.normalPrice,
  discount_price: p.discountPrice, popular: p.popular, features: p.features,
})

const CONTENT_PATH: Record<ContentKind, string> = { activity: 'recent-activities', testimonials: 'testimonials', features: 'features', faq: 'faqs' }
const toSnake = (k: string) => k.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`)
/** Shallow camelCase → snake_case for JSON bodies (nested arrays/objects keep their own keys). */
const snake = (o: object) => Object.fromEntries(Object.entries(o).map(([k, v]) => [toSnake(k), v]))

/** Testimonials go as multipart (poster file); everything else as JSON. */
function contentBody<K extends ContentKind>(kind: K, input: ContentInput<K>, method?: 'PUT') {
  if (kind !== 'testimonials') return snake(input)
  const t = input as ContentInput<'testimonials'>
  const fd = new FormData()
  if (method) fd.set('_method', method)
  fd.set('instagram_url', t.instagramUrl ?? '')
  fd.set('handle', t.handle)
  fd.set('name', t.name)
  fd.set('quote', t.quote)
  fd.set('active', t.active ? '1' : '0')
  if (t.poster instanceof File) fd.set('poster', t.poster)
  if (t.poster === 'remove') fd.set('remove_poster', '1')
  return fd
}

/** Product page settings as multipart (share image), `_method=PUT`. */
function pageForm(p: ProductPageInput) {
  const fd = new FormData()
  fd.set('_method', 'PUT')
  for (const k of ['heroTitle', 'heroTitleLine2', 'heroHighlight', 'heroSubtitle', 'seoTitle', 'seoDescription'] as const) fd.set(toSnake(k), p[k])
  if (p.ogImage instanceof File) fd.set('og_image', p.ogImage)
  if (p.ogImage === 'remove') fd.set('remove_og_image', '1')
  return fd
}

/** Maps Laravel snake_case validation keys to the form's field names. */
const FIELD_ALIAS: Record<string, string> = {
  normal_price: 'normalPrice', discount_price: 'discountPrice', checkout_url: 'checkoutUrl', demo_url: 'demoUrl', best_seller: 'bestSeller', usher_mode: 'usherMode',
  instagram_url: 'instagramUrl', feature_key: 'featureKey', maps_url: 'mapsUrl', tiktok_url: 'tiktokUrl',
  hero_title: 'heroTitle', hero_title_line2: 'heroTitleLine2', hero_highlight: 'heroHighlight', hero_subtitle: 'heroSubtitle', seo_title: 'seoTitle', seo_description: 'seoDescription', og_image: 'ogImage', starts_at: 'startsAt', ends_at: 'endsAt', event_date: 'eventDate', booked_at: 'bookedAt', lead_recipient_whatsapp: 'leadRecipientWhatsapp', site_whatsapp: 'siteWhatsapp', ga4_id: 'ga4Id', meta_pixel_id: 'metaPixelId',
}

export function createHttpApi(base: string): AdminApi {
  const url = (path: string) => `${base.replace(/\/$/, '')}${path}`

  async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    const isForm = body instanceof FormData
    let res: Response
    try {
      res = await fetch(url(path), {
        method, credentials: 'include', signal: ctrl.signal,
        headers: { Accept: 'application/json', ...(isForm || body === undefined ? {} : { 'Content-Type': 'application/json' }), 'X-Requested-With': 'XMLHttpRequest', 'X-XSRF-TOKEN': xsrf() },
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      })
    } catch {
      throw new ApiError('network', 'Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.')
    } finally {
      clearTimeout(timer)
    }
    if (res.ok) return res
    const json = await res.json().catch(() => ({}))
    if (res.status === 401 || res.status === 419) throw new ApiError('unauthorized', json.message ?? 'Sesi berakhir. Silakan masuk lagi.')
    if (res.status === 404) throw new ApiError('not_found', 'Data tidak ditemukan. Mungkin sudah dihapus.')
    if (res.status === 429) throw new ApiError('throttled', 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.')
    if (res.status === 422) {
      const fields = Object.fromEntries(Object.entries(json.errors ?? {}).map(([k, v]) => [FIELD_ALIAS[k] ?? k, Array.isArray(v) ? String(v[0]) : String(v)]))
      const kind = fields.token ? 'token_invalid' : 'validation'
      throw new ApiError(kind, json.message ?? 'Periksa isian lalu coba lagi.', fields)
    }
    throw new ApiError('server', json.message ?? 'Terjadi kesalahan di server. Coba lagi sebentar lagi.')
  }

  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await send(method, path, body)
    if (res.status === 204) return undefined as T
    return (await res.json().catch(() => ({}))) as T
  }

  const csrf = () => fetch(url('/sanctum/csrf-cookie'), { credentials: 'include' }).catch(() => { throw new ApiError('network', 'Tidak bisa terhubung ke server.') })

  return {
    async me() {
      try { return (await request<{ user: AdminUser }>('GET', '/api/admin/me')).user }
      catch (e) { if (e instanceof ApiError && e.kind === 'unauthorized') return null; throw e }
    },
    async login(input) { await csrf(); return (await request<{ user: AdminUser }>('POST', '/api/admin/login', input)).user },
    async logout() { await request('POST', '/api/admin/logout') },
    async forgotPassword(email) { await csrf(); await request('POST', '/api/admin/forgot-password', { email }) },
    async resetPassword(input) {
      await csrf()
      await request('POST', '/api/admin/reset-password', { token: input.token, email: input.email, password: input.password, password_confirmation: input.passwordConfirmation })
    },
    dashboard: () => request<DashboardData>('GET', '/api/admin/dashboard'),

    listLeads: f => request<LeadPage>('GET', `/api/admin/leads${leadQuery(f)}`),
    getLead: id => request<LeadDetail>('GET', `/api/admin/leads/${encodeURIComponent(id)}`),
    updateLeadStatus: (id, status) => request<LeadDetail>('PATCH', `/api/admin/leads/${encodeURIComponent(id)}`, { status }),
    async deleteLead(id) { await request('DELETE', `/api/admin/leads/${encodeURIComponent(id)}`) },
    async exportLeads(f) { return (await send('GET', `/api/admin/leads/export${leadQuery({ ...f, page: undefined })}`)).blob() },
    resendLead: id => request<LeadDetail>('POST', `/api/admin/leads/${encodeURIComponent(id)}/resend`),

    listThemes: () => request<AdminTheme[]>('GET', '/api/admin/themes'),
    getTheme: id => request<AdminTheme>('GET', `/api/admin/themes/${encodeURIComponent(id)}`),
    createTheme: input => request<AdminTheme>('POST', '/api/admin/themes', themeForm(input)),
    updateTheme: (id, input) => request<AdminTheme>('POST', `/api/admin/themes/${encodeURIComponent(id)}`, themeForm(input, 'PUT')),
    async deleteTheme(id) { await request('DELETE', `/api/admin/themes/${encodeURIComponent(id)}`) },
    async reorderThemes(ids) { await request('PUT', '/api/admin/themes/order', { ids }) },

    listPackages: () => request<AdminPackage[]>('GET', '/api/admin/guestbook-packages'),
    getPackage: id => request<AdminPackage>('GET', `/api/admin/guestbook-packages/${encodeURIComponent(id)}`),
    createPackage: input => request<AdminPackage>('POST', '/api/admin/guestbook-packages', packageBody(input)),
    updatePackage: (id, input) => request<AdminPackage>('PUT', `/api/admin/guestbook-packages/${encodeURIComponent(id)}`, packageBody(input)),
    async deletePackage(id) { await request('DELETE', `/api/admin/guestbook-packages/${encodeURIComponent(id)}`) },
    async reorderPackages(mode, ids) { await request('PUT', '/api/admin/guestbook-packages/order', { usher_mode: mode, ids }) },

    listContent: kind => request('GET', `/api/admin/${CONTENT_PATH[kind]}`),
    getContent: (kind, id) => request('GET', `/api/admin/${CONTENT_PATH[kind]}/${encodeURIComponent(id)}`),
    createContent: (kind, input) => request('POST', `/api/admin/${CONTENT_PATH[kind]}`, contentBody(kind, input)),
    updateContent: (kind, id, input) => kind === 'testimonials'
      ? request('POST', `/api/admin/${CONTENT_PATH[kind]}/${encodeURIComponent(id)}`, contentBody(kind, input, 'PUT'))
      : request('PUT', `/api/admin/${CONTENT_PATH[kind]}/${encodeURIComponent(id)}`, contentBody(kind, input)),
    async setContentActive(kind, id, active) { await request('PATCH', `/api/admin/${CONTENT_PATH[kind]}/${encodeURIComponent(id)}`, { active }) },
    async deleteContent(kind, id) { await request('DELETE', `/api/admin/${CONTENT_PATH[kind]}/${encodeURIComponent(id)}`) },
    async reorderContent(kind, ids) { await request('PUT', `/api/admin/${CONTENT_PATH[kind]}/order`, { ids }) },

    getFooter: () => request<FooterContent>('GET', '/api/admin/footer'),
    updateFooter: input => request<FooterContent>('PUT', '/api/admin/footer', snake(input)),

    listPages: () => request<ProductPage[]>('GET', '/api/admin/pages'),
    getPage: key => request<ProductPage>('GET', `/api/admin/pages/${encodeURIComponent(key)}`),
    updatePage: (key, input) => request<ProductPage>('POST', `/api/admin/pages/${encodeURIComponent(key)}`, pageForm(input)),

    getAnnouncement: () => request<Announcement>('GET', '/api/admin/announcement'),
    updateAnnouncement: input => request<Announcement>('PUT', '/api/admin/announcement', snake(input)),

    getBookingPopup: () => request<BookingPopup>('GET', '/api/admin/booking/popup'),
    updateBookingPopup: input => request<BookingPopup>('PUT', '/api/admin/booking/popup', snake(input)),
    listQuotas: () => request<BookingQuota[]>('GET', '/api/admin/booking/quotas'),
    saveQuota: q => request<BookingQuota>('PUT', `/api/admin/booking/quotas/${encodeURIComponent(q.month)}`, { quota: q.quota, filled: q.filled }),
    async deleteQuota(month) { await request('DELETE', `/api/admin/booking/quotas/${encodeURIComponent(month)}`) },
    listBookingFeed: () => request<BookingFeedItem[]>('GET', '/api/admin/booking/feed'),
    createBookingFeedItem: input => request<BookingFeedItem>('POST', '/api/admin/booking/feed', snake(input)),
    async setBookingFeedConsent(id, consent) { await request('PATCH', `/api/admin/booking/feed/${encodeURIComponent(id)}`, { consent }) },
    async deleteBookingFeedItem(id) { await request('DELETE', `/api/admin/booking/feed/${encodeURIComponent(id)}`) },

    getSettings: () => request<SiteSettings>('GET', '/api/admin/settings'),
    updateSettings(input) {
      const fd = new FormData()
      fd.set('_method', 'PUT')
      fd.set('lead_recipient_whatsapp', input.leadRecipientWhatsapp)
      fd.set('site_whatsapp', input.siteWhatsapp)
      fd.set('ga4_id', input.ga4Id)
      fd.set('meta_pixel_id', input.metaPixelId)
      if (input.logo instanceof File) fd.set('logo', input.logo)
      if (input.logo === 'remove') fd.set('remove_logo', '1')
      return request<SiteSettings>('POST', '/api/admin/settings', fd)
    },
  }
}
