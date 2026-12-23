import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, ImagePlus, Link2, Plus, SearchX, Trash2, X } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Field, TextareaField } from '../../components/ui/field'
import { Alert, EmptyState, Skeleton, Spinner } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type AdminTheme, type ThemeCategory, type ThemeInput } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { CATEGORY_HINT, PHOTO_FEATURES, THEME_CATEGORIES, THEME_FEATURE_SUGGESTIONS } from '../../lib/labels'
import { cn, focusFirstInvalid, isHttpUrl } from '../../lib/utils'
import { PriceView } from './theme-ui'

const NAME_MAX = 60
const DESC_MAX = 300
const FEATURES_MAX = 20
const COVER_MAX_MB = 2
const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** Words that promise couple photos; Aesthetic themes must not use them (PRD §6.5). */
const PHOTO_WORDS = /\b(foto|galeri|gallery|love story|prewedding|pre-wedding)\b/i

type Values = {
  name: string
  category: ThemeCategory | ''
  normalPrice: string
  discountPrice: string
  bestSeller: boolean
  description: string
  features: Array<{ key: number; text: string }>
  checkoutUrl: string
  demoUrl: string
}
type Errors = Partial<Record<'name' | 'category' | 'normalPrice' | 'discountPrice' | 'description' | 'checkoutUrl' | 'demoUrl' | 'cover', string>>

let featureKey = 0
const toValues = (t?: AdminTheme): Values => ({
  name: t?.name ?? '', category: t?.category ?? '', normalPrice: t ? String(t.normalPrice) : '', discountPrice: t?.discountPrice ? String(t.discountPrice) : '',
  bestSeller: t?.bestSeller ?? false, description: t?.description ?? '', features: (t?.features ?? []).map(text => ({ key: ++featureKey, text })),
  checkoutUrl: t?.checkoutUrl ?? '', demoUrl: t?.demoUrl ?? '',
})
const snapshot = (v: Values) => JSON.stringify({ ...v, features: v.features.map(f => f.text.trim()).filter(Boolean) })
const digits = (s: string) => s.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 10)
const groupDigits = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

function validate(v: Values): Errors {
  const e: Errors = {}
  const normal = Number(v.normalPrice)
  if (!v.name.trim()) e.name = 'Nama tema wajib diisi.'
  else if (v.name.trim().length > NAME_MAX) e.name = `Maksimal ${NAME_MAX} karakter.`
  if (!v.category) e.category = 'Pilih kategori tema.'
  if (!normal) e.normalPrice = 'Harga normal wajib diisi.'
  if (v.discountPrice && normal && Number(v.discountPrice) >= normal) e.discountPrice = 'Harus lebih kecil dari harga normal. Kosongkan bila tidak ada diskon.'
  if (!v.description.trim()) e.description = 'Deskripsi wajib diisi.'
  if (!v.checkoutUrl.trim()) e.checkoutUrl = 'URL checkout wajib diisi.'
  else if (!isHttpUrl(v.checkoutUrl.trim())) e.checkoutUrl = 'Harus diawali http:// atau https://.'
  if (v.demoUrl.trim() && !isHttpUrl(v.demoUrl.trim())) e.demoUrl = 'Harus diawali http:// atau https://.'
  return e
}

type Load = { state: 'loading' } | { state: 'missing' } | { state: 'error'; message: string } | { state: 'ready'; theme?: AdminTheme }

