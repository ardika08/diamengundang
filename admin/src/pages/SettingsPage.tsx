import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, ChevronRight, ImagePlus, KeyRound, Phone, X } from 'lucide-react'
import { FormBar, RecordStates, UnsavedGuard } from '../components/form/form-kit'
import { Button } from '../components/ui/button'
import { Card, CardHeader, CardTitle } from '../components/ui/card'
import { Field } from '../components/ui/field'
import { Alert } from '../components/ui/feedback'
import { useToast } from '../components/ui/toast'
import { ApiError, api, type SiteSettings, type SiteSettingsInput } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useRecord } from '../lib/form'
import { cn, focusFirstInvalid, formatDateTimeWib, formatPhone } from '../lib/utils'

const LOGO_TYPES = ['image/png', 'image/webp', 'image/svg+xml']
const LOGO_MAX_KB = 512
const GA4 = /^G-[A-Z0-9]{6,12}$/
const PIXEL = /^\d{15,16}$/

/** Where the rest of PRD §9.8 lives in this CMS. */
const ELSEWHERE = [
  { to: '/content/footer', label: 'Kontak dan sosial media', hint: 'WhatsApp, email, alamat, Instagram, TikTok, dan tautan footer.' },
  { to: '/promotions/announcement', label: 'Announcement bar', hint: 'Teks promo di atas navbar.' },
  { to: '/promotions/popup', label: 'Popup booking', hint: 'Jadwal, kuota bulanan, dan booking terbaru.' },
]
/** Server-only secrets (PRD §9.7): never shown or editable here. */
const SECRETS = ['StarSender (API key, URL)', 'Mailketing / SMTP (reset password)', 'Google Places (API key, Place ID)']

type Logo = { file: File; preview: string } | 'remove' | null
type V = { leadRecipientWhatsapp: string; siteWhatsapp: string; ga4Id: string; metaPixelId: string; logo: Logo }
type Errors = Partial<Record<'leadRecipientWhatsapp' | 'siteWhatsapp' | 'ga4Id' | 'metaPixelId' | 'logo', string>>
const toValues = (s: SiteSettings): V => ({ leadRecipientWhatsapp: s.leadRecipientWhatsapp, siteWhatsapp: s.siteWhatsapp, ga4Id: s.ga4Id, metaPixelId: s.metaPixelId, logo: null })
const PHONE = /^08\d{8,12}$/
const waDigits = (s: string) => s.replace(/\D/g, '').slice(0, 14)
const snap = (v: V) => JSON.stringify({ ...v, logo: v.logo && v.logo !== 'remove' ? v.logo.preview : v.logo })

/** PRD §5.4 / §9.8 "Pengaturan": lead recipient number, site WhatsApp button number (owner decision 23 Dec 2026), analytics IDs, logo. */
export function SettingsPage() {
  const { load, retry } = useRecord('settings', () => api.getSettings(), 'Pengaturan gagal dimuat.')
  return <RecordStates load={load} retry={retry} back={null} noun="pengaturan">{s => s && <SettingsForm data={s} />}</RecordStates>
}

