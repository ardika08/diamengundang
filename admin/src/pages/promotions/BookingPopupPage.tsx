import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CalendarClock, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import { SwitchRow, UnsavedGuard } from '../../components/form/form-kit'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { ConfirmDialog, FormDialog } from '../../components/ui/dialog'
import { Field } from '../../components/ui/field'
import { Alert, EmptyState, Skeleton, Spinner } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type BookingFeedItem, type BookingPopup, type BookingQuota } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { cn, focusFirstInvalid, formatDateTimeWib, formatMonth, fromWibInput, liveState, toWibInput, wibMonth } from '../../lib/utils'
import { LiveBadge, ScheduleFields } from './promo-ui'

type Data = { popup: BookingPopup; quotas: BookingQuota[]; feed: BookingFeedItem[] }
type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: Data }

/** "14 Maret 2027" from YYYY-MM-DD without timezone shifts. */
const formatDay = (d: string) => {
  const [y, m, day] = d.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, day)))
}

/** PRD §6.10: booking-slot popup (only on `/`), monthly quota (entered manually) and the public "Booking terbaru" feed. */
export function BookingPopupPage() {
  const { expire } = useAuth()
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    Promise.all([api.getBookingPopup(), api.listQuotas(), api.listBookingFeed()]).then(([popup, quotas, feed]) => { if (alive) setLoad({ state: 'ready', data: { popup, quotas, feed } }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Data popup gagal dimuat.' })
    })
    return () => { alive = false }
  }, [attempt, expire])

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Popup Booking</h1>
      <p className="mt-1 mb-5 max-w-[70ch] text-muted">Popup &ldquo;Slot Terbatas&rdquo; di beranda dan halaman /booking: jadwal tayang, kuota per bulan booking, dan daftar Booking terbaru.</p>
      {load.state === 'error' ? (
        <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
      ) : load.state === 'loading' ? (
        <div className="grid gap-5" aria-hidden="true">{Array.from({ length: 3 }, (_, i) => <Card key={i} className="grid gap-3 p-5"><Skeleton className="h-5 w-32" /><Skeleton className="h-11" /><Skeleton className="h-11" /></Card>)}</div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid min-w-0 gap-5">
            <ScheduleCard popup={load.data.popup} />
            <QuotaCard initial={load.data.quotas} />
          </div>
          <FeedCard initial={load.data.feed} />
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ schedule */

function ScheduleCard({ popup }: { popup: BookingPopup }) {
  const toast = useToast()
  const { expire } = useAuth()
  const ref = useRef<HTMLFormElement>(null)
  const toV = (p: BookingPopup) => ({ active: p.active, start: toWibInput(p.startsAt), end: toWibInput(p.endsAt) })
  const [initial, setInitial] = useState(() => toV(popup))
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState<{ startsAt?: string; endsAt?: string }>({})
  const [saving, setSaving] = useState(false)
  const [now] = useState(() => Date.now())
  const leaving = useRef(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(initial)
  const state = liveState({ active: v.active, startsAt: fromWibInput(v.start), endsAt: fromWibInput(v.end) }, now)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = v.start && v.end && v.end <= v.start ? { endsAt: 'Harus setelah waktu mulai.' } : {}
    setErrors(errs)
    if (Object.keys(errs).length) return focusFirstInvalid(ref.current)
    setSaving(true)
    try {
      const next = await api.updateBookingPopup({ active: v.active, startsAt: fromWibInput(v.start), endsAt: fromWibInput(v.end) })
      const nv = toV(next)
      setInitial(nv); setV(nv)
      toast('Jadwal popup disimpan.')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation') { setErrors(err.fields); focusFirstInvalid(ref.current) }
      else toast(err instanceof ApiError ? err.message : 'Jadwal gagal disimpan.', 'danger')
    } finally { setSaving(false) }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Jadwal popup</CardTitle><LiveBadge state={state} /></CardHeader>
      <form ref={ref} noValidate onSubmit={onSubmit} className="grid gap-4 p-5 max-sm:p-4">
        <SwitchRow label="Aktif" hint="Popup tampil sekali per kunjungan di beranda, setelah 30% scroll." checked={v.active} onChange={x => setV(s => ({ ...s, active: x }))} />
        <ScheduleFields start={v.start} end={v.end} errors={errors}
          onStart={x => { setV(s => ({ ...s, start: x })); setErrors({}) }} onEnd={x => { setV(s => ({ ...s, end: x })); setErrors({}) }}
          endHint='Juga jadi target hitung mundur "Promo berakhir dalam" di /booking. Kosong = tanpa hitung mundur.' />
        {state === 'ended' && <Alert tone="warning">Jadwal sudah lewat, jadi popup tidak tampil walau aktif.</Alert>}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {dirty && <span className="mr-auto text-[12.5px] text-muted" aria-live="polite">Ada perubahan yang belum disimpan</span>}
          <Button type="button" variant="outline" disabled={!dirty || saving} onClick={() => { setV(initial); setErrors({}) }}>Batal</Button>
          <Button type="submit" disabled={saving} aria-busy={saving}>{saving && <Spinner />}{saving ? 'Menyimpan…' : 'Simpan jadwal'}</Button>
        </div>
      </form>
      <UnsavedGuard when={dirty} leaving={leaving} />
    </Card>
  )
}

/* ------------------------------------------------------------------ quota */

const monthAfter = (m: string) => {
  const [y, mo] = m.split('-').map(Number)
  const d = new Date(Date.UTC(y, mo, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}
type QuotaDraft = { month: string; quota: string; filled: string; editing: boolean }

function QuotaCard({ initial }: { initial: BookingQuota[] }) {
  const toast = useToast()
  const { expire } = useAuth()
  const [quotas, setQuotas] = useState(initial)
  const [draft, setDraft] = useState<QuotaDraft | null>(null)
  const [errors, setErrors] = useState<{ month?: string; quota?: string; filled?: string }>({})
  const [busy, setBusy] = useState(false)
  const [toDelete, setToDelete] = useState<BookingQuota | null>(null)
  const cur = wibMonth()
  const next = wibMonth(1)
  const rows = [...new Set([...quotas.map(q => q.month), cur, next])].sort().map(month => ({ month, q: quotas.find(x => x.month === month) }))
  const current = quotas.find(q => q.month === cur)

  const open = (month: string, q?: BookingQuota) => { setErrors({}); setDraft({ month, quota: q ? String(q.quota) : '', filled: q ? String(q.filled) : '0', editing: !!q }) }

  async function save() {
    if (!draft) return
    const e: typeof errors = {}
    const quota = Number(draft.quota)
    const filled = Number(draft.filled || 0)
    if (!/^\d{4}-\d{2}$/.test(draft.month)) e.month = 'Pilih bulan.'
    else if (!draft.editing && quotas.some(q => q.month === draft.month)) e.month = 'Bulan ini sudah ada. Ubah dari daftar.'
    if (!Number.isInteger(quota) || quota < 1) e.quota = 'Isi angka minimal 1.'
    if (!Number.isInteger(filled) || filled < 0) e.filled = 'Isi angka 0 atau lebih.'
    else if (quota >= 1 && filled > quota) e.filled = 'Tidak boleh lebih dari kuota.'
    setErrors(e)
    if (Object.keys(e).length) return focusFirstInvalid(document.querySelector('[role="dialog"]'))
    setBusy(true)
    try {
      const saved = await api.saveQuota({ month: draft.month, quota, filled })
      setQuotas(qs => [...qs.filter(q => q.month !== saved.month), saved].sort((a, b) => a.month.localeCompare(b.month)))
      toast(`Kuota ${formatMonth(saved.month)} disimpan.`)
      setDraft(null)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation') setErrors(err.fields)
      else toast(err instanceof ApiError ? err.message : 'Kuota gagal disimpan.', 'danger')
    } finally { setBusy(false) }
  }

  async function remove() {
    if (!toDelete) return
    setBusy(true)
    try {
      await api.deleteQuota(toDelete.month)
      setQuotas(qs => qs.filter(q => q.month !== toDelete.month))
      toast(`Kuota ${formatMonth(toDelete.month)} dihapus.`)
      setToDelete(null)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Kuota gagal dihapus.', 'danger')
    } finally { setBusy(false) }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Kuota per bulan</CardTitle><Button variant="outline" size="sm" className="min-h-10" onClick={() => open(monthAfter(rows[rows.length - 1].month))}><Plus aria-hidden="true" />Tambah bulan</Button></CardHeader>
      <div className="grid gap-3 p-5 max-sm:p-4">
        <p className="text-[12.5px] text-muted">Bulan booking = bulan saat pengunjung booking (WIB). Angka &ldquo;terisi&rdquo; diisi manual.</p>
        {!current && <Alert tone="info">Kuota {formatMonth(cur)} belum diisi, jadi kartu kuota dan catatan batas bulanan tidak tampil di popup dan /booking.</Alert>}
        {current && current.filled >= current.quota && <Alert tone="warning">Slot {formatMonth(cur)} penuh. Popup menampilkan &ldquo;Slot bulan ini penuh&rdquo; dan menawarkan booking untuk {formatMonth(next)}.</Alert>}
        <ul className="grid gap-2.5" aria-label="Kuota per bulan">
          {rows.map(({ month, q }) => {
            const pct = q ? Math.min(100, Math.round((q.filled / q.quota) * 100)) : 0
            const tag = month === cur ? 'Bulan ini' : month === next ? 'Bulan depan' : month < cur ? 'Sudah lewat' : null
            return (
              <li key={month} className={cn('grid gap-2 rounded-xl border border-border p-3.5', month < cur && 'opacity-60')}>
                <div className="flex flex-wrap items-center gap-2">
                  <b className="font-semibold text-foreground">{formatMonth(month)}</b>
                  {tag && <Badge tone={month === cur ? 'info' : 'neutral'} className="before:hidden">{tag}</Badge>}
                  <div className="ml-auto flex items-center gap-1">
                    {q ? <>
                      <Button variant="outline" size="sm" className="min-h-10" onClick={() => open(month, q)} aria-label={`Ubah kuota ${formatMonth(month)}`}><Pencil aria-hidden="true" /><span className="max-sm:hidden">Ubah</span></Button>
                      <Button variant="ghost" size="icon" onClick={() => setToDelete(q)} aria-label={`Hapus kuota ${formatMonth(month)}`}><Trash2 aria-hidden="true" /></Button>
                    </> : <Button variant="outline" size="sm" className="min-h-10" onClick={() => open(month)} aria-label={`Isi kuota ${formatMonth(month)}`}><Plus aria-hidden="true" />Isi kuota</Button>}
                  </div>
                </div>
                {q ? <>
                  <div role="meter" aria-label={`Terisi ${formatMonth(month)}`} aria-valuemin={0} aria-valuemax={q.quota} aria-valuenow={q.filled} className="h-2 overflow-hidden rounded-full bg-surface">
                    <span className={cn('block h-full rounded-full', q.filled >= q.quota ? 'bg-danger' : 'bg-primary')} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[12.5px] text-muted tabular-nums">Terisi {q.filled} dari {q.quota} · {q.filled >= q.quota ? 'Penuh' : `sisa ${q.quota - q.filled} slot`}</p>
                </> : <p className="text-[12.5px] text-warning">Belum diisi{month === next ? ' — dipakai popup saat bulan ini penuh.' : '.'}</p>}
              </li>
            )
          })}
        </ul>
      </div>

      <FormDialog open={!!draft} onOpenChange={o => { if (!o) setDraft(null) }} title={draft?.editing ? `Ubah kuota ${formatMonth(draft.month)}` : 'Kuota bulan booking'} submitLabel="Simpan kuota" busy={busy} onSubmit={() => void save()}>
        {draft && <>
          {!draft.editing && <Field label="Bulan" type="month" value={draft.month} onChange={e => { setDraft({ ...draft, month: e.target.value }); setErrors(x => ({ ...x, month: undefined })) }} error={errors.month} />}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kuota" inputMode="numeric" value={draft.quota} onChange={e => { setDraft({ ...draft, quota: e.target.value.replace(/\D/g, '').slice(0, 4) }); setErrors(x => ({ ...x, quota: undefined })) }} error={errors.quota} />
            <Field label="Terisi" inputMode="numeric" value={draft.filled} onChange={e => { setDraft({ ...draft, filled: e.target.value.replace(/\D/g, '').slice(0, 4) }); setErrors(x => ({ ...x, filled: undefined })) }} error={errors.filled} />
          </div>
        </>}
      </FormDialog>
      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title="Hapus kuota bulan ini?" confirmLabel="Hapus kuota" busy={busy} onConfirm={() => void remove()}>
        <p>Kuota <b className="text-foreground">{toDelete ? formatMonth(toDelete.month) : ''}</b> dihapus. Bila itu bulan berjalan, kartu kuota tidak tampil di situs.</p>
      </ConfirmDialog>
    </Card>
  )
}

/* ------------------------------------------------------------------ feed */

function FeedCard({ initial }: { initial: BookingFeedItem[] }) {
  const toast = useToast()
  const { expire } = useAuth()
  const [feed, setFeed] = useState(initial)
  const [draft, setDraft] = useState<{ name: string; eventDate: string; bookedAt: string; consent: boolean } | null>(null)
  const [errors, setErrors] = useState<{ name?: string; bookedAt?: string; consent?: string }>({})
  const [busy, setBusy] = useState(false)
  const [toDelete, setToDelete] = useState<BookingFeedItem | null>(null)
  const shown = feed.filter(f => f.consent).length
  const fail = (err: unknown, msg: string) => { if (err instanceof ApiError && err.kind === 'unauthorized') return expire(); toast(err instanceof ApiError ? err.message : msg, 'danger') }

  async function add() {
    if (!draft) return
    const e: typeof errors = {}
    if (!draft.name.trim()) e.name = 'Nama tampilan wajib diisi.'
    if (!draft.bookedAt) e.bookedAt = 'Isi waktu booking.'
    if (!draft.consent) e.consent = 'Tampilkan nama hanya bila pelanggan sudah setuju.'
    setErrors(e)
    if (Object.keys(e).length) return focusFirstInvalid(document.querySelector('[role="dialog"]'))
    setBusy(true)
    try {
      const item = await api.createBookingFeedItem({ name: draft.name.trim(), eventDate: draft.eventDate || null, bookedAt: fromWibInput(draft.bookedAt)!, consent: true })
      setFeed(f => [...f, item].sort((a, b) => b.bookedAt.localeCompare(a.bookedAt)))
      toast(`${item.name} ditambahkan ke Booking terbaru.`)
      setDraft(null)
    } catch (err) { fail(err, 'Entri gagal disimpan.') } finally { setBusy(false) }
  }

  async function setConsent(item: BookingFeedItem, consent: boolean) {
    setFeed(f => f.map(x => x.id === item.id ? { ...x, consent } : x))
    try { await api.setBookingFeedConsent(item.id, consent) } catch (err) { setFeed(f => f.map(x => x.id === item.id ? { ...x, consent: !consent } : x)); fail(err, 'Status gagal diubah.') }
  }

  async function remove() {
    if (!toDelete) return
    setBusy(true)
    try {
      await api.deleteBookingFeedItem(toDelete.id)
      setFeed(f => f.filter(x => x.id !== toDelete.id))
      toast(`${toDelete.name} dihapus dari Booking terbaru.`)
      setToDelete(null)
    } catch (err) { fail(err, 'Entri gagal dihapus.') } finally { setBusy(false) }
  }

  return (
    <Card className="min-w-0">
      <CardHeader><CardTitle>Booking terbaru</CardTitle>
        <Button variant="outline" size="sm" className="min-h-10" onClick={() => { setErrors({}); setDraft({ name: '', eventDate: '', bookedAt: toWibInput(new Date().toISOString()), consent: false }) }}><Plus aria-hidden="true" />Tambah manual</Button>
      </CardHeader>
      <div className="grid gap-3 p-5 max-sm:p-4">
        <p className="text-[12.5px] text-muted">Tampil di /booking, terbaru di atas. Hanya entri yang pelanggannya sudah setuju yang tampil ({shown} dari {feed.length}). Booking lewat WhatsApp bisa ditambah manual.</p>
        {feed.length === 0 ? <EmptyState icon={<CalendarClock />} title="Belum ada booking">Daftar Booking terbaru tidak tampil di /booking sampai ada entri.</EmptyState> : (
          <ul className="grid" aria-label="Booking terbaru">
            {feed.map(f => (
              <li key={f.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3 first:pt-0 last:border-b-0 last:pb-0">
                <span className="grid size-9 place-items-center rounded-full bg-surface text-muted" aria-hidden="true"><UserRound className="size-4" /></span>
                <div className={cn('min-w-0', !f.consent && 'opacity-60')}>
                  <p className="flex flex-wrap items-center gap-1.5"><b className="font-semibold break-words text-foreground">{f.name}</b><Badge tone={f.source === 'form' ? 'info' : 'neutral'} className="before:hidden">{f.source === 'form' ? 'Dari form' : 'Manual'}</Badge></p>
                  <p className="text-[12.5px] text-muted">{f.eventDate ? `Acara ${formatDay(f.eventDate)}` : 'Tanggal acara belum fix'} · booking {formatDateTimeWib(f.bookedAt)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-[12.5px] font-medium text-body">
                    <input type="checkbox" role="switch" checked={f.consent} onChange={e => void setConsent(f, e.target.checked)} aria-label={`Tampilkan ${f.name} di situs`}
                      className="relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-border-strong transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-4 before:rounded-full before:bg-white before:shadow before:transition-transform before:content-[''] checked:bg-primary checked:before:translate-x-4" />
                    <span className="max-sm:hidden">{f.consent ? 'Tampil' : 'Disembunyikan'}</span>
                  </label>
                  <Button variant="ghost" size="icon" onClick={() => setToDelete(f)} aria-label={`Hapus ${f.name}`}><Trash2 aria-hidden="true" /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <FormDialog open={!!draft} onOpenChange={o => { if (!o) setDraft(null) }} title="Tambah booking manual" description="Mis. booking yang masuk lewat WhatsApp." submitLabel="Tambah" busy={busy} onSubmit={() => void add()}>
        {draft && <>
          <Field label="Nama tampilan" placeholder="Mis. Raka & Nisa" maxLength={40} value={draft.name} onChange={e => { setDraft({ ...draft, name: e.target.value }); setErrors(x => ({ ...x, name: undefined })) }} error={errors.name} hint="Tulis persis seperti yang disetujui pelanggan." />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal acara" optional type="date" value={draft.eventDate} onChange={e => setDraft({ ...draft, eventDate: e.target.value })} />
            <Field label="Waktu booking (WIB)" type="datetime-local" value={draft.bookedAt} onChange={e => { setDraft({ ...draft, bookedAt: e.target.value }); setErrors(x => ({ ...x, bookedAt: undefined })) }} error={errors.bookedAt} />
          </div>
          <label className={cn('flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-[13px]', errors.consent ? 'border-danger' : 'border-border')}>
            <input type="checkbox" checked={draft.consent} onChange={e => { setDraft({ ...draft, consent: e.target.checked }); setErrors(x => ({ ...x, consent: undefined })) }}
              className="mt-0.5 size-[18px] shrink-0 accent-primary" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'consent-err' : undefined} />
            <span>Pelanggan sudah setuju namanya ditampilkan di situs.</span>
          </label>
          {errors.consent && <p id="consent-err" className="-mt-2 text-[12.5px] text-danger">{errors.consent}</p>}
        </>}
      </FormDialog>
      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title="Hapus entri ini?" confirmLabel="Hapus" busy={busy} onConfirm={() => void remove()}>
        <p><b className="text-foreground">{toDelete?.name}</b> hilang dari Booking terbaru. Lead aslinya (bila dari form) tidak ikut terhapus.</p>
      </ConfirmDialog>
    </Card>
  )
}
