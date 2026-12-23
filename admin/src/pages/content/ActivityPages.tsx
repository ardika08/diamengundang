import { Activity } from 'lucide-react'
import { SwitchRow } from '../../components/form/form-kit'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { Field, SelectField } from '../../components/ui/field'
import type { ThemeCategory } from '../../lib/api'
import { THEME_CATEGORIES } from '../../lib/labels'
import { CategoryBadge } from '../themes/theme-ui'
import { ContentFormPage, type FormConfig, type FormErrors } from './content-form'
import { ContentListPage, type ListConfig } from './content-list'

/** The strip on the landing page renders only with at least this many active entries (web/src/data/recent-activity.ts). */
const MIN_ACTIVE = 3
const BASE = '/content/activity'
const MAX = 40

const list: ListConfig<'activity'> = {
  kind: 'activity', title: 'Aktivitas Terkini', basePath: BASE, noun: 'aktivitas', icon: <Activity />,
  intro: 'Strip berjalan "Aktivitas terkini" di beranda: nama mempelai dan tema yang dibeli, sesuai urutan di sini.',
  label: r => r.couple,
  meta: r => <><span className="break-words">{r.theme}</span>{r.category && <CategoryBadge category={r.category} />}</>,
  notes: (_l, all) => {
    const active = all.filter(r => r.active).length
    return [
      active < MIN_ACTIVE && all.length > 0 ? `Strip hanya tampil bila minimal ${MIN_ACTIVE} entri aktif. Sekarang ${active} aktif, jadi strip tidak tampil di beranda.` : null,
      'Tampilkan nama asli pelanggan hanya bila mereka sudah setuju.',
    ]
  },
  emptyText: () => `Strip tidak tampil di beranda sampai ada minimal ${MIN_ACTIVE} entri aktif.`,
  deleteText: 'hilang dari strip Aktivitas terkini dan tidak bisa dikembalikan.',
}

type V = { couple: string; theme: string; category: ThemeCategory | ''; active: boolean }

const form: FormConfig<'activity', V> = {
  kind: 'activity', noun: 'aktivitas', listPath: () => BASE, label: r => r.couple,
  deleteText: 'hilang dari strip Aktivitas terkini dan tidak bisa dikembalikan.',
  toValues: r => ({ couple: r?.couple ?? '', theme: r?.theme ?? '', category: r?.category ?? '', active: r?.active ?? true }),
  validate: v => {
    const e: FormErrors = {}
    if (!v.couple.trim()) e.couple = 'Nama mempelai wajib diisi.'
    else if (v.couple.trim().length > MAX) e.couple = `Maksimal ${MAX} karakter.`
    if (!v.theme.trim()) e.theme = 'Nama tema wajib diisi.'
    else if (v.theme.trim().length > MAX) e.theme = `Maksimal ${MAX} karakter.`
    return e
  },
  toInput: v => ({ couple: v.couple.trim(), theme: v.theme.trim(), category: v.category || null, active: v.active }),
  render: ({ v, set, errors }) => (
    <Card className="max-w-[720px]">
      <CardHeader><CardTitle>Isi aktivitas</CardTitle></CardHeader>
      <div className="grid gap-5 p-5 max-sm:p-4">
        <Field label="Nama mempelai" placeholder="Mis. Raka & Nadia" value={v.couple} maxLength={MAX + 10} onChange={e => set('couple', e.target.value)} error={errors.couple} hint="Tulis seperti yang ingin ditampilkan." required />
        <Field label="Nama tema" placeholder="Mis. Tema Garden 001" value={v.theme} maxLength={MAX + 10} onChange={e => set('theme', e.target.value)} error={errors.theme} required />
        <SelectField label="Kategori tema" optional value={v.category} onChange={e => set('category', e.target.value as ThemeCategory | '')} hint="Tampil sebagai label kecil di samping nama tema.">
          <option value="">Tanpa kategori</option>
          {THEME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </SelectField>
        <SwitchRow label="Aktif" hint="Hanya entri aktif yang tampil di strip." checked={v.active} onChange={x => set('active', x)} />
      </div>
    </Card>
  ),
}

export function ActivityListPage() { return <ContentListPage {...list} /> }
export function ActivityFormPage() { return <ContentFormPage {...form} /> }
