import { ApiError, type AdminApi } from './types'
import { createHttpApi } from './http'

export * from './types'

const BASE = import.meta.env.VITE_ADMIN_API_URL as string | undefined

/** Production build without an API URL: every call fails honestly. Never a fake login or fake data. */
const notConfigured: AdminApi = new Proxy({} as AdminApi, {
  get: (_t, prop) => prop === 'me'
    ? async () => null
    : async () => { throw new ApiError('not_configured', 'API admin belum dikonfigurasi (VITE_ADMIN_API_URL).') },
})

async function resolveApi(): Promise<AdminApi> {
  if (BASE) return createHttpApi(BASE)
  // `import.meta.env.DEV` is statically false in production, so the mock module is tree-shaken out.
  if (import.meta.env.DEV) return (await import('./mock')).mockApi
  return notConfigured
}

const ready = resolveApi()

/** Lazily-resolved API facade (keeps the mock out of production bundles). */
export const api: AdminApi = new Proxy({} as AdminApi, {
  get: (_t, prop: keyof AdminApi) => async (...args: unknown[]) => {
    const impl = await ready
    return (impl[prop] as (...a: unknown[]) => Promise<unknown>)(...args)
  },
})

export const API_MODE: 'http' | 'mock' | 'not_configured' = BASE ? 'http' : import.meta.env.DEV ? 'mock' : 'not_configured'
