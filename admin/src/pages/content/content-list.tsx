import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ArrowDown, ArrowUp, Eye, EyeOff, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Alert, EmptyState, Skeleton } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type ContentKind, type ContentRecord } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { cap, cn } from '../../lib/utils'

const ITEM = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 outline-none data-[highlighted]:bg-background'
type Load<K extends ContentKind> = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; items: ContentRecord<K>[] }

/** Chips that split one list into independently ordered scopes (FAQ page context). Value lives in `?<param>=`. */
export type ListScope<K extends ContentKind> = { param: string; label: string; options: Array<{ value: string; label: string }>; of: (r: ContentRecord<K>) => string }

export type ListConfig<K extends ContentKind> = {
  kind: K
  title: string
  intro: ReactNode
  basePath: string
  /** "aktivitas" / "testimoni" … used in buttons, dialogs and toasts. */
  noun: string
  icon: ReactNode
  /** Short label of a record for links, aria-labels and toasts. */
  label: (r: ContentRecord<K>) => string
  /** Extra line(s) under the name; the right column (≥ @3xl) for compact facts. */
  meta?: (r: ContentRecord<K>) => ReactNode
  aside?: (r: ContentRecord<K>) => ReactNode
  /** Info alerts above the list (computed from the visible scope and all records). */
  notes?: (list: ContentRecord<K>[], all: ContentRecord<K>[], scope: string) => ReactNode[]
  emptyText: (scope: string) => ReactNode
  deleteText: ReactNode
  scope?: ListScope<K>
}

const hasActive = (r: object): r is { active: boolean } => 'active' in r

