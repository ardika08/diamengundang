import { useRef, useState, type FormEvent } from 'react'
import { Link2 } from 'lucide-react'
import { ChoiceCards, FormBar, RecordStates, SwitchRow, UnsavedGuard } from '../../components/form/form-kit'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field } from '../../components/ui/field'
import { Alert } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type Announcement, type AnnouncementColor, type AnnouncementInput } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useRecord } from '../../lib/form'
import { cn, focusFirstInvalid, formatDateTimeWib, fromWibInput, isHttpUrl, liveState, toWibInput } from '../../lib/utils'
import { LiveBadge, ScheduleFields } from './promo-ui'

const TEXT_MAX = 120
/** Same safe-URL rule as web/src/components/AnnouncementBar.tsx. */
const okUrl = (u: string) => /^\/(?!\/)/.test(u) || u.startsWith('#') || isHttpUrl(u)
const COLORS: Array<{ value: AnnouncementColor; label: string; hint: string }> = [
  { value: 'dark', label: 'Gelap', hint: 'Latar hitam, teks putih.' },
  { value: 'blue', label: 'Biru', hint: 'Latar biru brand, teks putih.' },
]

type V = { text: string; url: string; color: AnnouncementColor; active: boolean; start: string; end: string }
type Errors = Partial<Record<'text' | 'url' | 'startsAt' | 'endsAt', string>>
const toValues = (a: Announcement): V => ({ text: a.text, url: a.url ?? '', color: a.color, active: a.active, start: toWibInput(a.startsAt), end: toWibInput(a.endsAt) })
const toInput = (v: V): AnnouncementInput => ({ text: v.text.trim(), url: v.url.trim() || null, color: v.color, active: v.active, startsAt: fromWibInput(v.start), endsAt: fromWibInput(v.end) })

/** PRD §6.9: one promo bar above the navbar, shown only while active and inside its schedule. */
export function AnnouncementPage() {
  const { load, retry } = useRecord('announcement', () => api.getAnnouncement(), 'Announcement bar gagal dimuat.')
  return <RecordStates load={load} retry={retry} back={null} noun="announcement bar">{a => a && <AnnouncementForm data={a} />}</RecordStates>
}

function AnnouncementForm({ data }: { data: Announcement }) {
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState(data)
  const [initial, setInitial] = useState(() => toValues(data))
  const [v, setV] = useState<V>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const leaving = useRef(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(initial)
  const [now] = useState(() => Date.now())
  const state = liveState(toInput(v), now)
  const set = <K extends keyof V>(k: K, val: V[K], err?: keyof Errors) => { setV(s => ({ ...s, [k]: val })); const e = err ?? (k as keyof Errors); if (errors[e]) setErrors(x => ({ ...x, [e]: undefined })) }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    const e: Errors = {}
    if (v.active && !v.text.trim()) e.text = 'Isi teks promo, atau matikan bar.'
    if (v.url.trim() && !okUrl(v.url.trim())) e.url = 'Pakai /halaman, #bagian, atau https://…'
    if (v.start && v.end && v.end <= v.start) e.endsAt = 'Harus setelah waktu mulai.'
    setErrors(e); setFormError(null)
    if (Object.values(e).some(Boolean)) { setFormError('Periksa isian yang ditandai.'); return focusFirstInvalid(formRef.current) }
    setSaving(true)
    try {
      const next = await api.updateAnnouncement(toInput(v))
      const nv = toValues(next)
      setSaved(next); setInitial(nv); setV(nv)
      toast('Announcement bar disimpan.')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) { setErrors(err.fields as Errors); setFormError(err.message); focusFirstInvalid(formRef.current) }
      else setFormError(err instanceof ApiError ? err.message : 'Announcement bar gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Announcement Bar</h1>
        <LiveBadge state={state} />
        <p className="max-w-[66ch] basis-full text-muted">Bar teks di atas navbar, di semua halaman situs. Terakhir disimpan {formatDateTimeWib(saved.updatedAt)}.</p>
      </div>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}
      {state === 'ended' && <Alert tone="warning" className="mb-5">Jadwalnya sudah lewat, jadi bar tidak tampil walau aktif. Ubah atau kosongkan waktu berakhir.</Alert>}

      <div className="mb-5 overflow-hidden rounded-2xl border border-border" aria-label="Pratinjau bar">
        <p className="bg-card px-4 py-2 text-[12px] font-semibold text-muted">Pratinjau</p>
        <div className={cn('px-4 py-3 text-center text-[14px] font-medium text-white', v.color === 'blue' ? 'bg-primary' : 'bg-foreground', state !== 'live' && 'opacity-50')}>
          {v.text.trim() ? (v.url.trim() ? <span className="underline underline-offset-[3px]">{v.text.trim()}</span> : v.text.trim()) : <span className="opacity-70">Teks promo</span>}
        </div>
        {state !== 'live' && <p className="bg-card px-4 py-2 text-[12px] text-muted">Saat ini tidak tampil di situs.</p>}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader><CardTitle>Isi bar</CardTitle></CardHeader>
          <div className="grid gap-5 p-5 max-sm:p-4">
            <SwitchRow label="Aktif" hint="Bar tampil selama jadwal berjalan." checked={v.active} onChange={x => set('active', x, 'text')} />
            <Field label="Teks promo" value={v.text} maxLength={TEXT_MAX} onChange={e => set('text', e.target.value)} error={errors.text} hint={`Satu kalimat. Tulis hanya promo yang benar-benar berlaku. ${v.text.length}/${TEXT_MAX}`} />
            <Field label="Tautan" optional icon={<Link2 aria-hidden="true" />} placeholder="/tema atau https://…" value={v.url} onChange={e => set('url', e.target.value)} error={errors.url} hint="Kosongkan bila bar hanya teks." />
            <ChoiceCards legend="Warna" name="color" columns={2} value={v.color} onChange={c => set('color', c)} options={COLORS} />
          </div>
        </Card>
        <Card className="min-w-0">
          <CardHeader><CardTitle>Jadwal</CardTitle></CardHeader>
          <div className="grid gap-4 p-5 max-sm:p-4">
            <ScheduleFields start={v.start} end={v.end} onStart={x => set('start', x, 'startsAt')} onEnd={x => set('end', x, 'endsAt')} errors={errors} endHint="Kosongkan agar tampil terus." />
            <p className="text-[12.5px] text-muted">Semua waktu dalam WIB.</p>
          </div>
        </Card>
      </div>

      <FormBar dirty={dirty} saving={saving} onCancel={() => { setV(initial); setErrors({}); setFormError(null) }} submitLabel="Simpan" />
      <UnsavedGuard when={dirty} leaving={leaving} />
    </form>
  )
}
