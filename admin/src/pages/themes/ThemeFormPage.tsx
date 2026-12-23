import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ImagePlus, Link2, X } from 'lucide-react'
import { BackLink, ChoiceCards, FeatureEditor, FormBar, PriceFields, RecordStates, SwitchRow, UnsavedGuard } from '../../components/form/form-kit'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Field, TextareaField } from '../../components/ui/field'
import { Alert } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type AdminTheme, type ThemeCategory, type ThemeInput } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { featureTexts, toFeatureItems, useRecord, type FeatureItem } from '../../lib/form'
import { CATEGORY_HINT, PHOTO_FEATURES, THEME_CATEGORIES, THEME_FEATURE_SUGGESTIONS } from '../../lib/labels'
import { cn, focusFirstInvalid, isHttpUrl } from '../../lib/utils'

const NAME_MAX = 60
const DESC_MAX = 300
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
  features: FeatureItem[]
  checkoutUrl: string
  demoUrl: string
}
type Errors = Partial<Record<'name' | 'category' | 'normalPrice' | 'discountPrice' | 'description' | 'checkoutUrl' | 'demoUrl' | 'cover', string>>

const toValues = (t?: AdminTheme): Values => ({
  name: t?.name ?? '', category: t?.category ?? '', normalPrice: t ? String(t.normalPrice) : '', discountPrice: t?.discountPrice ? String(t.discountPrice) : '',
  bestSeller: t?.bestSeller ?? false, description: t?.description ?? '', features: toFeatureItems(t?.features),
  checkoutUrl: t?.checkoutUrl ?? '', demoUrl: t?.demoUrl ?? '',
})
const snapshot = (v: Values) => JSON.stringify({ ...v, features: featureTexts(v.features) })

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

/** Create (/themes/new) and edit (/themes/:id) a theme. Unsaved changes are guarded on navigation and reload. */
export function ThemeFormPage() {
  const { id } = useParams()
  const { load, retry } = useRecord(id, api.getTheme, 'Tema gagal dimuat.')
  const back = <BackLink to="/themes">Semua tema</BackLink>
  return <RecordStates load={load} retry={retry} back={back} noun="tema">{theme => <ThemeForm key={theme?.id ?? 'new'} theme={theme} back={back} />}</RecordStates>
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

  const dirty = snapshot(v) !== snapshot(initial) || cover !== null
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
      features: featureTexts(v.features), checkoutUrl: v.checkoutUrl.trim(), demoUrl: v.demoUrl.trim() || null,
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
  const suggestions = THEME_FEATURE_SUGGESTIONS.filter(s => !(v.category === 'Aesthetic' && PHOTO_FEATURES.has(s)))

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
            <ChoiceCards legend="Kategori" name="category" value={v.category} onChange={c => set('category', c)} error={errors.category}
              options={THEME_CATEGORIES.map(c => ({ value: c, label: c, hint: CATEGORY_HINT[c] }))} />
            <TextareaField label="Deskripsi" rows={4} maxLength={DESC_MAX} value={v.description} onChange={e => set('description', e.target.value)} error={errors.description} hint="Tampil di modal detail tema." required />
            <FeatureEditor features={v.features} onChange={f => set('features', f)} suggestions={suggestions} hint="tampil sebagai daftar di modal detail" placeholder="Mis. RSVP tamu online" />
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
              <PriceFields normal={v.normalPrice} discount={v.discountPrice} onNormal={x => set('normalPrice', x)} onDiscount={x => set('discountPrice', x)} errors={{ normal: errors.normalPrice, discount: errors.discountPrice }} />
              <SwitchRow label="Best Seller" hint="Tampilkan badge di kartu tema." checked={v.bestSeller} onChange={x => set('bestSeller', x)} />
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

      <FormBar dirty={dirty} saving={saving} cancelTo="/themes" submitLabel={theme ? 'Simpan perubahan' : 'Simpan tema'} onDelete={theme ? () => setConfirmDelete(true) : undefined} deleteLabel="Hapus tema" />
      <UnsavedGuard when={dirty} leaving={leaving} />
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Hapus tema ini?" confirmLabel="Hapus tema" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Tema <b className="text-foreground">{theme?.name}</b> hilang dari katalog situs dan tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </form>
  )
}