/** Ordered CMS list: up/down reorder (per scope), edit, optional active toggle, delete. */
export function ContentListPage<K extends ContentKind>(cfg: ListConfig<K>) {
  const { kind, scope } = cfg
  const { expire } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const scopeValue = scope ? (scope.options.find(o => o.value === params.get(scope.param)) ?? scope.options[0]).value : 'all'
  const [load, setLoad] = useState<Load<K>>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [announce, setAnnounce] = useState('')
  const [busy, setBusy] = useState(false)
  const [toDelete, setToDelete] = useState<ContentRecord<K> | null>(null)
  const [deleting, setDeleting] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let alive = true
    api.listContent(kind).then(items => { if (alive) setLoad({ state: 'ready', items }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : `Daftar ${cfg.noun} gagal dimuat.` })
    })
    return () => { alive = false }
  }, [kind, attempt, expire, cfg.noun])

  const all = load.state === 'ready' ? load.items : []
  const inScope = (r: ContentRecord<K>) => !scope || scope.of(r) === scopeValue
  const list = all.filter(inScope).sort((a, b) => a.order - b.order)
  const scopeLabel = scope?.options.find(o => o.value === scopeValue)?.label
  const fail = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
    toast(err instanceof ApiError ? err.message : fallback, 'danger')
  }

  async function move(r: ContentRecord<K>, dir: -1 | 1) {
    const i = list.findIndex(x => x.id === r.id)
    const j = i + dir
    if (j < 0 || j >= list.length || busy) return
    const prev = all
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]]
    const order = new Map(next.map((x, k) => [x.id, k + 1]))
    setLoad({ state: 'ready', items: all.map(x => order.has(x.id) ? { ...x, order: order.get(x.id)! } : x) })
    setBusy(true)
    requestAnimationFrame(() => {
      const btn = listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${r.id}:${dir}"]`)
      ;(btn && !btn.disabled ? btn : listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${r.id}:${-dir}"]`))?.focus()
    })
    try {
      await api.reorderContent(kind, next.map(x => x.id))
      setAnnounce(`${cfg.label(r)} dipindah ke urutan ${j + 1} dari ${list.length}.`)
    } catch (err) {
      setLoad({ state: 'ready', items: prev })
      fail(err, 'Urutan gagal disimpan.')
    } finally { setBusy(false) }
  }

  async function toggle(r: ContentRecord<K>) {
    if (!hasActive(r) || (kind !== 'activity' && kind !== 'testimonials')) return
    const active = !r.active
    try {
      await api.setContentActive(kind, r.id, active)
      setLoad(l => l.state === 'ready' ? { state: 'ready', items: l.items.map(x => x.id === r.id ? { ...x, active } : x) } : l)
      toast(`${cfg.label(r)} ${active ? 'diaktifkan' : 'dinonaktifkan'}.`)
    } catch (err) { fail(err, 'Status gagal diubah.') }
  }

  async function onDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api.deleteContent(kind, toDelete.id)
      const gone = toDelete
      toast(`${cap(cfg.noun)} ${cfg.label(gone)} dihapus.`)
      setLoad(l => l.state === 'ready' ? { state: 'ready', items: l.items.filter(x => x.id !== gone.id).map(x => inScope(x) && x.order > gone.order ? { ...x, order: x.order - 1 } : x) } : l)
      setToDelete(null)
      document.getElementById('content-title')?.focus()
    } catch (err) { fail(err, `${cap(cfg.noun)} gagal dihapus.`) } finally { setDeleting(false) }
  }

  const newPath = `${cfg.basePath}/new${scope && scopeValue !== scope.options[0].value ? `?${scope.param}=${scopeValue}` : ''}`
  const notes = load.state === 'ready' ? (cfg.notes?.(list, all, scopeValue) ?? []).filter(Boolean) : []

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="content-title" tabIndex={-1} className="text-2xl font-extrabold tracking-[-.03em] outline-none max-sm:text-[21px]">{cfg.title}</h1>
          <p className="mt-1 max-w-[66ch] text-muted">{cfg.intro}</p>
        </div>
        <Button asChild><Link to={newPath}><Plus aria-hidden="true" />Tambah {cfg.noun}</Link></Button>
      </div>

      {load.state === 'error' ? (
        <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
      ) : (
        <>
          {scope && (
            <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label={scope.label}>
              {scope.options.map((o, i) => {
                const active = scopeValue === o.value
                const count = all.filter(r => scope.of(r) === o.value).length
                return (
                  <button key={o.value} type="button" aria-pressed={active} onClick={() => setParams(i === 0 ? {} : { [scope.param]: o.value }, { replace: true })}
                    className={cn('inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                      active ? 'border-foreground bg-foreground text-white' : 'border-border bg-card text-body hover:border-border-strong')}>
                    {o.label}{load.state === 'ready' && <span className={cn('rounded-full px-1.5 text-[11.5px] tabular-nums', active ? 'bg-white/20' : 'bg-surface text-muted')}>{count}</span>}
                  </button>
                )
              })}
            </div>
          )}
          {notes.map((n, i) => <Alert key={i} tone="info" className="mb-4">{n}</Alert>)}

          <Card className="@container overflow-hidden">
            {load.state === 'loading' ? (
              <div className="grid gap-4 p-5" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : list.length === 0 ? (
              <EmptyState icon={cfg.icon} title={`Belum ada ${cfg.noun}${scopeLabel ? ` untuk ${scopeLabel}` : ''}`}>{cfg.emptyText(scopeValue)}</EmptyState>
            ) : (
              <ul ref={listRef} aria-label={`Daftar ${cfg.noun}${scopeLabel ? ` ${scopeLabel}` : ''}`}>
                {list.map(r => {
                  const name = cfg.label(r)
                  const inactive = hasActive(r) && !r.active
                  return (
                    <li key={r.id} className={cn('grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 @3xl:px-5', cfg.aside && '@3xl:grid-cols-[auto_minmax(0,1fr)_180px_auto]')}>
                      <div className="flex items-center gap-1">
                        <span className="w-6 text-center text-[13px] font-bold text-muted tabular-nums" aria-label={`Urutan ${r.order}`}>{r.order}</span>
                        <div className="grid">
                          <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${r.id}:-1`} disabled={r.order === 1} onClick={() => void move(r, -1)} aria-label={`Naikkan ${name}`}><ArrowUp aria-hidden="true" /></Button>
                          <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${r.id}:1`} disabled={r.order === list.length} onClick={() => void move(r, 1)} aria-label={`Turunkan ${name}`}><ArrowDown aria-hidden="true" /></Button>
                        </div>
                      </div>
                      <div className={cn('min-w-0', inactive && 'opacity-60')}>
                        <Link to={`${cfg.basePath}/${r.id}`} className="-my-[5px] inline-flex min-h-8 items-center font-semibold break-words text-foreground hover:text-primary">{name}</Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted">
                          {inactive && <Badge tone="neutral">Nonaktif</Badge>}
                          {cfg.meta?.(r)}
                        </div>
                        {cfg.aside && <div className="mt-1.5 @3xl:hidden">{cfg.aside(r)}</div>}
                      </div>
                      {cfg.aside && <div className={cn('hidden min-w-0 @3xl:block', inactive && 'opacity-60')}>{cfg.aside(r)}</div>}
                      <div className="flex items-center gap-1">
                        <Button asChild variant="outline" size="sm" className="min-h-10 max-sm:size-10 max-sm:p-0"><Link to={`${cfg.basePath}/${r.id}`} aria-label={`Edit ${name}`}><Pencil aria-hidden="true" /><span className="max-sm:hidden">Edit</span></Link></Button>
                        <Menu.Root modal={false}>
                          <Menu.Trigger asChild><Button variant="ghost" size="icon" aria-label={`Aksi lain untuk ${name}`}><MoreHorizontal aria-hidden="true" /></Button></Menu.Trigger>
                          <Menu.Portal>
                            <Menu.Content align="end" sideOffset={4} className="z-50 min-w-[180px] rounded-xl border border-border bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(17,19,24,.25)]">
                              {hasActive(r) && (
                                <Menu.Item onSelect={() => void toggle(r)} className={ITEM}>
                                  {r.active ? <><EyeOff className="size-4" aria-hidden="true" />Nonaktifkan</> : <><Eye className="size-4" aria-hidden="true" />Aktifkan</>}
                                </Menu.Item>
                              )}
                              <Menu.Item onSelect={() => setToDelete(r)} className={cn(ITEM, 'text-danger data-[highlighted]:bg-danger-soft')}><Trash2 className="size-4" aria-hidden="true" />Hapus</Menu.Item>
                            </Menu.Content>
                          </Menu.Portal>
                        </Menu.Root>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </>
      )}
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>

      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title={`Hapus ${cfg.noun} ini?`} confirmLabel={`Hapus ${cfg.noun}`} busy={deleting} onConfirm={() => void onDelete()}>
        <p><b className="text-foreground">{toDelete ? cfg.label(toDelete) : ''}</b> {cfg.deleteText}</p>
      </ConfirmDialog>
    </>
  )
}
