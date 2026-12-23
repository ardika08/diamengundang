import { useEffect } from 'react'
import { ImagePlus, Link2, Play, Video, X } from 'lucide-react'
import { SwitchRow } from '../../components/form/form-kit'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field, TextareaField } from '../../components/ui/field'
import type { ContentRecord } from '../../lib/api'
import { cn, normalizeInstagramUrl } from '../../lib/utils'
import { ContentFormPage, type FormConfig, type FormCtx, type FormErrors } from './content-form'
import { ContentListPage, type ListConfig } from './content-list'

/** Same limit as web/src/data/testimonials.ts (MAX_TESTIMONIALS). */
const MAX_SHOWN = 6
const BASE = '/content/testimonials'
const QUOTE_MAX = 90
const POSTER_MAX_MB = 1
const POSTER_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const label = (r: ContentRecord<'testimonials'>) => r.name || r.handle || `Testimoni ${r.order}`

const list: ListConfig<'testimonials'> = {
  kind: 'testimonials', title: 'Testimoni', basePath: BASE, noun: 'testimoni', icon: <Video />,
  intro: `Kartu video Instagram di beranda. Maksimal ${MAX_SHOWN} testimoni aktif tampil, sesuai urutan di sini.`,
  label,
  meta: r => <>
    {r.handle && <span>{r.handle}</span>}
    <span className={cn('inline-flex items-center gap-1', !r.instagramUrl && 'text-warning')}>{r.instagramUrl ? <><Play className="size-3 fill-current" aria-hidden="true" />Video Instagram</> : 'Tanpa video (kartu tanpa tombol play)'}</span>
  </>,
  notes: (_l, all) => {
    const active = all.filter(r => r.active).length
    return [
      active > MAX_SHOWN ? `Ada ${active} testimoni aktif. Situs hanya menampilkan ${MAX_SHOWN} yang pertama sesuai urutan.` : null,
      all.length > 0 && active === 0 ? 'Belum ada testimoni aktif, jadi bagian Testimoni tidak tampil di beranda.' : null,
    ]
  },
  emptyText: () => 'Bagian Testimoni tidak tampil di beranda sampai ada testimoni aktif.',
  deleteText: 'hilang dari bagian Testimoni dan tidak bisa dikembalikan.',
}

type Poster = { file: File; preview: string } | 'remove' | null
type V = { instagramUrl: string; handle: string; name: string; quote: string; active: boolean; poster: Poster }

const form: FormConfig<'testimonials', V> = {
  kind: 'testimonials', noun: 'testimoni', listPath: () => BASE, label,
  deleteText: 'hilang dari bagian Testimoni dan tidak bisa dikembalikan.',
  toValues: r => ({ instagramUrl: r?.instagramUrl ?? '', handle: r?.handle ?? '', name: r?.name ?? '', quote: r?.quote ?? '', active: r?.active ?? true, poster: null }),
  snapshot: v => JSON.stringify({ ...v, poster: v.poster === null ? null : v.poster === 'remove' ? 'remove' : v.poster.preview }),
  validate: v => {
    const e: FormErrors = {}
    if (v.instagramUrl.trim() && !normalizeInstagramUrl(v.instagramUrl)) e.instagramUrl = 'Bukan tautan post atau reel Instagram. Contoh: https://www.instagram.com/reel/ABC123/'
    if (v.handle.trim() && !/^@?[A-Za-z0-9._]{1,30}$/.test(v.handle.trim())) e.handle = 'Hanya huruf, angka, titik, dan garis bawah (maks. 30).'
    if (!v.instagramUrl.trim() && !v.name.trim() && !v.quote.trim()) e.instagramUrl = 'Isi tautan Instagram, atau minimal nama atau kutipan.'
    return e
  },
  toInput: v => ({
    instagramUrl: normalizeInstagramUrl(v.instagramUrl), handle: v.handle.trim() ? `@${v.handle.trim().replace(/^@/, '')}` : '', name: v.name.trim(), quote: v.quote.trim(), active: v.active,
    ...(v.poster === 'remove' ? { poster: 'remove' as const } : v.poster ? { poster: v.poster.file } : {}),
  }),
  render: ctx => <TestimonialFields {...ctx} />,
}

