import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Field } from '../../components/ui/field'
import { Alert, Spinner } from '../../components/ui/feedback'
import { API_MODE, ApiError } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { AuthHeading, AuthLayout } from './AuthLayout'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** PRD §4.4: email + password, show/hide, "Lupa password?". Failure = one generic message (no enumeration). */
export function LoginPage() {
  const { login, notice, clearNotice } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [fieldErr, setFieldErr] = useState<{ email?: string; password?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs: typeof fieldErr = {}
    if (!email.trim()) errs.email = 'Email wajib diisi.'
    else if (!EMAIL_RE.test(email.trim())) errs.email = 'Format email belum benar.'
    if (!password) errs.password = 'Password wajib diisi.'
    setFieldErr(errs)
    setError(null)
    if (errs.email || errs.password) {
      document.getElementById(errs.email ? 'login-email' : 'login-password')?.querySelector('input')?.focus()
      return
    }
    setBusy(true)
    clearNotice()
    try {
      await login({ email: email.trim(), password, remember })
      // GuestOnly redirects to ?next= or /dashboard once the session flips to signed_in.
    } catch (err) {
      setPassword('')
      if (err instanceof ApiError && err.kind === 'unauthorized') setError('Email atau password salah. Periksa lagi, atau atur ulang password.')
      else setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Masuk">
      <AuthHeading title="Masuk ke Admin">Pakai email dan password akun admin Diamengundang.</AuthHeading>
      {notice === 'logout' && <Alert tone="success">Kamu sudah keluar.</Alert>}
      {notice === 'expired' && <Alert tone="info">Sesi berakhir. Silakan masuk lagi.</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}
      {API_MODE === 'mock' && (
        <Alert tone="info"><b>Mode dev, data tiruan.</b> Masuk dengan <code>admin@diamengundang.id</code> / <code>admin12345</code>. Tidak tampil di build produksi.</Alert>
      )}
      <form className="grid gap-4" noValidate onSubmit={onSubmit}>
        <div id="login-email"><Field label="Email" type="email" autoComplete="username" icon={<Mail aria-hidden="true" />} value={email} onChange={e => setEmail(e.target.value)} error={fieldErr.email} required /></div>
        <div id="login-password"><Field label="Password" type="password" autoComplete="current-password" icon={<Lock aria-hidden="true" />} value={password} onChange={e => setPassword(e.target.value)} error={fieldErr.password} required /></div>
        <div className="flex items-center justify-between gap-3 text-[13.5px]">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2"><input type="checkbox" className="size-[18px] accent-primary" checked={remember} onChange={e => setRemember(e.target.checked)} />Ingat saya</label>
          <Link to="/forgot-password" className="inline-flex min-h-11 items-center font-semibold text-primary">Lupa password?</Link>
        </div>
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>{busy ? <><Spinner />Memeriksa…</> : 'Masuk'}</Button>
      </form>
    </AuthLayout>
  )
}
