import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BackLink, FormBar, RecordStates, UnsavedGuard } from '../../components/form/form-kit'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Alert } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type ContentInput, type ContentKind, type ContentRecord } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useRecord } from '../../lib/form'
import { cap, focusFirstInvalid } from '../../lib/utils'

export type FormErrors = Record<string, string | undefined>
export type FormCtx<K extends ContentKind, V> = {
  v: V
  set: <F extends keyof V>(k: F, val: V[F]) => void
  errors: FormErrors
  setErrors: (fn: (e: FormErrors) => FormErrors) => void
  record?: ContentRecord<K>
}

export type FormConfig<K extends ContentKind, V> = {
  kind: K
  noun: string
  /** List URL to return to (keeps the FAQ context chip). */
  listPath: (scope?: string) => string
  /** Scope of a record/values (FAQ context); omitted for single-scope lists. */
  scopeOf?: (v: V) => string
  toValues: (r: ContentRecord<K> | undefined, params: URLSearchParams) => V
  snapshot?: (v: V) => string
  validate: (v: V) => FormErrors
  toInput: (v: V) => ContentInput<K>
  label: (r: ContentRecord<K>) => string
  deleteText: ReactNode
  render: (ctx: FormCtx<K, V>) => ReactNode
}

/** Create (`<base>/new`) and edit (`<base>/:id`) page for one content record. Config objects must be module-level (stable). */
export function ContentFormPage<K extends ContentKind, V>(cfg: FormConfig<K, V>) {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { load, retry } = useRecord(id, rid => api.getContent(cfg.kind, rid), `${cap(cfg.noun)} gagal dimuat.`)
  const scope = load.state === 'ready' && load.record && cfg.scopeOf ? cfg.scopeOf(cfg.toValues(load.record, params)) : params.get('context') ?? undefined
  const back = <BackLink to={cfg.listPath(scope)}>Semua {cfg.noun}</BackLink>
  return <RecordStates load={load} retry={retry} back={back} noun={cfg.noun}>{r => <ContentForm key={r?.id ?? 'new'} cfg={cfg} record={r} params={params} back={back} />}</RecordStates>
}

function ContentForm<K extends ContentKind, V>({ cfg, record, params, back }: { cfg: FormConfig<K, V>; record?: ContentRecord<K>; params: URLSearchParams; back: ReactNode }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { expire } = useAuth()
  const formRef = useRef<HTMLFormElement>(null)
  const snap = cfg.snapshot ?? ((v: V) => JSON.stringify(v))
  const [initial] = useState(() => cfg.toValues(record, params))
  const [v, setV] = useState<V>(initial)
  const [errors, setErrorsState] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const leaving = useRef(false)
  const dirty = snap(v) !== snap(initial)
  const scopeNow = cfg.scopeOf?.(v)

  const set = <F extends keyof V>(k: F, val: V[F]) => {
    setV(s => ({ ...s, [k]: val }))
    if (errors[k as string]) setErrorsState(e => ({ ...e, [k]: undefined }))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = cfg.validate(v)
    setErrorsState(errs)
    setFormError(null)
    if (Object.values(errs).some(Boolean)) {
      setFormError('Periksa isian yang ditandai.')
      return focusFirstInvalid(formRef.current)
    }
    setSaving(true)
    try {
      const input = cfg.toInput(v)
      const saved = record ? await api.updateContent(cfg.kind, record.id, input) : await api.createContent(cfg.kind, input)
      leaving.current = true
      toast(record ? `Perubahan ${cfg.noun} ${cfg.label(saved)} disimpan.` : `${cap(cfg.noun)} ${cfg.label(saved)} ditambahkan di urutan terakhir.`)
      navigate(cfg.listPath(cfg.scopeOf?.(cfg.toValues(saved, params))))
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'validation' && Object.keys(err.fields).length) {
        setErrorsState(err.fields)
        setFormError(err.message)
        focusFirstInvalid(formRef.current)
      } else setFormError(err instanceof ApiError ? err.message : `${cap(cfg.noun)} gagal disimpan. Coba lagi.`)
    } finally { setSaving(false) }
  }

  async function onDelete() {
    if (!record) return
    setDeleting(true)
    try {
      await api.deleteContent(cfg.kind, record.id)
      leaving.current = true
      toast(`${cap(cfg.noun)} ${cfg.label(record)} dihapus.`)
      navigate(cfg.listPath(cfg.scopeOf?.(initial)), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : `${cap(cfg.noun)} gagal dihapus.`, 'danger')
      setDeleting(false)
    }
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="pb-24">
      {back}
      <h1 className="mb-5 text-2xl font-extrabold tracking-[-.03em] break-words max-sm:text-[21px]">{record ? `Edit ${cfg.noun}` : `Tambah ${cfg.noun}`}</h1>
      {formError && <Alert tone="danger" className="mb-5">{formError}</Alert>}
      {cfg.render({ v, set, errors, setErrors: fn => setErrorsState(fn), record })}
      <FormBar dirty={dirty} saving={saving} cancelTo={cfg.listPath(record && cfg.scopeOf ? cfg.scopeOf(initial) : scopeNow)} submitLabel={record ? 'Simpan perubahan' : `Simpan ${cfg.noun}`}
        onDelete={record ? () => setConfirmDelete(true) : undefined} deleteLabel={`Hapus ${cfg.noun}`} />
      <UnsavedGuard when={dirty} leaving={leaving} />
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title={`Hapus ${cfg.noun} ini?`} confirmLabel={`Hapus ${cfg.noun}`} busy={deleting} onConfirm={() => void onDelete()}>
        <p><b className="text-foreground">{record ? cfg.label(record) : ''}</b> {cfg.deleteText}</p>
      </ConfirmDialog>
    </form>
  )
}
