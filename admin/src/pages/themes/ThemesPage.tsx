import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ArrowDown, ArrowUp, ExternalLink, MoreHorizontal, Palette, Pencil, Plus, Search, SearchX, Star, Trash2, X } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Field } from '../../components/ui/field'
import { Alert, EmptyState, Skeleton } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type AdminTheme, type ThemeCategory } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { THEME_CATEGORIES } from '../../lib/labels'
import { cn } from '../../lib/utils'
import { PriceView } from '../../components/ui/price'
import { CategoryBadge, CoverThumb } from './theme-ui'

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; themes: AdminTheme[] }
/** Text link with a ≥32px hit area that does not change the row layout. */
const NAME_LINK = 'inline-flex min-h-8 -my-[5px] items-center font-semibold break-words text-foreground hover:text-primary'
const ITEM = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 outline-none data-[highlighted]:bg-background'

/** PRD §6.5 / Story 4: theme list in site display order (global across categories), reorder, edit, delete. */
export function ThemesPage() {
  const { expire } = useAuth()
  const toast = useToast()
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<ThemeCategory | null>(null)
  const [announce, setAnnounce] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<AdminTheme | null>(null)
  const [deleting, setDeleting] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let alive = true
    api.listThemes().then(themes => { if (alive) setLoad({ state: 'ready', themes }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Daftar tema gagal dimuat.' })
    })
    return () => { alive = false }
  }, [attempt, expire])

  const all = load.state === 'ready' ? load.themes : []
  const needle = q.trim().toLowerCase()
  const visible = all.filter(t => (!category || t.category === category) && (!needle || t.name.toLowerCase().includes(needle)))
  const filtered = !!(needle || category)

  async function move(theme: AdminTheme, dir: -1 | 1) {
    const i = all.findIndex(t => t.id === theme.id)
    const j = i + dir
    if (j < 0 || j >= all.length || saving) return
    const prev = all
    const next = [...all];
    [next[i], next[j]] = [next[j], next[i]]
    const renumbered = next.map((t, k) => ({ ...t, order: k + 1 }))
    setLoad({ state: 'ready', themes: renumbered })
    setSaving(true)
    // Keep keyboard focus on the same control after the row moves.
    requestAnimationFrame(() => {
      const btn = listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${theme.id}:${dir}"]`)
      ;(btn && !btn.disabled ? btn : listRef.current?.querySelector<HTMLButtonElement>(`[data-move="${theme.id}:${-dir}"]`))?.focus()
    })
    try {
      await api.reorderThemes(renumbered.map(t => t.id))
      setAnnounce(`${theme.name} dipindah ke urutan ${j + 1} dari ${all.length}.`)
    } catch (err) {
      setLoad({ state: 'ready', themes: prev })
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Urutan gagal disimpan.', 'danger')
    } finally { setSaving(false) }
  }

  async function onDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api.deleteTheme(toDelete.id)
      toast(`Tema ${toDelete.name} dihapus.`)
      setLoad(l => l.state === 'ready' ? { state: 'ready', themes: l.themes.filter(t => t.id !== toDelete.id).map((t, i) => ({ ...t, order: i + 1 })) } : l)
      setToDelete(null)
      document.getElementById('themes-title')?.focus()
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Tema gagal dihapus.', 'danger')
    } finally { setDeleting(false) }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="themes-title" tabIndex={-1} className="text-2xl font-extrabold tracking-[-.03em] outline-none max-sm:text-[21px]">Tema Undangan</h1>
          <p className="mt-1 text-muted">Urutan di sini sama dengan urutan katalog di situs.</p>
        </div>
        <Button asChild><Link to="/themes/new"><Plus aria-hidden="true" />Tambah tema</Link></Button>
      </div>

      {load.state === 'error' ? (
        <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
      ) : (
        <>
          <Card className="mb-4 grid gap-3 p-4 sm:p-5 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:items-end">
            <Field label="Cari tema" type="search" placeholder="Nama tema" icon={<Search aria-hidden="true" />} value={q} onChange={e => setQ(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori">
              {([null, ...THEME_CATEGORIES] as const).map(c => {
                const active = category === c
                const count = c ? all.filter(t => t.category === c).length : all.length
                return (
                  <button key={c ?? 'semua'} type="button" aria-pressed={active} onClick={() => setCategory(c)}
                    className={cn('inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                      active ? 'border-foreground bg-foreground text-white' : 'border-border bg-card text-body hover:border-border-strong')}>
                    {c ?? 'Semua'}{load.state === 'ready' && <span className={cn('rounded-full px-1.5 text-[11.5px] tabular-nums', active ? 'bg-white/20' : 'bg-surface text-muted')}>{count}</span>}
                  </button>
                )
              })}
              {filtered && <Button variant="ghost" size="sm" className="min-h-10" onClick={() => { setQ(''); setCategory(null) }}><X aria-hidden="true" />Hapus filter</Button>}
            </div>
          </Card>

          <Card className="@container overflow-hidden">
            {load.state === 'loading' ? (
              <div className="grid gap-4 p-5" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <div key={i} className="flex items-center gap-3"><Skeleton className="aspect-[10/13] w-12" /><Skeleton className="h-5 flex-1" /></div>)}</div>
            ) : all.length === 0 ? (
              <EmptyState icon={<Palette />} title="Belum ada tema">Tambahkan tema pertama agar katalog di situs terisi.</EmptyState>
            ) : visible.length === 0 ? (
              <EmptyState icon={<SearchX />} title="Tidak ada tema yang cocok">Ubah kata kunci atau kategori.</EmptyState>
            ) : (
              <>
                {filtered && <p className="border-b border-border bg-background px-5 py-2.5 text-[12.5px] text-muted max-sm:px-4">Hapus filter untuk mengubah urutan.</p>}
                <ul ref={listRef} aria-label="Daftar tema">
                  {visible.map(t => (
                    <li key={t.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 @3xl:grid-cols-[auto_auto_minmax(0,1fr)_200px_auto] @3xl:px-5">
                      <div className="flex items-center gap-1">
                        <span className="w-6 text-center text-[13px] font-bold text-muted tabular-nums" aria-label={`Urutan ${t.order}`}>{t.order}</span>
                        <div className="grid">
                          <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${t.id}:-1`} disabled={filtered || t.order === 1} onClick={() => void move(t, -1)} aria-label={`Naikkan ${t.name}`}><ArrowUp aria-hidden="true" /></Button>
                          <Button variant="ghost" size="icon" className="size-8 rounded-md [&_svg]:size-4" data-move={`${t.id}:1`} disabled={filtered || t.order === all.length} onClick={() => void move(t, 1)} aria-label={`Turunkan ${t.name}`}><ArrowDown aria-hidden="true" /></Button>
                        </div>
                      </div>
                      <CoverThumb url={t.coverUrl} name={t.name} category={t.category} />
                      <div className="min-w-0">
                        <Link to={`/themes/${t.id}`} className={NAME_LINK}>{t.name}</Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <CategoryBadge category={t.category} />
                          {t.bestSeller && <Badge tone="warning" className="before:hidden"><Star className="size-3 fill-current" aria-hidden="true" />Best Seller</Badge>}
                          {!t.demoUrl && <Badge>Tanpa demo</Badge>}
                        </div>
                        <div className="mt-1.5 @3xl:hidden"><PriceView normal={t.normalPrice} discount={t.discountPrice} /></div>
                      </div>
                      <div className="hidden @3xl:block"><PriceView normal={t.normalPrice} discount={t.discountPrice} /></div>
                      <div className="flex items-center gap-1">
                        <Button asChild variant="outline" size="sm" className="min-h-10 max-sm:size-10 max-sm:p-0"><Link to={`/themes/${t.id}`} aria-label={`Edit ${t.name}`}><Pencil aria-hidden="true" /><span className="max-sm:hidden">Edit</span></Link></Button>
                        <Menu.Root modal={false}>
                          <Menu.Trigger asChild><Button variant="ghost" size="icon" aria-label={`Aksi lain untuk ${t.name}`}><MoreHorizontal aria-hidden="true" /></Button></Menu.Trigger>
                          <Menu.Portal>
                            <Menu.Content align="end" sideOffset={4} className="z-50 min-w-[200px] rounded-xl border border-border bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(17,19,24,.25)]">
                              {t.demoUrl && <Menu.Item asChild><a href={t.demoUrl} target="_blank" rel="noopener noreferrer" className={ITEM}><ExternalLink className="size-4" aria-hidden="true" />Buka demo</a></Menu.Item>}
                              <Menu.Item asChild><a href={t.checkoutUrl} target="_blank" rel="noopener noreferrer" className={ITEM}><ExternalLink className="size-4" aria-hidden="true" />Buka checkout</a></Menu.Item>
                              <Menu.Separator className="my-1 h-px bg-border" />
                              <Menu.Item onSelect={() => setToDelete(t)} className={cn(ITEM, 'text-danger data-[highlighted]:bg-danger-soft')}><Trash2 className="size-4" aria-hidden="true" />Hapus</Menu.Item>
                            </Menu.Content>
                          </Menu.Portal>
                        </Menu.Root>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {load.state === 'ready' && all.length > 0 && <p className="border-t border-border px-5 py-3 text-[13px] text-muted max-sm:px-4">{filtered ? `${visible.length} dari ${all.length} tema` : `${all.length} tema`}</p>}
          </Card>
        </>
      )}
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>

      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title="Hapus tema ini?" confirmLabel="Hapus tema" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Tema <b className="text-foreground">{toDelete?.name}</b> hilang dari katalog situs dan tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </>
  )
}