function TestimonialFields({ v, set, errors, setErrors, record }: FormCtx<'testimonials', V>) {
  const previewUrl = v.poster && v.poster !== 'remove' ? v.poster.preview : null
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  const poster = v.poster === 'remove' ? null : previewUrl ?? record?.posterUrl ?? null
  const url = normalizeInstagramUrl(v.instagramUrl)
  const handle = v.handle.trim() ? `@${v.handle.trim().replace(/^@/, '')}` : ''

  function pick(file: File | undefined) {
    if (!file) return
    if (!POSTER_TYPES.includes(file.type)) return setErrors(e => ({ ...e, poster: 'Format harus JPG, PNG, atau WebP.' }))
    if (file.size > POSTER_MAX_MB * 1024 * 1024) return setErrors(e => ({ ...e, poster: `Ukuran maksimal ${POSTER_MAX_MB} MB.` }))
    setErrors(e => ({ ...e, poster: undefined }))
    set('poster', { file, preview: URL.createObjectURL(file) })
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card>
        <CardHeader><CardTitle>Isi testimoni</CardTitle></CardHeader>
        <div className="grid gap-5 p-5 max-sm:p-4">
          <Field label="Tautan Instagram" optional type="url" inputMode="url" icon={<Link2 aria-hidden="true" />} placeholder="https://www.instagram.com/reel/…" value={v.instagramUrl}
            onChange={e => set('instagramUrl', e.target.value)} error={errors.instagramUrl}
            hint={url ? <>Disimpan sebagai <span className="break-all text-foreground">{url}</span></> : 'Post atau reel. Tanpa tautan, kartu tampil tanpa tombol play.'} />
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Handle" optional placeholder="@akunmempelai" value={v.handle} maxLength={31} onChange={e => set('handle', e.target.value)} error={errors.handle} hint="Chip kecil di atas kartu." />
            <Field label="Nama" optional placeholder="Mis. Nadia & Raka" value={v.name} maxLength={40} onChange={e => set('name', e.target.value)} hint="Tampil di bawah kartu." />
          </div>
          <TextareaField label="Kutipan" optional rows={2} maxLength={QUOTE_MAX} value={v.quote} onChange={e => set('quote', e.target.value)} hint="Satu kalimat pendek, maksimal 2 baris di kartu." />
          <SwitchRow label="Aktif" hint={`Hanya testimoni aktif yang tampil (maks. ${MAX_SHOWN}).`} checked={v.active} onChange={x => set('active', x)} />
          <p className="text-[12.5px] text-muted">Pastikan pemilik video sudah setuju videonya ditampilkan.</p>
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Poster</CardTitle></CardHeader>
        <div className="grid grid-cols-[132px_minmax(0,1fr)] items-start gap-4 p-5 max-sm:p-4">
          <div aria-hidden="true" className="relative aspect-[9/16] overflow-hidden rounded-xl bg-[linear-gradient(160deg,#1f2a44,#5b3a5e)] text-white ring-1 ring-black/5">
            {poster && <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />}
            <span className="absolute inset-0 bg-[linear-gradient(transparent_45%,rgba(0,0,0,.65))]" />
            {handle && <span className="absolute top-2 left-2 max-w-[calc(100%-16px)] truncate rounded-full bg-black/45 px-1.5 text-[9px] font-semibold">{handle}</span>}
            {url && <span className="absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-full bg-white/90 text-foreground"><Play className="size-3.5 fill-current" /></span>}
            <span className="absolute inset-x-2 bottom-2 grid gap-0.5">
              {v.quote.trim() && <span className="line-clamp-2 text-[9px] leading-tight">{v.quote.trim()}</span>}
              {v.name.trim() && <b className="truncate text-[10px]">{v.name.trim()}</b>}
            </span>
          </div>
          <div className="grid gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-border-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
              <ImagePlus className="size-[18px]" aria-hidden="true" />{poster ? 'Ganti poster' : 'Pilih gambar'}
              <input type="file" accept={POSTER_TYPES.join(',')} className="sr-only" aria-invalid={errors.poster ? true : undefined} aria-describedby="poster-help"
                onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }} />
            </label>
            {poster && <Button type="button" variant="ghost" size="sm" className="min-h-10" onClick={() => set('poster', record?.posterUrl ? 'remove' : null)}><X aria-hidden="true" />Hapus poster</Button>}
            <p id="poster-help" className={cn('text-[12.5px]', errors.poster ? 'text-danger' : 'text-muted')}>{errors.poster ?? `Opsional. Rasio 9:16, mis. 720 × 1280 px. JPG, PNG, atau WebP, maks. ${POSTER_MAX_MB} MB. Tanpa poster, kartu memakai gradasi.`}</p>
            <p className="text-[12px] text-muted">Pratinjau kartu ini perkiraan.</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export function TestimonialListPage() { return <ContentListPage {...list} /> }
export function TestimonialFormPage() { return <ContentFormPage {...form} /> }
