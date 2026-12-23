import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Lock } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Field } from '../../components/ui/field'
import { Alert, Spinner } from '../../components/ui/feedback'
import { ApiError, api } from '../../lib/api'
import { AuthHeading, AuthLayout, StatusIcon } from './AuthLayout'

const MIN = 8

/** /reset-password?token=…&email=… (Laravel password broker link). */
export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [errs, setErrs] = useState<{ pw1?: string; pw2?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [state, setState] = useState<'form' | 'done' | 'invalid'>(token && email ? 'form' : 'invalid')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errs = {}
    if (pw1.length < MIN) next.pw1 = `Minimal ${MIN} karakter.`
    if (pw2 !== pw1) next.pw2 = 'Password tidak sama.'
    setErrs(next); setError(null)
    if (next.pw1 || next.pw2) return
    setBusy(true)
    try {
      await api.resetPassword({ token, email, password: pw1, passwordConfirmation: pw2 })
      setState('done')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'token_invalid') setState('invalid')
      else if (err instanceof ApiError && err.fields.password) setErrs({ pw1: err.fields.password })
      else setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  if (state === 'done') return (
    <AuthLayout title="Password diperbarui">
      <StatusIcon tone="success"><CheckCircle2 /></StatusIcon>
      <AuthHeading title="Password diperbarui">Silakan masuk dengan password baru.</AuthHeading>
      <Button asChild size="lg"><Link to="/login">Ke halaman login</Link></Button>
    </AuthLayout>
  )

  if (state === 'invalid') return (
    <AuthLayout title="Tautan tidak berlaku">
      <StatusIcon tone="warning"><AlertTriangle /></StatusIcon>
      <AuthHeading title="Tautan sudah tidak berlaku">Tautan reset hanya bisa dipakai sekali dan berlaku 60 menit. Minta tautan baru.</AuthHeading>
      <Button asChild size="lg"><Link to="/forgot-password">Minta tautan baru</Link></Button>
    </AuthLayout>
  )

  return (
    <AuthLayout title="Buat password baru">
      <AuthHeading title="Buat password baru">Untuk akun <b className="text-foreground">{email}</b>.</AuthHeading>
      {error && <Alert tone="danger">{error}</Alert>}
      <form className="grid gap-4" noValidate onSubmit={onSubmit}>
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <Field label="Password baru" type="password" autoComplete="new-password" icon={<Lock aria-hidden="true" />} hint={`Minimal ${MIN} karakter.`} value={pw1} onChange={e => setPw1(e.target.value)} error={errs.pw1} required />
        <Field label="Ulangi password baru" type="password" autoComplete="new-password" icon={<Lock aria-hidden="true" />} value={pw2} onChange={e => setPw2(e.target.value)} error={errs.pw2} required />
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>{busy ? <><Spinner />Menyimpan…</> : 'Simpan password'}</Button>
      </form>
    </AuthLayout>
  )
}
