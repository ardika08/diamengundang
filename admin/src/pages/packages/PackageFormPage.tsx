import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, MessageCircle } from 'lucide-react'
import { BackLink, ChoiceCards, FeatureEditor, FormBar, PriceFields, RecordStates, SwitchRow, UnsavedGuard } from '../../components/form/form-kit'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Field, TextareaField } from '../../components/ui/field'
import { Alert } from '../../components/ui/feedback'
import { PriceView } from '../../components/ui/price'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type AdminPackage, type PackageInput, type UsherMode } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { featureTexts, toFeatureItems, useRecord, type FeatureItem } from '../../lib/form'
import { PACKAGE_FEATURE_SUGGESTIONS, USHER_LABEL, USHER_MODES } from '../../lib/labels'
import { focusFirstInvalid } from '../../lib/utils'

const NAME_MAX = 40
const DESC_MAX = 160

type Values = { name: string; usherMode: UsherMode; description: string; normalPrice: string; discountPrice: string; popular: boolean; features: FeatureItem[] }
type Errors = Partial<Record<'name' | 'usherMode' | 'description' | 'normalPrice' | 'discountPrice' | 'features', string>>

const toValues = (p: AdminPackage | undefined, mode: UsherMode): Values => ({
  name: p?.name ?? '', usherMode: p?.usherMode ?? mode, description: p?.description ?? '', normalPrice: p ? String(p.normalPrice) : '',
  discountPrice: p?.discountPrice ? String(p.discountPrice) : '', popular: p?.popular ?? false, features: toFeatureItems(p?.features),
})
const snapshot = (v: Values) => JSON.stringify({ ...v, features: featureTexts(v.features) })
const listPath = (m: UsherMode) => `/guestbook-packages${m === 'pakai' ? '?mode=pakai' : ''}`

function validate(v: Values): Errors {
  const e: Errors = {}
  const normal = Number(v.normalPrice)
  if (!v.name.trim()) e.name = 'Nama paket wajib diisi.'
  else if (v.name.trim().length > NAME_MAX) e.name = `Maksimal ${NAME_MAX} karakter.`
  if (!v.description.trim()) e.description = 'Deskripsi singkat wajib diisi.'
  if (!normal) e.normalPrice = 'Harga normal wajib diisi.'
  if (v.discountPrice && normal && Number(v.discountPrice) >= normal) e.discountPrice = 'Harus lebih kecil dari harga normal. Kosongkan bila tidak ada diskon.'
  if (!featureTexts(v.features).length) e.features = 'Isi minimal satu fitur.'
  return e
}

/** Create (/guestbook-packages/new?mode=…) and edit (/guestbook-packages/:id) a Bukutamu package. */
export function PackageFormPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const mode: UsherMode = params.get('mode') === 'pakai' ? 'pakai' : 'tanpa'
  const { load, retry } = useRecord(id, api.getPackage, 'Paket gagal dimuat.')
  const back = <BackLink to={listPath(load.state === 'ready' && load.record ? load.record.usherMode : mode)}>Semua paket</BackLink>
  return <RecordStates load={load} retry={retry} back={back} noun="paket">{pkg => <PackageForm key={pkg?.id ?? 'new'} pkg={pkg} mode={mode} back={back} />}</RecordStates>
}