/** Create (/themes/new) and edit (/themes/:id) a theme. Unsaved changes are guarded on navigation and reload. */
export function ThemeFormPage() {
  const { id } = useParams()
  const isNew = !id
  const [load, setLoad] = useState<Load>(isNew ? { state: 'ready' } : { state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const { expire } = useAuth()

  useEffect(() => {
    if (!id) return
    let alive = true
    api.getTheme(id).then(theme => { if (alive) setLoad({ state: 'ready', theme }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'not_found') return setLoad({ state: 'missing' })
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Tema gagal dimuat.' })
    })
    return () => { alive = false }
  }, [id, attempt, expire])

  const back = <Link to="/themes" className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-[13px] font-semibold text-primary"><ArrowLeft className="size-4" aria-hidden="true" />Semua tema</Link>
  if (load.state === 'loading') return <>{back}<div aria-hidden="true" className="grid gap-4"><Skeleton className="h-8 w-56" /><Card className="grid gap-4 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10" />)}</Card></div><p role="status" className="sr-only">Memuat tema…</p></>
  if (load.state === 'missing') return <>{back}<h1 className="sr-only">Tema tidak ditemukan</h1><Card><EmptyState icon={<SearchX />} title="Tema tidak ditemukan">Tema ini mungkin sudah dihapus.</EmptyState></Card></>
  if (load.state === 'error') return (
    <>{back}<h1 className="mb-4 text-2xl font-extrabold tracking-[-.03em]">Edit tema</h1>
      <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
    </>
  )
  return <ThemeForm key={load.theme?.id ?? 'new'} theme={load.theme} back={back} />
}

