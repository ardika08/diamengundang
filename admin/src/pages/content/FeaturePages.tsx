import { BookHeart, CalendarClock, CircleDot, Gift, Heart, Images, MapPin, Music, QrCode, Send, Shirt, Sparkles, type LucideIcon } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field, SelectField, TextareaField } from '../../components/ui/field'
import { Alert } from '../../components/ui/feedback'
import type { MiniUiKey } from '../../lib/api'
import { MINI_UI_LABEL } from '../../lib/labels'
import { cn } from '../../lib/utils'
import { ContentFormPage, type FormConfig, type FormErrors } from './content-form'
import { ContentListPage, type ListConfig } from './content-list'

/** Mirrors the site's whitelist in web/src/components/feature-icons.ts (unknown names fall back to a dot). */
const ICONS: Array<{ name: string; label: string; Icon: LucideIcon }> = [
  { name: 'heart', label: 'Hati', Icon: Heart }, { name: 'calendar', label: 'Kalender', Icon: CalendarClock }, { name: 'qr', label: 'QR', Icon: QrCode },
  { name: 'pin', label: 'Lokasi', Icon: MapPin }, { name: 'music', label: 'Musik', Icon: Music }, { name: 'images', label: 'Galeri', Icon: Images },
  { name: 'book', label: 'Buku', Icon: BookHeart }, { name: 'gift', label: 'Hadiah', Icon: Gift }, { name: 'shirt', label: 'Busana', Icon: Shirt },
  { name: 'send', label: 'Kirim', Icon: Send },
]
const iconOf = (name: string) => ICONS.find(i => i.name === name)?.Icon ?? CircleDot
const BASE = '/content/features'
const TITLE_MAX = 40
const DESC_MAX = 140
/** Gallery copy rule (AGENTS.md / PRD §6.5): the 25-photo gallery is never "tanpa batas". */
const UNLIMITED = /tanpa batas|unlimited/i

const list: ListConfig<'features'> = {
  kind: 'features', title: 'Fitur', basePath: BASE, noun: 'fitur', icon: <Sparkles />,
  intro: 'Daftar di bagian "Fitur Undangan Website" beranda. Judul dan pengantar bagian itu tetap di kode situs.',
  label: r => r.title,
  meta: r => {
    const Icon = iconOf(r.icon)
    return <><Icon className="size-3.5" aria-hidden="true" />{r.featureKey ? <span className="font-semibold text-primary">Tile besar · mini-UI {MINI_UI_LABEL[r.featureKey]}</span> : <span>Tile ikon</span>}</>
  },
  aside: r => <p className="line-clamp-2 text-[12.5px] text-muted">{r.description}</p>,
  emptyText: () => 'Bagian Fitur di beranda kosong sampai kamu menambah fitur.',
  deleteText: 'hilang dari bagian Fitur di beranda dan tidak bisa dikembalikan.',
}

type V = { title: string; description: string; icon: string; featureKey: MiniUiKey | '' }

const form: FormConfig<'features', V> = {
  kind: 'features', noun: 'fitur', listPath: () => BASE, label: r => r.title,
  deleteText: 'hilang dari bagian Fitur di beranda dan tidak bisa dikembalikan.',
  toValues: r => ({ title: r?.title ?? '', description: r?.description ?? '', icon: r?.icon ?? '', featureKey: r?.featureKey ?? '' }),
  validate: v => {
    const e: FormErrors = {}
    if (!v.title.trim()) e.title = 'Judul wajib diisi.'
    else if (v.title.trim().length > TITLE_MAX) e.title = `Maksimal ${TITLE_MAX} karakter.`
    if (!v.description.trim()) e.description = 'Deskripsi wajib diisi.'
    if (!v.icon) e.icon = 'Pilih ikon.'
    return e
  },
  toInput: v => ({ title: v.title.trim(), description: v.description.trim(), icon: v.icon, featureKey: v.featureKey || null }),
  render: ({ v, set, errors }) => (
    <Card className="max-w-[760px]">
      <CardHeader><CardTitle>Isi fitur</CardTitle></CardHeader>
      <div className="grid gap-5 p-5 max-sm:p-4">
        <Field label="Judul" placeholder="Mis. RSVP & Ucapan" value={v.title} maxLength={TITLE_MAX + 10} onChange={e => set('title', e.target.value)} error={errors.title} required />
        <TextareaField label="Deskripsi" rows={3} maxLength={DESC_MAX} value={v.description} onChange={e => set('description', e.target.value)} error={errors.description} hint="Satu atau dua kalimat. Sebut hanya fitur yang benar-benar ada." required />
        {UNLIMITED.test(v.description) && <Alert tone="danger" role="status">Jangan tulis &ldquo;tanpa batas&rdquo;. Galeri dibatasi 25 foto dan hanya untuk kategori Platinum dan Exclusive.</Alert>}
        <fieldset className="grid gap-2">
          <legend className="mb-1.5 text-[13px] font-semibold text-foreground">Ikon</legend>
          <div className="grid grid-cols-5 gap-2 max-sm:grid-cols-4">
            {ICONS.map(({ name, label, Icon }, i) => (
              <label key={name} className={cn('grid min-h-16 cursor-pointer justify-items-center gap-1 rounded-xl border p-2 text-[11.5px] font-medium text-body transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary',
                errors.icon ? 'border-danger' : 'border-border hover:border-border-strong')}>
                <input type="radio" name="icon" value={name} checked={v.icon === name} onChange={() => set('icon', name)} className="sr-only" aria-invalid={errors.icon && i === 0 ? true : undefined} />
                <Icon className="size-5" aria-hidden="true" />{label}
              </label>
            ))}
          </div>
          {errors.icon && <p className="text-[12.5px] text-danger">{errors.icon}</p>}
        </fieldset>
        <SelectField label="Mini-UI" optional value={v.featureKey} onChange={e => set('featureKey', e.target.value as MiniUiKey | '')} error={errors.featureKey}
          hint="Fitur dengan mini-UI tampil sebagai tile besar beranimasi. Tiap mini-UI hanya untuk satu fitur.">
          <option value="">Tanpa mini-UI (tile ikon)</option>
          {(Object.keys(MINI_UI_LABEL) as MiniUiKey[]).map(k => <option key={k} value={k}>{MINI_UI_LABEL[k]}</option>)}
        </SelectField>
      </div>
    </Card>
  ),
}

export function FeatureListPage() { return <ContentListPage {...list} /> }
export function FeatureFormPage() { return <ContentFormPage {...form} /> }
