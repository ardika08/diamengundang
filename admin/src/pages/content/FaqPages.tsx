import { HelpCircle } from 'lucide-react'
import { ChoiceCards } from '../../components/form/form-kit'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { TextareaField } from '../../components/ui/field'
import type { ContentRecord, FaqContext } from '../../lib/api'
import { FAQ_CONTEXT_LABEL, FAQ_CONTEXTS } from '../../lib/labels'
import { ContentFormPage, type FormConfig, type FormErrors } from './content-form'
import { ContentListPage, type ListConfig } from './content-list'

const BASE = '/content/faq'
const Q_MAX = 150
const A_MAX = 600
const isContext = (s: string | null): s is FaqContext => s === 'landing' || s === 'tema' || s === 'bukutamu'
const listPath = (c?: string) => (c && c !== 'landing' ? `${BASE}?context=${c}` : BASE)
const label = (r: ContentRecord<'faq'>) => r.question.length > 70 ? `${r.question.slice(0, 68).trimEnd()}…` : r.question
/** Where each context's questions actually show today. */
const NOT_SHOWN: Partial<Record<FaqContext, string>> = {
  tema: 'Halaman /tema tidak punya bagian FAQ (keputusan pemilik), jadi pertanyaan di sini belum tampil di situs.',
  bukutamu: 'Bagian FAQ di /bukutamu belum dibangun, jadi pertanyaan di sini belum tampil di situs.',
}

const list: ListConfig<'faq'> = {
  kind: 'faq', title: 'FAQ', basePath: BASE, noun: 'pertanyaan', icon: <HelpCircle />,
  intro: 'Pertanyaan per halaman, tampil sesuai urutan. FAQ beranda juga dipakai untuk data terstruktur FAQPage di Google.',
  label,
  meta: r => <span className="line-clamp-1">{r.answer}</span>,
  scope: { param: 'context', label: 'Halaman', options: FAQ_CONTEXTS.map(c => ({ value: c.value, label: c.label })), of: r => r.context },
  notes: (_l, _all, scope) => [NOT_SHOWN[scope as FaqContext] ?? null],
  emptyText: s => s === 'landing' ? 'Bagian FAQ di beranda tidak tampil tanpa pertanyaan.' : 'Tambahkan pertanyaan untuk halaman ini.',
  deleteText: 'hilang dari FAQ dan tidak bisa dikembalikan.',
}

type V = { question: string; answer: string; context: FaqContext }

const form: FormConfig<'faq', V> = {
  kind: 'faq', noun: 'pertanyaan', listPath, label, scopeOf: v => v.context,
  deleteText: 'hilang dari FAQ dan tidak bisa dikembalikan.',
  toValues: (r, params) => {
    const c = params.get('context')
    return { question: r?.question ?? '', answer: r?.answer ?? '', context: r?.context ?? (isContext(c) ? c : 'landing') }
  },
  validate: v => {
    const e: FormErrors = {}
    if (!v.question.trim()) e.question = 'Pertanyaan wajib diisi.'
    if (!v.answer.trim()) e.answer = 'Jawaban wajib diisi.'
    return e
  },
  toInput: v => ({ question: v.question.trim(), answer: v.answer.trim(), context: v.context }),
  render: ({ v, set, errors, record }) => (
    <Card className="max-w-[760px]">
      <CardHeader><CardTitle>Isi pertanyaan</CardTitle></CardHeader>
      <div className="grid gap-5 p-5 max-sm:p-4">
        <div className="grid gap-2">
          <ChoiceCards legend="Halaman" name="context" value={v.context} onChange={c => set('context', c)} options={FAQ_CONTEXTS} />
          {record && v.context !== record.context && <p className="text-[12.5px] text-warning">Pertanyaan akan dipindah ke urutan terakhir di {FAQ_CONTEXT_LABEL[v.context]}.</p>}
        </div>
        <TextareaField label="Pertanyaan" rows={2} maxLength={Q_MAX} value={v.question} onChange={e => set('question', e.target.value)} error={errors.question} required />
        <TextareaField label="Jawaban" rows={5} maxLength={A_MAX} value={v.answer} onChange={e => set('answer', e.target.value)} error={errors.answer} hint="Pakai sapaan &quot;kamu&quot;. Tulis hanya hal yang sudah pasti." required />
      </div>
    </Card>
  ),
}

export function FaqListPage() { return <ContentListPage {...list} /> }
export function FaqFormPage() { return <ContentFormPage {...form} /> }