function ThemeForm({ theme, back }: { theme?: AdminTheme; back: ReactNode }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const [initial] = useState(() => toValues(theme))
  const [v, setV] = useState<Values>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [cover, setCover] = useState<{ file: File; preview: string } | 'remove' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const leaving = useRef(false)
  const catErrId = useId()

  const dirty = snapshot(v) !== snapshot(initial) || cover !== null
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!dirty) return
    const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault() }
    addEventListener('beforeunload', onUnload)
    return () => removeEventListener('beforeunload', onUnload)
  }, [dirty])

  const previewUrl = cover && cover !== 'remove' ? cover.preview : null
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV(s => ({ ...s, [k]: val }))
    if (errors[k as keyof Errors]) setErrors(e => ({ ...e, [k]: undefined }))
  }

  function pickCover(file: File | undefined) {
    if (!file) return
    if (!COVER_TYPES.includes(file.type)) return setErrors(e => ({ ...e, cover: 'Format harus JPG, PNG, atau WebP.' }))
    if (file.size > COVER_MAX_MB * 1024 * 1024) return setErrors(e => ({ ...e, cover: `Ukuran maksimal ${COVER_MAX_MB} MB.` }))
    setErrors(e => ({ ...e, cover: undefined }))
    setCover({ file, preview: URL.createObjectURL(file) })
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate(v)
    setErrors(errs)
    setFormError(null)
    if (Object.values(errs).some(Boolean)) {
      setFormError('Periksa isian yang ditandai.')
      return focusFirstInvalid(formRef.current)
    }
    const input: ThemeInput = {
      name: v.name.trim(), category: v.category as ThemeCategory, normalPrice: Number(v.normalPrice),
      discountPrice: v.discountPrice ? Number(v.discountPrice) : null, bestSeller: v.bestSeller, description: v.description.trim(),
      features: v.features.map(f => f.text.trim()).filter(Boolean), checkoutUrl: v.checkoutUrl.trim(), demoUrl: v.demoUrl.trim() || null,
      ...(cover === 'remove' ? { cover: 'remove' as const } : cover ? { cover: cover.file } : {}),
    }
    setSaving(true)
    try {
      const saved = theme ? await api.updateTheme(theme.id, input) : await api.createTheme(input)
      leaving.current = true
      toast(theme ? `Perubahan tema ${saved.name} disimpan.` : `Tema ${saved.name} ditambahkan di urutan terakhir.`)
      navigate('/themes')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) {
        setErrors(err.fields as Errors)
        setFormError(err.message)
        focusFirstInvalid(formRef.current)
      } else setFormError(err instanceof ApiError ? err.message : 'Tema gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  async function onDelete() {
    if (!theme) return
    setDeleting(true)
    try {
      await api.deleteTheme(theme.id)
      leaving.current = true
      toast(`Tema ${theme.name} dihapus.`)
      navigate('/themes', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Tema gagal dihapus.', 'danger')
      setDeleting(false)
    }
  }

  const photoClaim = v.category === 'Aesthetic' && (PHOTO_WORDS.test(v.description) || v.features.some(f => PHOTO_FEATURES.has(f.text.trim()) || PHOTO_WORDS.test(f.text)))
  const currentCover = cover === 'remove' ? null : previewUrl ?? theme?.coverUrl ?? null

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      {back}
      <h1 className="mb-5 text-2xl font-extrabold tracking-[-.03em] break-words max-sm:text-[21px]">{theme ? `Edit tema ${theme.name}` : 'Tambah tema'}</h1>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader><CardTitle>Informasi tema</CardTitle></CardHeader>
          <div className="grid gap-5 p-5 max-sm:p-4">
            <Field label="Nama tema" value={v.name} maxLength={NAME_MAX + 20} onChange={e => set('name', e.target.value)} error={errors.name} hint="Tampil di kartu katalog dan modal detail." required />

            <fieldset className="grid gap-2">
              <legend className="mb-1.5 text-[13px] font-semibold text-foreground">Kategori</legend>
              <div className="grid gap-2 md:grid-cols-3">
                {THEME_CATEGORIES.map((c, i) => (
                  <label key={c} className={cn('flex min-h-11 cursor-pointer gap-2.5 rounded-xl border p-3 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary', errors.category ? 'border-danger' : 'border-border hover:border-border-strong')}>
                    <input type="radio" name="category" value={c} checked={v.category === c} onChange={() => set('category', c)} className="mt-0.5 size-[18px] shrink-0 accent-primary outline-none"
                      aria-invalid={errors.category && i === 0 ? true : undefined} aria-describedby={errors.category ? catErrId : undefined} />
                    <span className="min-w-0"><b className="block font-semibold text-foreground">{c}</b><span className="text-[12.5px] text-muted">{CATEGORY_HINT[c]}</span></span>
                  </label>
                ))}
              </div>
              {errors.category && <p id={catErrId} className="flex items-center gap-1.5 text-[12.5px] text-danger"><AlertTriangle className="size-3.5" aria-hidden="true" />{errors.category}</p>}
            </fieldset>

            <TextareaField label="Deskripsi" rows={4} maxLength={DESC_MAX} value={v.description} onChange={e => set('description', e.target.value)} error={errors.description} hint="Tampil di modal detail tema." required />

            <FeatureEditor features={v.features} category={v.category} onChange={f => set('features', f)} />

            {photoClaim && (
              <Alert tone="danger" role="status">
                <b>Tema Aesthetic tidak memakai foto mempelai.</b> Hapus janji foto, galeri, atau love story dari deskripsi dan fitur, atau pilih kategori Platinum/Exclusive.
              </Alert>
            )}
          </div>
        </Card>

        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Cover</CardTitle></CardHeader>
            <div className="grid grid-cols-[120px_minmax(0,1fr)] items-start gap-4 p-5 max-sm:p-4">
              <div className="grid aspect-[10/13] place-items-center overflow-hidden rounded-xl bg-surface ring-1 ring-black/5">
                {currentCover ? <img src={currentCover} alt="Pratinjau cover" className="size-full object-cover" /> : <ImagePlus className="size-6 text-subtle" aria-hidden="true" />}
              </div>
              <div className="grid gap-2">
                <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-border-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
                  <ImagePlus className="size-[18px]" aria-hidden="true" />{currentCover ? 'Ganti cover' : 'Pilih gambar'}
                  <input type="file" accept={COVER_TYPES.join(',')} className="sr-only" aria-invalid={errors.cover ? true : undefined} aria-describedby="cover-help"
                    onChange={e => { pickCover(e.target.files?.[0]); e.target.value = '' }} />
                </label>
                {currentCover && <Button type="button" variant="ghost" size="sm" className="min-h-10" onClick={() => setCover(theme?.coverUrl ? 'remove' : null)}><X aria-hidden="true" />Hapus cover</Button>}
                <p id="cover-help" className={cn('text-[12.5px]', errors.cover ? 'text-danger' : 'text-muted')}>{errors.cover ?? `Rasio 10:13, 1000 × 1300 px. JPG, PNG, atau WebP, maks. ${COVER_MAX_MB} MB. Tanpa cover, situs memakai cover contoh.`}</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Harga</CardTitle></CardHeader>
            <div className="grid gap-4 p-5 max-sm:p-4">
              <Field label="Harga normal" prefix="Rp" inputMode="numeric" value={groupDigits(v.normalPrice)} onChange={e => set('normalPrice', digits(e.target.value))} error={errors.normalPrice} required />
              <Field label="Harga diskon" optional prefix="Rp" inputMode="numeric" value={groupDigits(v.discountPrice)} onChange={e => set('discountPrice', digits(e.target.value))} error={errors.discountPrice} hint="Kosongkan bila tidak ada diskon." />
              <div className="rounded-xl bg-background p-3.5">
                <p className="mb-1 text-[12px] font-semibold text-muted">Tampil di situs</p>
                {Number(v.normalPrice) > 0 ? <PriceView normal={Number(v.normalPrice)} discount={v.discountPrice ? Number(v.discountPrice) : null} size="lg" /> : <p className="text-muted">Isi harga normal.</p>}
              </div>
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5">
                <span><b className="block font-semibold text-foreground">Best Seller</b><span className="text-[12.5px] text-muted">Tampilkan badge di kartu tema.</span></span>
                <input type="checkbox" role="switch" checked={v.bestSeller} onChange={e => set('bestSeller', e.target.checked)}
                  className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-border-strong transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform before:content-[''] checked:bg-primary checked:before:translate-x-5" />
              </label>
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Tautan</CardTitle></CardHeader>
            <div className="grid gap-4 p-5 max-sm:p-4">
              <Field label="URL checkout" type="url" inputMode="url" icon={<Link2 aria-hidden="true" />} placeholder="https://app.diamengundang.id/checkout/…" value={v.checkoutUrl} onChange={e => set('checkoutUrl', e.target.value)} error={errors.checkoutUrl} hint="Boleh memuat kupon, mis. ?coupon=DISKON50." required />
              <Field label="URL demo" optional type="url" inputMode="url" icon={<Link2 aria-hidden="true" />} placeholder="https://…" value={v.demoUrl} onChange={e => set('demoUrl', e.target.value)} error={errors.demoUrl} hint='Kosongkan bila belum ada. Tombol "Lihat Demo" hanya tampil bila diisi.' />
            </div>
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur-md lg:left-[264px]">
        <div className="flex max-w-[1280px] items-center gap-2 px-4 py-3 lg:px-7">
          {theme && <Button type="button" variant="ghost" className="text-danger hover:bg-danger-soft hover:text-danger max-sm:size-10 max-sm:p-0" onClick={() => setConfirmDelete(true)} aria-label="Hapus tema"><Trash2 aria-hidden="true" /><span className="max-sm:hidden">Hapus</span></Button>}
          <span className="ml-auto text-[12.5px] text-muted max-sm:hidden" aria-live="polite">{dirty ? 'Ada perubahan yang belum disimpan' : ''}</span>
          <Button asChild variant="outline" className="max-sm:ml-auto"><Link to="/themes">Batal</Link></Button>
          <Button type="submit" disabled={saving} aria-busy={saving}>{saving && <Spinner />}{saving ? 'Menyimpan…' : theme ? 'Simpan perubahan' : 'Simpan tema'}</Button>
        </div>
      </div>

      <ConfirmDialog open={blocker.state === 'blocked'} onOpenChange={o => { if (!o) blocker.reset?.() }} title="Buang perubahan?" confirmLabel="Buang perubahan" cancelLabel="Tetap di sini" onConfirm={() => blocker.proceed?.()}>
        <p>Perubahan di form ini belum disimpan dan akan hilang.</p>
      </ConfirmDialog>
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Hapus tema ini?" confirmLabel="Hapus tema" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Tema <b className="text-foreground">{theme?.name}</b> hilang dari katalog situs dan tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </form>
  )
}