function SettingsForm({ data }: { data: SiteSettings }) {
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
  const dirty = snap(v) !== snap(initial)
  const preview = v.logo && v.logo !== 'remove' ? v.logo.preview : null
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  const logo = v.logo === 'remove' ? null : preview ?? saved.logoUrl

  const set = <K extends keyof V>(k: K, val: V[K]) => { setV(s => ({ ...s, [k]: val })); if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })) }
  function pick(file: File | undefined) {
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) return setErrors(e => ({ ...e, logo: 'Format harus PNG, WebP, atau SVG.' }))
    if (file.size > LOGO_MAX_KB * 1024) return setErrors(e => ({ ...e, logo: `Ukuran maksimal ${LOGO_MAX_KB} KB.` }))
    setErrors(e => ({ ...e, logo: undefined }))
    set('logo', { file, preview: URL.createObjectURL(file) })
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    const e: Errors = {}
    if (!PHONE.test(v.leadRecipientWhatsapp)) e.leadRecipientWhatsapp = 'Nomor diawali 08, 10–14 digit.'
    if (!PHONE.test(v.siteWhatsapp)) e.siteWhatsapp = 'Nomor diawali 08, 10–14 digit.'
    if (v.ga4Id.trim() && !GA4.test(v.ga4Id.trim())) e.ga4Id = 'Format G-XXXXXXXXXX (lihat Admin GA4 › Aliran data).'
    if (v.metaPixelId.trim() && !PIXEL.test(v.metaPixelId.trim())) e.metaPixelId = 'Berisi 15–16 angka (lihat Events Manager).'
    setErrors(e); setFormError(null)
    if (Object.values(e).some(Boolean)) { setFormError('Periksa isian yang ditandai.'); return focusFirstInvalid(formRef.current) }
    setSaving(true)
    try {
      const input: SiteSettingsInput = {
        leadRecipientWhatsapp: v.leadRecipientWhatsapp, siteWhatsapp: v.siteWhatsapp, ga4Id: v.ga4Id.trim(), metaPixelId: v.metaPixelId.trim(),
        ...(v.logo === 'remove' ? { logo: 'remove' as const } : v.logo ? { logo: v.logo.file } : {}),
      }
      const next = await api.updateSettings(input)
      const nv = toValues(next)
      setSaved(next); setInitial(nv); setV(nv)
      toast('Pengaturan disimpan.')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) { setErrors(err.fields as Errors); setFormError(err.message); focusFirstInvalid(formRef.current) }
      else setFormError(err instanceof ApiError ? err.message : 'Pengaturan gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Pengaturan</h1>
      <p className="mt-1 mb-5 max-w-[66ch] text-muted">Pengaturan situs yang tidak rahasia. Terakhir disimpan {formatDateTimeWib(saved.updatedAt)}.</p>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>WhatsApp admin</CardTitle></CardHeader>
            <div className="grid gap-3 p-5 max-sm:p-4">
              <Field label="Nomor penerima lead" icon={<Phone aria-hidden="true" />} inputMode="numeric" value={v.leadRecipientWhatsapp}
                onChange={e => set('leadRecipientWhatsapp', waDigits(e.target.value))} error={errors.leadRecipientWhatsapp}
                hint="Menerima pesan WhatsApp otomatis setiap ada lead baru dari form situs." required />
              {v.leadRecipientWhatsapp !== saved.leadRecipientWhatsapp && PHONE.test(v.leadRecipientWhatsapp) && (
                <Alert tone="warning">Setelah disimpan, notifikasi lead baru dikirim ke {formatPhone(v.leadRecipientWhatsapp)}, bukan lagi ke {formatPhone(saved.leadRecipientWhatsapp)}.</Alert>
              )}
              <div className="mt-2 grid gap-1.5">
                <Field label="Nomor tombol WhatsApp di situs" icon={<Phone aria-hidden="true" />} inputMode="numeric" value={v.siteWhatsapp}
                  onChange={e => set('siteWhatsapp', waDigits(e.target.value))} error={errors.siteWhatsapp}
                  hint="Dibuka pengunjung lewat tombol WhatsApp: desain custom, paket Bukutamu, Chat WhatsApp, dan setelah booking di /booking." required />
                {v.siteWhatsapp !== v.leadRecipientWhatsapp && PHONE.test(v.leadRecipientWhatsapp) && (
                  <div><Button type="button" variant="ghost" size="sm" className="min-h-10 px-2 text-primary" onClick={() => set('siteWhatsapp', v.leadRecipientWhatsapp)}>Samakan dengan nomor penerima lead</Button></div>
                )}
              </div>
              {v.siteWhatsapp !== saved.siteWhatsapp && PHONE.test(v.siteWhatsapp) && (
                <Alert tone="warning">Setelah disimpan, semua tombol WhatsApp di situs membuka chat ke {formatPhone(v.siteWhatsapp)}, bukan lagi ke {formatPhone(saved.siteWhatsapp)}.</Alert>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Analytics</CardTitle><BarChart3 className="size-[18px] text-muted" aria-hidden="true" /></CardHeader>
            <div className="grid gap-5 p-5 max-sm:p-4">
              <Field label="GA4 Measurement ID" optional placeholder="G-XXXXXXXXXX" value={v.ga4Id} maxLength={16} onChange={e => set('ga4Id', e.target.value.toUpperCase())} error={errors.ga4Id} hint="Kosong = Google Analytics tidak dipasang." />
              <Field label="Meta Pixel ID" optional inputMode="numeric" placeholder="15–16 angka" value={v.metaPixelId} onChange={e => set('metaPixelId', e.target.value.replace(/\D/g, '').slice(0, 16))} error={errors.metaPixelId} hint="Kosong = Meta Pixel tidak dipasang." />
              <p className="text-[12.5px] text-muted">Event yang dikirim situs: klik CTA lead, mulai dan kirim form, klik checkout tema, klik desain custom, klik paket Bukutamu, dan buka contoh pesan WhatsApp. Data pribadi pengunjung tidak ikut dikirim.</p>
            </div>
          </Card>
        </div>

        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Logo</CardTitle></CardHeader>
            <div className="grid gap-3 p-5 max-sm:p-4">
              <div className="grid gap-2 min-[400px]:grid-cols-2" aria-label="Pratinjau logo">
                {(['bg-card', 'bg-foreground'] as const).map(bg => (
                  <div key={bg} className={cn('grid h-16 min-w-0 place-items-center overflow-hidden rounded-xl px-3 ring-1 ring-black/5 min-[400px]:h-20', bg)}>
                    {logo ? <img src={logo} alt={bg === 'bg-card' ? 'Pratinjau logo di latar terang' : ''} className="max-h-10 max-w-full object-contain" />
                      : <span className={cn('text-[17px] font-extrabold tracking-[-.03em] sm:text-[19px]', bg === 'bg-card' ? 'text-foreground' : 'text-white')}>diamengundang<span className="text-primary">.</span></span>}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-border-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
                  <ImagePlus className="size-[18px]" aria-hidden="true" />{logo ? 'Ganti logo' : 'Unggah logo'}
                  <input type="file" accept={LOGO_TYPES.join(',')} className="sr-only" aria-invalid={errors.logo ? true : undefined} aria-describedby="logo-help" onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }} />
                </label>
                {logo && <Button type="button" variant="ghost" size="sm" className="min-h-10" onClick={() => set('logo', saved.logoUrl ? 'remove' : null)}><X aria-hidden="true" />Pakai teks</Button>}
              </div>
              <p id="logo-help" className={cn('text-[12.5px]', errors.logo ? 'text-danger' : 'text-muted')}>{errors.logo ?? `PNG, WebP, atau SVG berlatar transparan, tinggi minimal 80 px, maks. ${LOGO_MAX_KB} KB. Tanpa logo, situs memakai tulisan "diamengundang.". Cek keterbacaan di latar terang dan gelap.`}</p>
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Diatur di menu lain</CardTitle></CardHeader>
            <ul className="grid p-2">
              {ELSEWHERE.map(x => (
                <li key={x.to}><Link to={x.to} className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-background">
                  <span className="min-w-0 flex-1"><b className="block font-semibold text-foreground">{x.label}</b><span className="text-[12.5px] text-muted">{x.hint}</span></span>
                  <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                </Link></li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader><CardTitle>Disimpan di server</CardTitle><KeyRound className="size-[18px] text-muted" aria-hidden="true" /></CardHeader>
            <div className="grid gap-2 p-5 max-sm:p-4">
              <p className="text-[13px] text-body">Kunci rahasia tidak bisa dilihat atau diubah dari CMS. Perubahan dilakukan developer di konfigurasi server.</p>
              <ul className="grid list-disc gap-1 pl-5 text-[13px] text-muted">{SECRETS.map(s => <li key={s}>{s}</li>)}</ul>
            </div>
          </Card>
        </div>
      </div>

      <FormBar dirty={dirty} saving={saving} onCancel={() => { setV(initial); setErrors({}); setFormError(null) }} submitLabel="Simpan pengaturan" />
      <UnsavedGuard when={dirty} leaving={leaving} />
    </form>
  )
}
