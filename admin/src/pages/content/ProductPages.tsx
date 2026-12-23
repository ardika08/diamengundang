import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ImagePlus, Pencil, X } from 'lucide-react'
import { BackLink, FormBar, RecordStates, UnsavedGuard } from '../../components/form/form-kit'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field, TextareaField } from '../../components/ui/field'
import { Alert, Skeleton } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type ProductPage, type ProductPageInput } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useRecord } from '../../lib/form'
import { PUBLIC_SITE_URL } from '../../lib/nav'
import { cn, focusFirstInvalid, formatDateTimeWib } from '../../lib/utils'

/** h1 lines are `nowrap` on the site (max ~64px); longer lines would push the layout. */
const LINE_MAX = 24
const SUB_MAX = 200
const SEO_TITLE_MAX = 60
const SEO_DESC_MAX = 160
const SEO_DESC_MIN = 70
const OG_MAX_MB = 1
const OG_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const BASE = '/content/pages'

/** Title with the highlighted words marked, as on the site hero. */
function HeroTitle({ line1, line2, mark }: { line1: string; line2: string; mark: string }) {
  const render = (s: string): ReactNode => {
    const i = mark ? s.indexOf(mark) : -1
    return i < 0 ? s : <>{s.slice(0, i)}<span className="rounded bg-primary-soft px-1 text-primary">{mark}</span>{s.slice(i + mark.length)}</>
  }
  const markLine = mark && !line1.includes(mark) ? 2 : 1
  return (
    <span className="grid">
      <span className="whitespace-nowrap">{markLine === 1 ? render(line1) : line1}</span>
      {line2 && <span className="whitespace-nowrap">{markLine === 2 ? render(line2) : line2}</span>}
    </span>
  )
}