function FeatureEditor({ features, category, onChange }: { features: Values['features']; category: Values['category']; onChange: (f: Values['features']) => void }) {
  const listRef = useRef<HTMLOListElement>(null)
  const focusAt = (i: number) => requestAnimationFrame(() => listRef.current?.querySelectorAll('input')[i]?.focus())
  const used = new Set(features.map(f => f.text.trim()))
  const suggestions = THEME_FEATURE_SUGGESTIONS.filter(s => !used.has(s) && !(category === 'Aesthetic' && PHOTO_FEATURES.has(s)))
  const full = features.length >= FEATURES_MAX

  const add = (text = '', at = features.length) => {
    if (full) return
    const next = [...features]
    next.splice(at, 0, { key: ++featureKey, text })
    onChange(next)
    if (!text) focusAt(at)
  }
  const move = (i: number, d: -1 | 1) => {
    const next = [...features];
    [next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLButtonElement>(`[data-fmove="${next[i + d].key}:${d}"]:not(:disabled)`)?.focus())
  }
  const remove = (i: number) => { onChange(features.filter((_, k) => k !== i)); focusAt(Math.max(0, i - 1)) }
  const onKey = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key === 'Enter') { e.preventDefault(); add('', i + 1) }
    if (e.key === 'Backspace' && !e.currentTarget.value && features.length > 0) { e.preventDefault(); remove(i) }
  }

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-[13px] font-semibold text-foreground">Fitur <span className="font-normal text-muted">(tampil sebagai daftar di modal detail)</span></legend>
      {features.length > 0 && (
        <ol ref={listRef} className="grid gap-2">
          {features.map((f, i) => (
            <li key={f.key} className="flex items-center gap-1.5">
              <span className="w-5 text-right text-[12.5px] text-muted tabular-nums" aria-hidden="true">{i + 1}.</span>
              <input value={f.text} aria-label={`Fitur ${i + 1}`} maxLength={80} placeholder="Mis. RSVP tamu online"
                onChange={e => onChange(features.map(x => x.key === f.key ? { ...x, text: e.target.value } : x))} onKeyDown={e => onKey(e, i)}
                className="h-10 min-w-0 flex-1 rounded-[10px] border border-border-strong bg-card px-3 text-foreground outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(0,94,255,.14)]" />
              <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" data-fmove={`${f.key}:-1`} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Naikkan fitur ${i + 1}`}><ArrowUp aria-hidden="true" /></Button>
              <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" data-fmove={`${f.key}:1`} disabled={i === features.length - 1} onClick={() => move(i, 1)} aria-label={`Turunkan fitur ${i + 1}`}><ArrowDown aria-hidden="true" /></Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)} aria-label={`Hapus fitur ${i + 1}`}><X aria-hidden="true" /></Button>
            </li>
          ))}
        </ol>
      )}
      <div><Button type="button" variant="outline" size="sm" className="min-h-10" disabled={full} onClick={() => add()}><Plus aria-hidden="true" />Tambah fitur</Button>
        {full && <span className="ml-2 text-[12.5px] text-muted">Maksimal {FEATURES_MAX} fitur.</span>}</div>
      {suggestions.length > 0 && !full && (
        <div className="mt-1">
          <p className="mb-1.5 text-[12.5px] text-muted">Fitur yang sudah dipakai di situs:</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map(s => (
              <button key={s} type="button" onClick={() => add(s)} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-border-strong px-2.5 text-[12.5px] font-medium text-body hover:border-primary hover:text-primary">
                <Plus className="size-3.5" aria-hidden="true" /><span className="sr-only">Tambah fitur </span>{s}
              </button>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  )
}
