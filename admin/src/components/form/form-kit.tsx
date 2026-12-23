import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useBlocker } from 'react-router-dom'
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, Plus, SearchX, Trash2, X } from 'lucide-react'
import { newFeature, digits, groupDigits, type FeatureItem, type RecordLoad } from '../../lib/form'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { ConfirmDialog } from '../ui/dialog'
import { Field } from '../ui/field'
import { Alert, EmptyState, Skeleton, Spinner } from '../ui/feedback'
import { PriceView } from '../ui/price'

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-[13px] font-semibold text-primary"><ArrowLeft className="size-4" aria-hidden="true" />{children}</Link>
}

/** Loading / not found / error states for an edit page; renders children(record) when ready. */
export function RecordStates<T>({ load, retry, back, noun, children }: { load: RecordLoad<T>; retry: () => void; back: ReactNode; noun: string; children: (record?: T) => ReactNode }) {
  if (load.state === 'loading') return <>{back}<div aria-hidden="true" className="grid gap-4"><Skeleton className="h-8 w-56" /><Card className="grid gap-4 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10" />)}</Card></div><p role="status" className="sr-only">Memuat {noun}…</p></>
  if (load.state === 'missing') return <>{back}<h1 className="sr-only">{cap(noun)} tidak ditemukan</h1><Card><EmptyState icon={<SearchX />} title={`${cap(noun)} tidak ditemukan`}>Data ini mungkin sudah dihapus.</EmptyState></Card></>
  if (load.state === 'error') return (
    <>{back}<h1 className="mb-4 text-2xl font-extrabold tracking-[-.03em]">Edit {noun}</h1>
      <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={retry}>Coba lagi</Button></Alert>
    </>
  )
  return <>{children(load.record)}</>
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Blocks in-app navigation (dialog) and reload/close (browser prompt) while `when` is true. */
export function UnsavedGuard({ when, leaving }: { when: boolean; leaving: { current: boolean } }) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => when && !leaving.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!when) return
    const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault() }
    addEventListener('beforeunload', onUnload)
    return () => removeEventListener('beforeunload', onUnload)
  }, [when])
  return (
    <ConfirmDialog open={blocker.state === 'blocked'} onOpenChange={o => { if (!o) blocker.reset?.() }} title="Buang perubahan?" confirmLabel="Buang perubahan" cancelLabel="Tetap di sini" onConfirm={() => blocker.proceed?.()}>
      <p>Perubahan di form ini belum disimpan dan akan hilang.</p>
    </ConfirmDialog>
  )
}

/** Fixed bottom action bar of an edit form (aligned with the main column, right of the sidebar ≥1024px). */
export function FormBar({ dirty, saving, cancelTo, onCancel, submitLabel, onDelete, deleteLabel = '' }: { dirty: boolean; saving: boolean; cancelTo?: string; onCancel?: () => void; submitLabel: string; onDelete?: () => void; deleteLabel?: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur-md lg:left-[264px]">
      <div className="flex max-w-[1280px] items-center gap-2 px-4 py-3 lg:px-7">
        {onDelete && <Button type="button" variant="ghost" className="text-danger hover:bg-danger-soft hover:text-danger max-sm:size-10 max-sm:p-0" onClick={onDelete} aria-label={deleteLabel}><Trash2 aria-hidden="true" /><span className="max-sm:hidden">Hapus</span></Button>}
        <span className="ml-auto text-[12.5px] text-muted max-sm:hidden" aria-live="polite">{dirty ? 'Ada perubahan yang belum disimpan' : ''}</span>
        {cancelTo
          ? <Button asChild variant="outline" className="max-sm:ml-auto"><Link to={cancelTo}>Batal</Link></Button>
          : <Button type="button" variant="outline" className="max-sm:ml-auto" disabled={!dirty || saving} onClick={onCancel}>Batal</Button>}
        <Button type="submit" disabled={saving} aria-busy={saving}>{saving && <Spinner />}{saving ? 'Menyimpan…' : submitLabel}</Button>
      </div>
    </div>
  )
}

