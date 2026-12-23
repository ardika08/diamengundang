import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, type AdminUser } from './api'

type AuthState = {
  user: AdminUser | null
  status: 'loading' | 'signed_in' | 'signed_out'
  /** Why the user was signed out, shown once on /login. */
  notice: 'logout' | 'expired' | null
  login: (input: { email: string; password: string; remember: boolean }) => Promise<void>
  logout: () => Promise<void>
  /** Call when an API request returns `unauthorized` mid-session. */
  expire: () => void
  clearNotice: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [status, setStatus] = useState<AuthState['status']>('loading')
  const [notice, setNotice] = useState<AuthState['notice']>(null)

  useEffect(() => {
    let alive = true
    api.me()
      .then(u => { if (alive) { setUser(u); setStatus(u ? 'signed_in' : 'signed_out') } })
      .catch(() => { if (alive) setStatus('signed_out') })
    return () => { alive = false }
  }, [])

  const login = useCallback<AuthState['login']>(async input => {
    const u = await api.login(input)
    setUser(u); setStatus('signed_in'); setNotice(null)
  }, [])
  const logout = useCallback(async () => {
    try { await api.logout() } finally { setUser(null); setStatus('signed_out'); setNotice('logout') }
  }, [])
  const expire = useCallback(() => { setUser(null); setStatus('signed_out'); setNotice('expired') }, [])
  const clearNotice = useCallback(() => setNotice(null), [])

  const value = useMemo(() => ({ user, status, notice, login, logout, expire, clearNotice }), [user, status, notice, login, logout, expire, clearNotice])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}

/** Guards CMS routes; signed-out visitors go to /login?next=<path>. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const loc = useLocation()
  if (status === 'loading') return <FullPageSpinner />
  if (status === 'signed_out') return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return <>{children}</>
}

/** Auth pages bounce signed-in admins to the dashboard. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const loc = useLocation()
  if (status === 'loading') return <FullPageSpinner />
  if (status === 'signed_in') {
    const next = new URLSearchParams(loc.search).get('next')
    return <Navigate to={next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'} replace />
  }
  return <>{children}</>
}

function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <span className="inline-block size-6 animate-spin rounded-full border-2 border-border border-t-primary" aria-hidden="true" />
      <span className="sr-only">Memuat…</span>
    </div>
  )
}
