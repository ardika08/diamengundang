import { ApiError, type AdminApi, type AdminTheme, type AdminUser, type DashboardData, type LeadDetail, type LeadFilter, type LeadPage, type ThemeInput } from './types'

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

/** Maps Laravel snake_case validation keys to the form's field names. */
const FIELD_ALIAS: Record<string, string> = { normal_price: 'normalPrice', discount_price: 'discountPrice', checkout_url: 'checkoutUrl', demo_url: 'demoUrl', best_seller: 'bestSeller' }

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
  }
}
