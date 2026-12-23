import { useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, AtSign, Link2, MapPin, Phone, Plus, X } from 'lucide-react'
import { FormBar, RecordStates, UnsavedGuard } from '../../components/form/form-kit'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field, TextareaField } from '../../components/ui/field'
import { Alert } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type FooterContent, type FooterInput } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useRecord } from '../../lib/form'
import { focusFirstInvalid, formatDateTimeWib, isHttpUrl } from '../../lib/utils'

const MAX_GROUPS = 4
const MAX_LINKS = 8
let rowKey = 0
type LinkRow = { key: number; label: string; url: string }
type GroupRow = { key: number; id: string; title: string; links: LinkRow[] }
type V = Omit<FooterInput, 'groups'> & { groups: GroupRow[] }
type Errors = Record<string, string | undefined>

const toValues = (f: FooterContent): V => ({
  tagline: f.tagline, whatsapp: f.whatsapp, email: f.email, address: f.address, mapsUrl: f.mapsUrl, instagramUrl: f.instagramUrl, tiktokUrl: f.tiktokUrl, copyright: f.copyright,
  groups: f.groups.map(g => ({ key: ++rowKey, id: g.id, title: g.title, links: g.links.map(l => ({ key: ++rowKey, ...l })) })),
})
const toInput = (v: V): FooterInput => ({
  tagline: v.tagline.trim(), whatsapp: v.whatsapp, email: v.email.trim(), address: v.address.trim(), mapsUrl: v.mapsUrl.trim(),
  instagramUrl: v.instagramUrl.trim(), tiktokUrl: v.tiktokUrl.trim(), copyright: v.copyright.trim(),
  groups: v.groups.map(g => ({ id: g.id, title: g.title.trim(), links: g.links.map(l => ({ label: l.label.trim(), url: l.url.trim() })) })),
})
const snapshot = (v: V) => JSON.stringify(toInput(v))
/** Internal route ("/tema"), landing anchor ("/#faq"), full URL, or mailto. */
const okLink = (u: string) => /^\/(?!\/)/.test(u) || isHttpUrl(u) || /^mailto:\S+@\S+$/.test(u)

function validate(v: V): Errors {
  const e: Errors = {}
  if (!v.tagline.trim()) e.tagline = 'Tagline wajib diisi.'
  if (!/^08\d{8,12}$/.test(v.whatsapp)) e.whatsapp = 'Nomor diawali 08, 10–14 digit.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Format email tidak valid.'
  if (!v.address.trim()) e.address = 'Alamat wajib diisi.'
  for (const k of ['mapsUrl', 'instagramUrl', 'tiktokUrl'] as const) if (v[k].trim() && !isHttpUrl(v[k].trim())) e[k] = 'Harus diawali http:// atau https://.'
  if (!v.copyright.includes('{year}')) e.copyright = 'Harus memuat {year} agar tahun terisi otomatis.'
  v.groups.forEach((g, gi) => {
    if (!g.title.trim()) e[`g${gi}`] = 'Judul grup wajib diisi.'
    g.links.forEach((l, li) => {
      if (!l.label.trim()) e[`g${gi}l${li}label`] = 'Teks wajib diisi.'
      if (!okLink(l.url.trim())) e[`g${gi}l${li}url`] = 'Pakai /halaman, /#bagian, atau https://…'
    })
  })
  return e
}

/** PRD §5.4 Footer: one document (seed web/src/data/footer.ts). Logo stays in Pengaturan. */
export function FooterPage() {
  const { load, retry } = useRecord('footer', () => api.getFooter(), 'Footer gagal dimuat.')
  return <RecordStates load={load} retry={retry} back={null} noun="footer">{f => f && <FooterForm data={f} />}</RecordStates>
}

