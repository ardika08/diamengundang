import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Field } from '../../components/ui/field'
import { Alert, Spinner } from '../../components/ui/feedback'
import { ApiError, api } from '../../lib/api'
import { AuthHeading, AuthLayout, StatusIcon } from './AuthLayout'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COOLDOWN_S = 60

function BackToLogin() {
  return <Link to="/login" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke login</Link>
}

/** Mailketing reset (PRD §4.4). The "sent" message is identical whether or not the email exists. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldErr, setFieldErr] = useState<string>()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (!cooldown) return
    const t = setTimeout(() => setCooldown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  async function send() {
    setBusy(true); setError(null)
    try { await api.forgotPassword(email.trim()); setSent(true); setCooldown(COOLDOWN_S) }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.') }
    finally { setBusy(false) }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const v = email.trim()
    const msg = !v ? 'Email wajib diisi.' : !EMAIL_RE.test(v) ? 'Format email belum benar.' : undefined
    setFieldErr(msg)
    if (msg) { (e.currentTarget as HTMLFormElement).querySelector('input')?.focus(); return }
    void send()
  }

  if (sent) return (
    <AuthLayout title="Cek email">
      <StatusIcon tone="primary"><Mail /></StatusIcon>
      <AuthHeading title="Cek email kamu">Kalau email tersebut terdaftar sebagai admin, tautan reset password sudah dikirim. Tautan berlaku 60 menit. Cek juga folder spam.</AuthHeading>
      {error && <Alert tone="danger">{error}</Alert>}
      <Button variant="outline" size="lg" disabled={busy || cooldown > 0} onClick={() => void send()}>
        {busy ? 'Mengirim…' : cooldown > 0 ? `Kirim ulang dalam ${cooldown} detik` : 'Kirim ulang tautan'}
      </Button>
      <BackToLogin />
    </AuthLayout>
  )

  return (
    <AuthLayout title="Lupa password">
      <BackToLogin />
      <AuthHeading title="Lupa password">Masukkan email akun admin. Kami kirim tautan untuk membuat password baru.</AuthHeading>
      {error && <Alert tone="danger">{error}</Alert>}
      <form className="grid gap-4" noValidate onSubmit={onSubmit}>
        <Field label="Email" type="email" autoComplete="username" icon={<Mail aria-hidden="true" />} value={email} onChange={e => setEmail(e.target.value)} error={fieldErr} required />
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>{busy ? <><Spinner />Mengirim…</> : 'Kirim tautan reset'}</Button>
      </form>
    </AuthLayout>
  )
}
