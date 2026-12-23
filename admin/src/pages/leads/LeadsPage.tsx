import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ChevronLeft, ChevronRight, Download, Inbox, MessageCircle, MoreHorizontal, Search, SearchX, Trash2, X } from 'lucide-react'
import { LeadStatusBadge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Field } from '../../components/ui/field'
import { Alert, EmptyState, Skeleton, Spinner } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type LeadFilter, type LeadPage, type LeadStatus, type LeadSummary, type ManualLeadStatus } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { LEAD_STATUS_LABEL, MANUAL_STATUSES, sourceText } from '../../lib/labels'
import { cn, downloadBlob, formatPhone, formatRelative, formatShortDate, todayWib, waLink } from '../../lib/utils'

const STATUSES: LeadStatus[] = ['baru', 'dihubungi', 'selesai', 'gagal_kirim']
const isStatus = (v: string | null): v is LeadStatus => !!v && (STATUSES as string[]).includes(v)
const isDate = (v: string | null) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v)

type Result = { key: string; page: LeadPage } | { key: string; error: string }

/** PRD §6.4: search (name/WhatsApp), filter (status + received date range), status change, delete, Excel export. Filters live in the URL. */
export function LeadsPage() {
  const [params, setParams] = useSearchParams()
  const { expire } = useAuth()
  const toast = useToast()
  const listRef = useRef<HTMLDivElement>(null)

  const status = isStatus(params.get('status')) ? params.get('status') as LeadStatus : undefined
  const from = isDate(params.get('from')) ? params.get('from')! : ''
  const to = isDate(params.get('to')) ? params.get('to')! : ''
  const rangeError = from && to && from > to ? 'Tanggal akhir tidak boleh sebelum tanggal awal.' : undefined
  const qParam = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filter: LeadFilter = useMemo(() => ({ q: qParam || undefined, status, from: from || undefined, to: rangeError ? undefined : to || undefined, page }), [qParam, status, from, to, rangeError, page])

  const [reload, setReload] = useState(0)
  const key = JSON.stringify(filter) + reload
  const [result, setResult] = useState<Result | null>(null)
  const [q, setQ] = useState(qParam)
  const [exporting, setExporting] = useState(false)
  const [toDelete, setToDelete] = useState<LeadSummary | null>(null)
  const [deleting, setDeleting] = useState(false)

  function update(next: Record<string, string | undefined>, { replace = false, keepPage = false } = {}) {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) { if (v) p.set(k, v); else p.delete(k) }
    if (!keepPage) p.delete('page')
    setParams(p, { replace })
  }

  // Debounced search → URL (replace, so typing does not flood the history).
  useEffect(() => {
    if (q.trim() === qParam) return
    const t = setTimeout(() => update({ q: q.trim() || undefined }, { replace: true }), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  useEffect(() => {
    let alive = true
    api.listLeads(filter).then(p => { if (alive) setResult({ key, page: p }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setResult({ key, error: err instanceof ApiError ? err.message : 'Daftar lead gagal dimuat.' })
    })
    return () => { alive = false }
  }, [key, filter, expire])

  const loading = result?.key !== key
  const data = result && 'page' in result ? result.page : null
  const error = result && 'error' in result && !loading ? result.error : null
  const filtered = !!(qParam || status || from || to)

  async function onExport() {
    setExporting(true)
    try {
      const blob = await api.exportLeads(filter)
      downloadBlob(blob, `leads-diamengundang-${todayWib()}.xlsx`)
      toast(`File Excel berisi ${data?.total ?? 0} lead diunduh.`)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Export gagal. Coba lagi.', 'danger')
    } finally { setExporting(false) }
  }

  async function onStatus(lead: LeadSummary, next: ManualLeadStatus) {
    try {
      await api.updateLeadStatus(lead.id, next)
      toast(`${lead.name} ditandai "${LEAD_STATUS_LABEL[next]}".`)
      setReload(r => r + 1)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Status gagal diubah.', 'danger')
    }
  }

  async function onDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api.deleteLead(toDelete.id)
      toast(`Lead ${toDelete.name} dihapus.`)
      setToDelete(null)
      setReload(r => r + 1)
      listRef.current?.focus()
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Lead gagal dihapus.', 'danger')
    } finally { setDeleting(false) }
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1
  const goPage = (n: number) => { update({ page: n > 1 ? String(n) : undefined }, { keepPage: true }); listRef.current?.focus({ preventScroll: true }); listRef.current?.scrollIntoView({ block: 'start' }) }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">Leads</h1>
          <p className="mt-1 text-muted">Lead dari form di situs. Data tersimpan sampai kamu menghapusnya.</p>
        </div>
        <Button variant="outline" onClick={() => void onExport()} disabled={exporting || !data?.total}>
          {exporting ? <Spinner className="border-border border-t-primary" /> : <Download aria-hidden="true" />}{exporting ? 'Menyiapkan…' : 'Export Excel'}
        </Button>
      </div>

      <Card className="mb-4 grid gap-4 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_170px_170px]">
          <Field label="Cari" type="search" placeholder="Nama atau nomor WhatsApp" icon={<Search aria-hidden="true" />} value={q} onChange={e => setQ(e.target.value)} />
          <Field label="Masuk dari" type="date" value={from} max={to || undefined} onChange={e => update({ from: e.target.value || undefined })} />
          <Field label="Sampai" type="date" value={to} min={from || undefined} onChange={e => update({ to: e.target.value || undefined })} error={rangeError} />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status">
          {([undefined, ...STATUSES] as const).map(s => {
            const active = status === s
            const count = data?.counts[s ?? 'semua']
            return (
              <button key={s ?? 'semua'} type="button" aria-pressed={active} onClick={() => update({ status: s })}
                className={cn('inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                  active ? 'border-foreground bg-foreground text-white' : 'border-border bg-card text-body hover:border-border-strong')}>
                {s ? LEAD_STATUS_LABEL[s] : 'Semua'}
                {count !== undefined && <span className={cn('rounded-full px-1.5 text-[11.5px] tabular-nums', active ? 'bg-white/20' : s === 'gagal_kirim' && count ? 'bg-danger-soft text-danger' : 'bg-surface text-muted')}>{count}</span>}
              </button>
            )
          })}
          {filtered && <Button variant="ghost" size="sm" className="min-h-10" onClick={() => { setQ(''); setParams(new URLSearchParams()) }}><X aria-hidden="true" />Hapus filter</Button>}
        </div>
      </Card>

      <Card className="@container overflow-hidden">
        <div ref={listRef} tabIndex={-1} aria-busy={loading} aria-label="Daftar lead" className="scroll-mt-24 outline-none">
          {error ? (
            <div className="p-5"><Alert tone="danger" className="items-center"><span><b>{error}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => setReload(r => r + 1)}>Coba lagi</Button></Alert></div>
          ) : !data ? (
            <div className="grid gap-4 p-5" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-6" />)}</div>
          ) : data.total === 0 ? (
            filtered
              ? <EmptyState icon={<SearchX />} title="Tidak ada lead yang cocok">Ubah kata kunci atau filter.</EmptyState>
              : <EmptyState icon={<Inbox />} title="Belum ada lead">Lead dari form di situs akan tampil di sini.</EmptyState>
          ) : (
            <div className={cn('transition-opacity', loading && 'opacity-55')}>
              <LeadTable rows={data.items} onStatus={onStatus} onDelete={setToDelete} />
              <LeadCards rows={data.items} onStatus={onStatus} onDelete={setToDelete} />
            </div>
          )}
        </div>
        {data && data.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-[13px] text-muted max-sm:px-4">
            <span role="status">Menampilkan {(data.page - 1) * data.perPage + 1}–{Math.min(data.page * data.perPage, data.total)} dari {data.total} lead</span>
            {pages > 1 && (
              <nav aria-label="Halaman daftar lead" className="flex items-center gap-2">
                <Button variant="outline" size="icon" disabled={data.page <= 1 || loading} onClick={() => goPage(data.page - 1)} aria-label="Halaman sebelumnya"><ChevronLeft aria-hidden="true" /></Button>
                <span className="tabular-nums">Hal. {data.page} / {pages}</span>
                <Button variant="outline" size="icon" disabled={data.page >= pages || loading} onClick={() => goPage(data.page + 1)} aria-label="Halaman berikutnya"><ChevronRight aria-hidden="true" /></Button>
              </nav>
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog open={!!toDelete} onOpenChange={o => { if (!o) setToDelete(null) }} title="Hapus lead ini?" confirmLabel="Hapus lead" busy={deleting} onConfirm={() => void onDelete()}>
        <p>Data <b className="text-foreground">{toDelete?.name}</b> dan riwayat WhatsApp-nya dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      </ConfirmDialog>
    </>
  )
}

type RowProps = { rows: LeadSummary[]; onStatus: (l: LeadSummary, s: ManualLeadStatus) => void; onDelete: (l: LeadSummary) => void }

function RowMenu({ lead, onStatus, onDelete }: { lead: LeadSummary } & Omit<RowProps, 'rows'>) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild><Button variant="ghost" size="icon" aria-label={`Aksi untuk ${lead.name}`}><MoreHorizontal aria-hidden="true" /></Button></Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={4} className="z-50 min-w-[210px] rounded-xl border border-border bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(17,19,24,.25)]">
          <Menu.Item asChild><Link to={`/leads/${lead.id}`} className={ITEM}>Buka detail</Link></Menu.Item>
          <Menu.Item asChild><a href={waLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer" className={ITEM}><MessageCircle className="size-4" aria-hidden="true" />Chat WhatsApp</a></Menu.Item>
          <Menu.Separator className="my-1 h-px bg-border" />
          <Menu.Label className="px-2.5 py-1 text-[11.5px] font-bold tracking-[.04em] text-subtle uppercase">Ubah status</Menu.Label>
          {MANUAL_STATUSES.filter(s => s !== lead.status).map(s => (
            <Menu.Item key={s} onSelect={() => onStatus(lead, s)} className={ITEM}>Tandai {LEAD_STATUS_LABEL[s]}</Menu.Item>
          ))}
          <Menu.Separator className="my-1 h-px bg-border" />
          <Menu.Item onSelect={() => onDelete(lead)} className={cn(ITEM, 'text-danger data-[highlighted]:bg-danger-soft')}><Trash2 className="size-4" aria-hidden="true" />Hapus</Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
const ITEM = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 outline-none data-[highlighted]:bg-background'

const TH = 'border-b border-border px-4 py-2.5 first:pl-5 last:pr-5'
function LeadTable({ rows, onStatus, onDelete }: RowProps) {
  return (
    <table className="hidden w-full border-collapse @3xl:table" data-view="table">
      <thead><tr className="bg-background text-left text-xs font-semibold text-muted">
        <th scope="col" className={TH}>Nama</th><th scope="col" className={TH}>WhatsApp</th><th scope="col" className={TH}>Tanggal acara</th>
        <th scope="col" className={TH}>Sumber</th><th scope="col" className={TH}>Masuk</th><th scope="col" className={TH}>Status</th><th scope="col" className={TH}><span className="sr-only">Aksi</span></th>
      </tr></thead>
      <tbody>
        {rows.map(l => (
          <tr key={l.id} className="border-b border-border last:border-b-0 hover:bg-[#FBFCFE]">
            <td className="py-2.5 pr-4 pl-5"><Link to={`/leads/${l.id}`} className="-my-[5px] flex min-h-8 w-fit items-center font-semibold text-foreground hover:text-primary">{l.name}</Link><span className="text-[12.5px] text-muted">{l.city ?? 'Booking slot'}</span></td>
            <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{formatPhone(l.whatsapp)}</td>
            <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{formatShortDate(l.eventDate)}</td>
            <td className="px-4 py-2.5">{sourceText(l)}</td>
            <td className="px-4 py-2.5 whitespace-nowrap text-muted">{formatRelative(l.createdAt)}</td>
            <td className="px-4 py-2.5"><LeadStatusBadge status={l.status} /></td>
            <td className="py-2.5 pr-5 pl-2 text-right"><RowMenu lead={l} onStatus={onStatus} onDelete={onDelete} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function LeadCards({ rows, onStatus, onDelete }: RowProps) {
  return (
    <ul className="@3xl:hidden" data-view="cards">
      {rows.map(l => (
        <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 border-b border-border px-4 py-3 last:border-b-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link to={`/leads/${l.id}`} className="-my-[5px] inline-flex min-h-8 items-center font-semibold text-foreground hover:text-primary">{l.name}</Link>
              <LeadStatusBadge status={l.status} />
            </div>
            <p className="mt-0.5 text-[12.5px] text-muted">Acara {formatShortDate(l.eventDate)} · {l.city ?? 'Booking slot'}</p>
            <p className="text-[12.5px] text-muted">{sourceText(l)} · {formatRelative(l.createdAt)}</p>
          </div>
          <div className="self-center"><RowMenu lead={l} onStatus={onStatus} onDelete={onDelete} /></div>
        </li>
      ))}
    </ul>
  )
}