/** Radio cards (single choice with a hint per option). */
export function ChoiceCards<T extends string>({ legend, name, options, value, onChange, error, columns = 3 }: {
  legend: string; name: string; options: Array<{ value: T; label: string; hint: string }>; value: T | ''; onChange: (v: T) => void; error?: string; columns?: 2 | 3
}) {
  const errId = useId()
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-[13px] font-semibold text-foreground">{legend}</legend>
      <div className={cn('grid gap-2', columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
        {options.map((o, i) => (
          <label key={o.value} className={cn('flex min-h-11 cursor-pointer gap-2.5 rounded-xl border p-3 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary', error ? 'border-danger' : 'border-border hover:border-border-strong')}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="mt-0.5 size-[18px] shrink-0 accent-primary outline-none"
              aria-invalid={error && i === 0 ? true : undefined} aria-describedby={error ? errId : undefined} />
            <span className="min-w-0"><b className="block font-semibold text-foreground">{o.label}</b><span className="text-[12.5px] text-muted">{o.hint}</span></span>
          </label>
        ))}
      </div>
      {error && <p id={errId} className="flex items-center gap-1.5 text-[12.5px] text-danger"><AlertTriangle className="size-3.5" aria-hidden="true" />{error}</p>}
    </fieldset>
  )
}

export function SwitchRow({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5">
      <span><b className="block font-semibold text-foreground">{label}</b><span className="text-[12.5px] text-muted">{hint}</span></span>
      <input type="checkbox" role="switch" checked={checked} onChange={e => onChange(e.target.checked)}
        className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-border-strong transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform before:content-[''] checked:bg-primary checked:before:translate-x-5" />
    </label>
  )
}

/** Normal + optional discount price inputs with a live "as shown on the site" preview. Values are digit strings. */
export function PriceFields({ normal, discount, onNormal, onDiscount, errors }: { normal: string; discount: string; onNormal: (v: string) => void; onDiscount: (v: string) => void; errors: { normal?: string; discount?: string } }) {
  return (
    <>
      <Field label="Harga normal" prefix="Rp" inputMode="numeric" value={groupDigits(normal)} onChange={e => onNormal(digits(e.target.value))} error={errors.normal} required />
      <Field label="Harga diskon" optional prefix="Rp" inputMode="numeric" value={groupDigits(discount)} onChange={e => onDiscount(digits(e.target.value))} error={errors.discount} hint="Kosongkan bila tidak ada diskon." />
      <div className="rounded-xl bg-background p-3.5">
        <p className="mb-1 text-[12px] font-semibold text-muted">Tampil di situs</p>
        {Number(normal) > 0 ? <PriceView normal={Number(normal)} discount={discount ? Number(discount) : null} size="lg" /> : <p className="text-muted">Isi harga normal.</p>}
      </div>
    </>
  )
}

/** Editable, reorderable feature list. Enter adds a row below, Backspace on an empty row removes it. */
export function FeatureEditor({ features, onChange, suggestions, hint, placeholder, max = 20 }: {
  features: FeatureItem[]; onChange: (f: FeatureItem[]) => void; suggestions: string[]; hint: string; placeholder: string; max?: number
}) {
  const listRef = useRef<HTMLOListElement>(null)
  const focusAt = (i: number) => requestAnimationFrame(() => listRef.current?.querySelectorAll('input')[i]?.focus())
  const used = new Set(features.map(f => f.text.trim()))
  const open = suggestions.filter(s => !used.has(s))
  const full = features.length >= max

  const add = (text = '', at = features.length) => {
    if (full) return
    const next = [...features]
    next.splice(at, 0, newFeature(text))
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
      <legend className="mb-1.5 text-[13px] font-semibold text-foreground">Fitur <span className="font-normal text-muted">({hint})</span></legend>
      {features.length > 0 && (
        <ol ref={listRef} className="grid gap-2">
          {features.map((f, i) => (
            <li key={f.key} className="flex items-center gap-1.5">
              <span className="w-5 text-right text-[12.5px] text-muted tabular-nums" aria-hidden="true">{i + 1}.</span>
              <input value={f.text} aria-label={`Fitur ${i + 1}`} maxLength={80} placeholder={placeholder}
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
        {full && <span className="ml-2 text-[12.5px] text-muted">Maksimal {max} fitur.</span>}</div>
      {open.length > 0 && !full && (
        <div className="mt-1">
          <p className="mb-1.5 text-[12.5px] text-muted">Fitur yang sudah dipakai di situs:</p>
          <div className="flex flex-wrap gap-1.5">
            {open.map(s => (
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
