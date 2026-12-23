import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ArrowDown, ArrowUp, MoreHorizontal, Pencil, Plus, QrCode, Star, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Alert, EmptyState, Skeleton } from '../../components/ui/feedback'
import { PriceView } from '../../components/ui/price'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type AdminPackage, type UsherMode } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { USHER_LABEL, USHER_MODES } from '../../lib/labels'
import { cn } from '../../lib/utils'

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; packages: AdminPackage[] }
const ITEM = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 outline-none data-[highlighted]:bg-background'
/** The /bukutamu desktop "fan" layout needs exactly this many cards per mode (web/src/components/ui/pricing.tsx). */
const FAN_COUNT = 3

/** PRD §6.6: Bukutamu packages per usher mode (owner decision 22 Dec 2026), order within the mode, edit, delete. */
export function PackagesPage() {
  const { expire } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const mode: UsherMode = params.get('mode') === 'pakai' ? 'pakai' : 'tanpa'
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [announce, setAnnounce] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<AdminPackage | null>(null)
  const [deleting, setDeleting] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let alive = true
    api.listPackages().then(packages => { if (alive) setLoad({ state: 'ready', packages }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Daftar paket gagal dimuat.' })
    })
    return () => { alive = false }
  }, [attempt, expire])

  const all = load.state === 'ready' ? load.packages : []
  const list = all.filter(p => p.usherMode === mode).sort((a, b) => a.order - b.order)
  const popular = list.filter(p => p.popular).length

  async function move(pkg: AdminPackage, dir: -1 | 1) {
    const i = list.findIndex(p => p.id === pkg.id)
    const j = i + dir
    if (j < 0 || j >= list.length || saving) return
    const prev = all
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]]
    const order = new Map(next.map((p, k) => [p.id, k + 1]))
    setLoad({ state: 'ready', packages: all.map(p => order.has(p.id) ? { ...p, order: order.get(p.id)! } : p) })
    setSaving(true)
    requestAnimationFrame(() => {
      const btn = listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${pkg.id}:${dir}"]`)
      ;(btn && !btn.disabled ? btn : listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${pkg.id}:${-dir}"]`))?.focus()
    })
    try {
      await api.reorderPackages(mode, next.map(p => p.id))
      setAnnounce(`${pkg.name} dipindah ke urutan ${j + 1} dari ${list.length}.`)
    } catch (err) {
      setLoad({ state: 'ready', packages: prev })
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Urutan gagal disimpan.', 'danger')
    } finally { setSaving(false) }
  }

  async function onDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api.deletePackage(toDelete.id)
      toast(`Paket ${toDelete.name} dihapus.`)
      const gone = toDelete
      setLoad(l => l.state === 'ready' ? { state: 'ready', packages: l.packages.filter(p => p.id !== gone.id).map(p => p.usherMode === gone.usherMode && p.order > gone.order ? { ...p, order: p.order - 1 } : p) } : l)
      setToDelete(null)
      document.getElementById('packages-title')?.focus()
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Paket gagal dihapus.', 'danger')
    } finally { setDeleting(false) }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="packages-title" tabIndex={-1} className="text-2xl font-extrabold tracking-[-.03em] outline-none max-sm:text-[21px]">Paket Bukutamu</h1>
          <p className="mt-1 max-w-[62ch] text-muted">Kartu harga di halaman /bukutamu. Tombol tiap paket membuka WhatsApp admin dengan nama paket dan mode usher.</p>
        </div>
        <Button asChild><Link to={`/guestbook-packages/new?mode=${mode}`}><Plus aria-hidden="true" />Tambah paket</Link></Button>
      </div>

      {load.state === 'error' ? (
        <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Mode usher">
            {USHER_MODES.map(m => {
              const active = mode === m.value
              const count = all.filter(p => p.usherMode === m.value).length
              return (
                <button key={m.value} type="button" aria-pressed={active} onClick={() => setParams(m.value === 'tanpa' ? {} : { mode: m.value }, { replace: true })}
                  className={cn('inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                    active ? 'border-foreground bg-foreground text-white' : 'border-border bg-card text-body hover:border-border-strong')}>
                  {m.label}{load.state === 'ready' && <span className={cn('rounded-full px-1.5 text-[11.5px] tabular-nums', active ? 'bg-white/20' : 'bg-surface text-muted')}>{count}</span>}
                </button>
              )
            })}
          </div>

          {load.state === 'ready' && list.length > 0 && list.length !== FAN_COUNT && (
            <Alert tone="info" className="mb-4">Mode {USHER_LABEL[mode]} berisi {list.length} paket. Tata letak kipas di desktop hanya dipakai bila tepat {FAN_COUNT} paket; selain itu kartu tampil berjajar biasa.</Alert>
          )}
          {load.state === 'ready' && popular > 1 && (
            <Alert tone="info" className="mb-4">{popular} paket di mode ini ditandai Terlaris. Biasanya cukup satu agar pengunjung tahu mana yang disarankan.</Alert>
          )}

          <Card className="@container overflow-hidden">
            {load.state === 'loading' ? (
              <div className="grid gap-4 p-5" aria-hidden="true">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : list.length === 0 ? (
              <EmptyState icon={<QrCode />} title={`Belum ada paket ${USHER_LABEL[mode]}`}>Tab ini akan kosong di situs sampai kamu menambah paket.</EmptyState>
            ) : (
              <ul ref={listRef} aria-label={`Paket ${USHER_LABEL[mode]}`}>
                {list.map(p => (
                  <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 @3xl:grid-cols-[auto_minmax(0,1fr)_200px_auto] @3xl:px-5">
                    <div className="flex items-center gap-1">
                      <span className="w-6 text-center text-[13px] font-bold text-muted tabular-nums" aria-label={`Urutan ${p.order}`}>{p.order}</span>
                      <div className="grid">
                        <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${p.id}:-1`} disabled={p.order === 1} onClick={() => void move(p, -1)} aria-label={`Naikkan ${p.name}`}><ArrowUp aria-hidden="true" /></Button>
                        <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${p.id}:1`} disabled={p.order === list.length} onClick={() => void move(p, 1)} aria-label={`Turunkan ${p.name}`}><ArrowDown aria-hidden="true" /></Button>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <Link to={`/guestbook-packages/${p.id}`} className="-my-[5px] inline-flex min-h-8 items-center font-semibold break-words text-foreground hover:text-primary">{p.name}</Link>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {p.popular && <Badge tone="warning" className="before:hidden"><Star className="size-3 fill-current" aria-hidden="true" />Terlaris</Badge>}
                        <span className="text-[12.5px] text-muted">{p.features.length} fitur</span>
                      </div>
                      {p.description && <p className="mt-1 line-clamp-1 text-[12.5px] text-muted">{p.description}</p>}
                      <div className="mt-1.5 @3xl:hidden"><PriceView normal={p.normalPrice} discount={p.discountPrice} /></div>
                    </div>
                    <div className="hidden @3xl:block"><PriceView normal={p.normalPrice} discount={p.discountPrice} /></div>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="outline" size="sm" className="min-h-10 max-sm:size-10 max-sm:p-0"><Link to={`/guestbook-packages/${p.id}`} aria-label={`Edit ${p.name}`}><Pencil aria-hidden="true" /><span className="max-sm:hidden">Edit</span></Link></Button>
                      <Menu.Root modal={false}>
                        <Menu.Trigger asChild><Button variant="ghost" size="icon" aria-label={`Aksi lain untuk ${p.name}`}><MoreHorizontal aria-hidden="true" /></Button></Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Content align="end" sideOffset={4} className="z-50 min-w-[180px] rounded-xl border border-border bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(17,19,24,.25)]">
                            <Menu.Item onSelect={() => setToDelete(p)} className={cn(ITEM, 'text-danger data-[highlighted]:bg-danger-soft')}><Trash2 className="size-4" aria-hidden="true" />Hapus</Menu.Item>
                          </Menu.Content>
                        </Menu.Portal>
                      </Menu.Root>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>

      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title="Hapus paket ini?" confirmLabel="Hapus paket" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Paket <b className="text-foreground">{toDelete?.name}</b> ({toDelete ? USHER_LABEL[toDelete.usherMode] : ''}) hilang dari halaman /bukutamu dan tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </>
  )
}