function FooterForm({ data }: { data: FooterContent }) {
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const [initial, setInitial] = useState(() => toValues(data))
  const [updatedAt, setUpdatedAt] = useState(data.updatedAt)
  const [v, setV] = useState<V>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const leaving = useRef(false)
  const [year] = useState(() => new Date().getFullYear())
  const dirty = snapshot(v) !== snapshot(initial)

  const set = <K extends keyof V>(k: K, val: V[K]) => { setV(s => ({ ...s, [k]: val })); if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })) }
  const setGroups = (fn: (g: GroupRow[]) => GroupRow[]) => setV(s => ({ ...s, groups: fn(s.groups) }))
  const clear = (k: string) => { if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })) }
  const focusLater = (sel: string) => requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(sel)?.focus())
  const swap = <T,>(a: T[], i: number, j: number) => { const n = [...a];[n[i], n[j]] = [n[j], n[i]]; return n }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate(v)
    setErrors(errs)
    setFormError(null)
    if (Object.values(errs).some(Boolean)) {
      setFormError('Periksa isian yang ditandai.')
      return focusFirstInvalid(formRef.current)
    }
    setSaving(true)
    try {
      const saved = await api.updateFooter(toInput(v))
      const next = toValues(saved)
      setInitial(next); setV(next); setUpdatedAt(saved.updatedAt)
      toast('Footer disimpan.')
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) {
        setErrors(err.fields); setFormError(err.message); focusFirstInvalid(formRef.current)
      } else setFormError(err instanceof ApiError ? err.message : 'Footer gagal disimpan. Coba lagi.')
    } finally { setSaving(false) }
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Footer</h1>
        <p className="mt-1 max-w-[66ch] text-muted">Tampil di bawah semua halaman situs. Terakhir disimpan {formatDateTimeWib(updatedAt)}.</p>
      </div>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Kontak</CardTitle></CardHeader>
            <div className="grid gap-5 p-5 max-sm:p-4">
              <TextareaField label="Tagline" rows={2} maxLength={120} value={v.tagline} onChange={e => set('tagline', e.target.value)} error={errors.tagline} hint="Kalimat di bawah logo." required />
              <Field label="WhatsApp" icon={<Phone aria-hidden="true" />} inputMode="numeric" value={v.whatsapp} onChange={e => set('whatsapp', e.target.value.replace(/\D/g, '').slice(0, 14))} error={errors.whatsapp} hint="Nomor lokal, mis. 085924540663. Tautan wa.me dibuat otomatis." required />
              <Field label="Email" type="email" icon={<AtSign aria-hidden="true" />} value={v.email} onChange={e => set('email', e.target.value)} error={errors.email} required />
              <TextareaField label="Alamat" rows={2} maxLength={200} value={v.address} onChange={e => set('address', e.target.value)} error={errors.address} required />
              <Field label="Tautan Google Maps" optional type="url" icon={<MapPin aria-hidden="true" />} value={v.mapsUrl} onChange={e => set('mapsUrl', e.target.value)} error={errors.mapsUrl} hint="Alamat di footer membuka tautan ini." />
            </div>
          </Card>
          <Card>
            <CardHeader><CardTitle>Sosial media</CardTitle></CardHeader>
            <div className="grid gap-5 p-5 max-sm:p-4">
              <Field label="Instagram" optional type="url" icon={<Link2 aria-hidden="true" />} value={v.instagramUrl} onChange={e => set('instagramUrl', e.target.value)} error={errors.instagramUrl} hint="Kosongkan untuk menyembunyikan ikonnya." />
              <Field label="TikTok" optional type="url" icon={<Link2 aria-hidden="true" />} value={v.tiktokUrl} onChange={e => set('tiktokUrl', e.target.value)} error={errors.tiktokUrl} hint="Kosongkan untuk menyembunyikan ikonnya." />
            </div>
          </Card>
          <Card>
            <CardHeader><CardTitle>Copyright</CardTitle></CardHeader>
            <div className="grid gap-3 p-5 max-sm:p-4">
              <Field label="Teks copyright" value={v.copyright} maxLength={120} onChange={e => set('copyright', e.target.value)} error={errors.copyright} hint="{year} diganti tahun berjalan secara otomatis." required />
              <p className="rounded-xl bg-background p-3 text-[13px]"><span className="block text-[12px] font-semibold text-muted">Tampil di situs</span>{v.copyright.replace('{year}', String(year))}</p>
            </div>
          </Card>
        </div>

        <Card className="min-w-0">
          <CardHeader><CardTitle>Grup tautan</CardTitle><span className="text-[12px] text-muted">Maks. {MAX_GROUPS} grup</span></CardHeader>
          <div className="grid gap-4 p-5 max-sm:p-4">
            {v.groups.map((g, gi) => (
              <fieldset key={g.key} data-group={g.key} className="grid gap-3 rounded-xl border border-border p-3.5">
                <legend className="sr-only">Grup {gi + 1}</legend>
                <div className="flex items-end gap-1.5">
                  <Field className="min-w-0 flex-1" label={`Judul grup ${gi + 1}`} value={g.title} maxLength={30}
                    onChange={e => { const t = e.target.value; clear(`g${gi}`); setGroups(gs => gs.map(x => x.key === g.key ? { ...x, title: t } : x)) }} error={errors[`g${gi}`]} />
                  <div className="flex pb-0.5">
                    <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" disabled={gi === 0} onClick={() => setGroups(gs => swap(gs, gi, gi - 1))} aria-label={`Naikkan grup ${g.title || gi + 1}`}><ArrowUp aria-hidden="true" /></Button>
                    <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" disabled={gi === v.groups.length - 1} onClick={() => setGroups(gs => swap(gs, gi, gi + 1))} aria-label={`Turunkan grup ${g.title || gi + 1}`}><ArrowDown aria-hidden="true" /></Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => setGroups(gs => gs.filter(x => x.key !== g.key))} aria-label={`Hapus grup ${g.title || gi + 1}`}><X aria-hidden="true" /></Button>
                  </div>
                </div>
                <ol className="grid gap-2.5">
                  {g.links.map((l, li) => {
                    const setLink = (patch: Partial<LinkRow>) => setGroups(gs => gs.map(x => x.key === g.key ? { ...x, links: x.links.map(y => y.key === l.key ? { ...y, ...patch } : y) } : x))
                    const moveLink = (d: -1 | 1) => setGroups(gs => gs.map(x => x.key === g.key ? { ...x, links: swap(x.links, li, li + d) } : x))
                    return (
                      <li key={l.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-1.5 border-t border-border pt-2.5 first:border-t-0 first:pt-0">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <Field label={`Teks tautan ${li + 1}`} value={l.label} maxLength={40} onChange={e => { clear(`g${gi}l${li}label`); setLink({ label: e.target.value }) }} error={errors[`g${gi}l${li}label`]} data-link={l.key} />
                          <Field label={`Alamat tautan ${li + 1}`} placeholder="/tema atau https://…" value={l.url} onChange={e => { clear(`g${gi}l${li}url`); setLink({ url: e.target.value }) }} error={errors[`g${gi}l${li}url`]} />
                        </div>
                        <div className="flex pt-6">
                          <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" disabled={li === 0} onClick={() => moveLink(-1)} aria-label={`Naikkan tautan ${l.label || li + 1}`}><ArrowUp aria-hidden="true" /></Button>
                          <Button type="button" variant="ghost" size="icon" className="max-sm:hidden" disabled={li === g.links.length - 1} onClick={() => moveLink(1)} aria-label={`Turunkan tautan ${l.label || li + 1}`}><ArrowDown aria-hidden="true" /></Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => setGroups(gs => gs.map(x => x.key === g.key ? { ...x, links: x.links.filter(y => y.key !== l.key) } : x))} aria-label={`Hapus tautan ${l.label || li + 1}`}><X aria-hidden="true" /></Button>
                        </div>
                      </li>
                    )
                  })}
                </ol>
                <div>
                  <Button type="button" variant="outline" size="sm" className="min-h-10" disabled={g.links.length >= MAX_LINKS}
                    onClick={() => { const k = ++rowKey; setGroups(gs => gs.map(x => x.key === g.key ? { ...x, links: [...x.links, { key: k, label: '', url: '' }] } : x)); focusLater(`[data-link="${k}"]`) }}>
                    <Plus aria-hidden="true" />Tambah tautan
                  </Button>
                </div>
              </fieldset>
            ))}
            <div>
              <Button type="button" variant="outline" className="min-h-10" disabled={v.groups.length >= MAX_GROUPS}
                onClick={() => { const k = ++rowKey; setGroups(gs => [...gs, { key: k, id: `grup-${k}`, title: '', links: [] }]); focusLater(`[data-group="${k}"] input`) }}>
                <Plus aria-hidden="true" />Tambah grup
              </Button>
            </div>
            <p className="text-[12.5px] text-muted">Tautan ke halaman situs ditulis seperti <code>/tema</code> atau <code>/#faq</code>. Tautan luar (https://…) dibuka di tab baru.</p>
          </div>
        </Card>
      </div>

      <FormBar dirty={dirty} saving={saving} onCancel={() => { setV(initial); setErrors({}); setFormError(null) }} submitLabel="Simpan footer" />
      <UnsavedGuard when={dirty} leaving={leaving} />
    </form>
  )
}