function PackageForm({ pkg, mode, back }: { pkg?: AdminPackage; mode: UsherMode; back: ReactNode }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const [initial] = useState(() => toValues(pkg, mode))
  const [v, setV] = useState<Values>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const leaving = useRef(false)
  const dirty = snapshot(v) !== snapshot(initial)

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV(s => ({ ...s, [k]: val }))
    if (errors[k as keyof Errors]) setErrors(e => ({ ...e, [k]: undefined }))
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
    const input: PackageInput = {
      name: v.name.trim(), usherMode: v.usherMode, description: v.description.trim(), normalPrice: Number(v.normalPrice),
      discountPrice: v.discountPrice ? Number(v.discountPrice) : null, popular: v.popular, features: featureTexts(v.features),
    }
    setSaving(true)
    try {
      const saved = pkg ? await api.updatePackage(pkg.id, input) : await api.createPackage(input)
      leaving.current = true
      toast(pkg ? `Perubahan paket ${saved.name} disimpan.` : `Paket ${saved.name} ditambahkan di urutan terakhir ${USHER_LABEL[saved.usherMode]}.`)
      navigate(listPath(saved.usherMode))
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) {
        setErrors(err.fields as Errors)
        setFormError(err.message)
        focusFirstInvalid(formRef.current)
      } else setFormError(err instanceof ApiError ? err.message : 'Paket gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  async function onDelete() {
    if (!pkg) return
    setDeleting(true)
    try {
      await api.deletePackage(pkg.id)
      leaving.current = true
      toast(`Paket ${pkg.name} dihapus.`)
      navigate(listPath(pkg.usherMode), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Paket gagal dihapus.', 'danger')
      setDeleting(false)
    }
  }

  const features = featureTexts(v.features)
  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      {back}
      <h1 className="mb-5 text-2xl font-extrabold tracking-[-.03em] break-words max-sm:text-[21px]">{pkg ? `Edit paket ${pkg.name}` : 'Tambah paket'}</h1>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader><CardTitle>Informasi paket</CardTitle></CardHeader>
          <div className="grid gap-5 p-5 max-sm:p-4">
            <Field label="Nama paket" value={v.name} maxLength={NAME_MAX + 10} onChange={e => set('name', e.target.value)} error={errors.name} hint="Juga dipakai di pesan WhatsApp saat pengunjung memesan." required />
            <div className="grid gap-2">
              <ChoiceCards legend="Mode usher" name="usherMode" columns={2} value={v.usherMode} onChange={m => set('usherMode', m)} error={errors.usherMode} options={USHER_MODES} />
              {pkg && v.usherMode !== pkg.usherMode && <p className="text-[12.5px] text-warning">Paket akan dipindah ke urutan terakhir di mode {USHER_LABEL[v.usherMode]}.</p>}
            </div>
            <TextareaField label="Deskripsi singkat" rows={2} maxLength={DESC_MAX} value={v.description} onChange={e => set('description', e.target.value)} error={errors.description} hint="Satu kalimat di bawah nama paket." required />
            <div className="grid gap-1.5">
              <FeatureEditor features={v.features} onChange={f => set('features', f)} suggestions={PACKAGE_FEATURE_SUGGESTIONS} hint="daftar centang di kartu paket" placeholder="Mis. QR Code Check-in" />
              {errors.features && <p className="text-[12.5px] text-danger" role="alert">{errors.features}</p>}
            </div>
          </div>
        </Card>

        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Harga</CardTitle></CardHeader>
            <div className="grid gap-4 p-5 max-sm:p-4">
              <PriceFields normal={v.normalPrice} discount={v.discountPrice} onNormal={x => set('normalPrice', x)} onDiscount={x => set('discountPrice', x)} errors={{ normal: errors.normalPrice, discount: errors.discountPrice }} />
              <SwitchRow label="Terlaris" hint="Tampilkan badge Terlaris di kartu paket." checked={v.popular} onChange={x => set('popular', x)} />
            </div>
          </Card>

          <Card aria-label="Pratinjau kartu paket">
            <CardHeader><CardTitle>Pratinjau kartu</CardTitle><span className="text-[12px] text-muted">Perkiraan, bukan tampilan persis</span></CardHeader>
            <div className="p-5 max-sm:p-4" aria-hidden="true">
              <div className="grid gap-3 rounded-2xl border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-[17px] font-extrabold text-foreground">{v.name.trim() || 'Nama paket'}</b>
                  {v.popular && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">Terlaris</span>}
                </div>
                <p className="text-[12.5px] text-muted">{v.usherMode === 'pakai' ? 'Termasuk usher' : 'Tanpa usher'}{v.description.trim() ? ` · ${v.description.trim()}` : ''}</p>
                {Number(v.normalPrice) > 0 ? <PriceView normal={Number(v.normalPrice)} discount={v.discountPrice ? Number(v.discountPrice) : null} size="lg" /> : <p className="text-muted">Harga belum diisi</p>}
                <ul className="grid gap-1.5">{(features.length ? features : ['Fitur paket']).map(f => <li key={f} className="flex gap-2 text-[13px]"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}</ul>
                <span className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] bg-primary text-[13.5px] font-semibold text-white"><MessageCircle className="size-4" />Pesan via WhatsApp</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <FormBar dirty={dirty} saving={saving} cancelTo={listPath(pkg?.usherMode ?? mode)} submitLabel={pkg ? 'Simpan perubahan' : 'Simpan paket'} onDelete={pkg ? () => setConfirmDelete(true) : undefined} deleteLabel="Hapus paket" />
      <UnsavedGuard when={dirty} leaving={leaving} />
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Hapus paket ini?" confirmLabel="Hapus paket" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Paket <b className="text-foreground">{pkg?.name}</b> hilang dari halaman /bukutamu dan tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </form>
  )
}