/** PRD §5.4 "Halaman produk": hero title/subtitle + SEO for /tema and /bukutamu (owner decision 23 Dec 2026). */
export function ProductPagesList() {
  const { expire } = useAuth()
  const [pages, setPages] = useState<ProductPage[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    api.listPages().then(p => { if (alive) setPages(p) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setError(err instanceof ApiError ? err.message : 'Halaman gagal dimuat.')
    })
    return () => { alive = false }
  }, [attempt, expire])

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Halaman Produk</h1>
      <p className="mt-1 mb-5 max-w-[66ch] text-muted">Judul dan subjudul hero serta SEO halaman /tema dan /bukutamu. Katalog, paket, fitur, dan FAQ diatur di menunya masing-masing.</p>
      {error ? (
        <Alert tone="danger" className="items-center"><span><b>{error}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setError(null); setPages(null); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {pages === null ? Array.from({ length: 2 }, (_, i) => <Card key={i} className="grid gap-3 p-5" aria-hidden="true"><Skeleton className="h-5 w-24" /><Skeleton className="h-16" /><Skeleton className="h-10" /></Card>) : pages.map(p => (
            <Card key={p.key} className="grid content-start">
              <CardHeader><CardTitle>{p.path}</CardTitle><span className="text-[12px] text-muted">Disimpan {formatDateTimeWib(p.updatedAt)}</span></CardHeader>
              <div className="grid gap-3 p-5 max-sm:p-4">
                <p className="overflow-hidden pb-0.5 text-[20px] leading-[1.3] font-extrabold tracking-[-.02em] text-foreground"><HeroTitle line1={p.heroTitle} line2={p.heroTitleLine2} mark={p.heroHighlight} /></p>
                <p className="line-clamp-2 text-[13px] text-muted">{p.heroSubtitle}</p>
                <dl className="grid gap-1 rounded-xl bg-background p-3 text-[12.5px]">
                  <div className="flex gap-2"><dt className="w-24 shrink-0 text-muted">Judul SEO</dt><dd className="min-w-0 break-words text-foreground">{p.seoTitle}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 text-muted">Deskripsi</dt><dd className={cn('min-w-0', p.seoDescription ? 'line-clamp-2 text-foreground' : 'text-warning')}>{p.seoDescription || 'Belum diisi'}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 text-muted">Gambar share</dt><dd className={p.ogImageUrl ? 'text-foreground' : 'text-warning'}>{p.ogImageUrl ? 'Ada' : 'Belum ada'}</dd></div>
                </dl>
                <div><Button asChild variant="outline" size="sm" className="min-h-10"><Link to={`${BASE}/${p.key}`} aria-label={`Edit halaman ${p.path}`}><Pencil aria-hidden="true" />Edit</Link></Button></div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}

type OgImage = { file: File; preview: string } | 'remove' | null
type V = Omit<ProductPageInput, 'ogImage'> & { ogImage: OgImage }
type Errors = Partial<Record<keyof V, string>>
const snapshot = (v: V) => JSON.stringify({ ...v, ogImage: v.ogImage && v.ogImage !== 'remove' ? v.ogImage.preview : v.ogImage })

export function ProductPageForm() {
  const { key } = useParams()
  const { load, retry } = useRecord(key, k => api.getPage(k), 'Halaman gagal dimuat.')
  const back = <BackLink to={BASE}>Semua halaman</BackLink>
  return <RecordStates load={load} retry={retry} back={back} noun="halaman">{p => p && <PageForm page={p} back={back} />}</RecordStates>
}

function PageForm({ page, back }: { page: ProductPage; back: ReactNode }) {
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const toValues = (p: ProductPage): V => ({ heroTitle: p.heroTitle, heroTitleLine2: p.heroTitleLine2, heroHighlight: p.heroHighlight, heroSubtitle: p.heroSubtitle, seoTitle: p.seoTitle, seoDescription: p.seoDescription, ogImage: null })
  const [saved, setSaved] = useState(page)
  const [initial, setInitial] = useState(() => toValues(page))
  const [v, setV] = useState<V>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const leaving = useRef(false)
  const dirty = snapshot(v) !== snapshot(initial)
  const previewUrl = v.ogImage && v.ogImage !== 'remove' ? v.ogImage.preview : null
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  const og = v.ogImage === 'remove' ? null : previewUrl ?? saved.ogImageUrl

  const set = <K extends keyof V>(k: K, val: V[K]) => { setV(s => ({ ...s, [k]: val })); if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })) }

  function pick(file: File | undefined) {
    if (!file) return
    if (!OG_TYPES.includes(file.type)) return setErrors(e => ({ ...e, ogImage: 'Format harus JPG, PNG, atau WebP.' }))
    if (file.size > OG_MAX_MB * 1024 * 1024) return setErrors(e => ({ ...e, ogImage: `Ukuran maksimal ${OG_MAX_MB} MB.` }))
    setErrors(e => ({ ...e, ogImage: undefined }))
    set('ogImage', { file, preview: URL.createObjectURL(file) })
  }

  function validate(): Errors {
    const e: Errors = {}
    if (!v.heroTitle.trim()) e.heroTitle = 'Judul wajib diisi.'
    const mark = v.heroHighlight.trim()
    if (mark && !`${v.heroTitle} ${v.heroTitleLine2}`.includes(mark)) e.heroHighlight = 'Harus sama persis dengan kata di judul.'
    if (!v.heroSubtitle.trim()) e.heroSubtitle = 'Subjudul wajib diisi.'
    if (!v.seoTitle.trim()) e.seoTitle = 'Judul SEO wajib diisi.'
    return e
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    const errs = validate()
    setErrors(errs)
    setFormError(null)
    if (Object.values(errs).some(Boolean)) { setFormError('Periksa isian yang ditandai.'); return focusFirstInvalid(formRef.current) }
    setSaving(true)
    try {
      const input: ProductPageInput = {
        heroTitle: v.heroTitle.trim(), heroTitleLine2: v.heroTitleLine2.trim(), heroHighlight: v.heroHighlight.trim(), heroSubtitle: v.heroSubtitle.trim(),
        seoTitle: v.seoTitle.trim(), seoDescription: v.seoDescription.trim(),
        ...(v.ogImage === 'remove' ? { ogImage: 'remove' as const } : v.ogImage ? { ogImage: v.ogImage.file } : {}),
      }
      const next = await api.updatePage(page.key, input)
      const nv = toValues(next)
      setSaved(next); setInitial(nv); setV(nv)
      toast(`Halaman ${next.path} disimpan.`)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) {
        setErrors(err.fields as Errors); setFormError(err.message); focusFirstInvalid(formRef.current)
      } else setFormError(err instanceof ApiError ? err.message : 'Halaman gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  const descLen = v.seoDescription.trim().length
  const host = PUBLIC_SITE_URL.replace(/^https?:\/\//, '')
  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      {back}
      <h1 className="mb-5 text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Edit halaman {page.path}</h1>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader><CardTitle>Hero</CardTitle></CardHeader>
          <div className="grid gap-5 p-5 max-sm:p-4">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Judul baris 1" value={v.heroTitle} maxLength={LINE_MAX} onChange={e => set('heroTitle', e.target.value)} error={errors.heroTitle} hint={`${v.heroTitle.length}/${LINE_MAX}`} required />
              <Field label="Judul baris 2" optional value={v.heroTitleLine2} maxLength={LINE_MAX} onChange={e => set('heroTitleLine2', e.target.value)} hint={`${v.heroTitleLine2.length}/${LINE_MAX}`} />
            </div>
            <p className="-mt-2 text-[12.5px] text-muted">Tiap baris tidak dipatah di desktop, jadi dibatasi {LINE_MAX} karakter.</p>
            <Field label="Kata yang disorot" optional value={v.heroHighlight} maxLength={LINE_MAX} onChange={e => set('heroHighlight', e.target.value)} error={errors.heroHighlight} hint="Tulis sama persis dengan bagian judul yang ingin diberi warna." />
            <TextareaField label="Subjudul" rows={3} maxLength={SUB_MAX} value={v.heroSubtitle} onChange={e => set('heroSubtitle', e.target.value)} error={errors.heroSubtitle} required />
            <div className="rounded-xl bg-background p-4" aria-label="Pratinjau hero">
              <p className="mb-2 text-[12px] font-semibold text-muted">Pratinjau (perkiraan)</p>
              <p className="overflow-x-auto pb-1 text-[26px] leading-[1.25] font-extrabold tracking-[-.03em] text-foreground max-sm:text-[20px]"><HeroTitle line1={v.heroTitle || 'Judul'} line2={v.heroTitleLine2} mark={v.heroHighlight.trim()} /></p>
              <p className="mt-2 text-[13.5px] text-body">{v.heroSubtitle || 'Subjudul'}</p>
            </div>
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
          <div className="grid gap-5 p-5 max-sm:p-4">
            <Field label="Judul SEO" value={v.seoTitle} maxLength={SEO_TITLE_MAX} onChange={e => set('seoTitle', e.target.value)} error={errors.seoTitle} hint={`Judul di tab browser dan hasil Google. ${v.seoTitle.length}/${SEO_TITLE_MAX}`} required />
            <TextareaField label="Deskripsi meta" optional rows={3} maxLength={SEO_DESC_MAX} value={v.seoDescription} onChange={e => set('seoDescription', e.target.value)}
              hint={descLen === 0 ? 'Kosong: Google memilih potongan teks halaman sendiri.' : descLen < SEO_DESC_MIN ? `Agak pendek. Disarankan ${SEO_DESC_MIN}–${SEO_DESC_MAX} karakter.` : 'Panjang sudah pas.'} />
            <div className="grid gap-1 rounded-xl bg-background p-4" aria-label="Pratinjau hasil Google">
              <p className="mb-1 text-[12px] font-semibold text-muted">Pratinjau hasil Google (perkiraan)</p>
              <span className="truncate text-[12.5px] text-body">{host}{page.path}</span>
              <span className="truncate text-[17px] text-[#1a0dab]">{v.seoTitle || 'Judul SEO'}</span>
              <span className="line-clamp-2 text-[13px] text-muted">{v.seoDescription || 'Google akan menampilkan potongan teks dari halaman.'}</span>
            </div>
            <div className="grid gap-2">
              <p className="text-[13px] font-semibold text-foreground">Gambar share <span className="font-normal text-muted">(opsional)</span></p>
              <div className="grid aspect-[1200/630] max-w-[360px] place-items-center overflow-hidden rounded-xl bg-surface ring-1 ring-black/5">
                {og ? <img src={og} alt="Pratinjau gambar share" className="size-full object-cover" /> : <ImagePlus className="size-6 text-subtle" aria-hidden="true" />}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-border-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
                  <ImagePlus className="size-[18px]" aria-hidden="true" />{og ? 'Ganti gambar' : 'Pilih gambar'}
                  <input type="file" accept={OG_TYPES.join(',')} className="sr-only" aria-invalid={errors.ogImage ? true : undefined} aria-describedby="og-help" onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }} />
                </label>
                {og && <Button type="button" variant="ghost" size="sm" className="min-h-10" onClick={() => set('ogImage', saved.ogImageUrl ? 'remove' : null)}><X aria-hidden="true" />Hapus gambar</Button>}
              </div>
              <p id="og-help" className={cn('text-[12.5px]', errors.ogImage ? 'text-danger' : 'text-muted')}>{errors.ogImage ?? `Tampil saat tautan dibagikan di WhatsApp atau media sosial. 1200 × 630 px, JPG, PNG, atau WebP, maks. ${OG_MAX_MB} MB.`}</p>
            </div>
          </div>
        </Card>
      </div>

      <FormBar dirty={dirty} saving={saving} onCancel={() => { setV(initial); setErrors({}); setFormError(null) }} submitLabel="Simpan halaman" />
      <UnsavedGuard when={dirty} leaving={leaving} />
    </form>
  )
}
