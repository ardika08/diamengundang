import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarClock, CheckCircle2, Download, Inbox, Megaphone, Plus, QrCode, RefreshCw } from 'lucide-react'
import { Badge, LeadStatusBadge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardHeader, CardTitle } from '../components/ui/card'
import { Alert, EmptyState, Skeleton } from '../components/ui/feedback'
import { useToast } from '../components/ui/toast'
import { useBadges } from '../components/layout/badges'
import { API_MODE, ApiError, api, type DashboardData, type FailedLead } from '../lib/api'
import { useAuth } from '../lib/auth'
import { CHANNEL_LABEL, LEAD_SOURCE_LABEL } from '../lib/labels'
import { cn, formatDateTimeWib, formatLongDate, formatMonth, formatRelative, formatShortDate, greeting } from '../lib/utils'

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: DashboardData }

function Stat({ label, icon, value, meta, alert, to, children }: { label: string; icon: ReactNode; value: ReactNode; meta: string; alert?: boolean; to?: string; children?: ReactNode }) {
  return (
    <Card className={cn('relative grid content-start gap-1 px-5 py-[18px] max-sm:px-4 max-sm:py-3.5', alert && 'border-[#FCA5A5] bg-[linear-gradient(180deg,#FFF5F5,#fff_60%)]', to && 'transition-colors has-[a:hover]:border-border-strong')}>
      <span className="flex items-center gap-2 text-[13px] font-semibold text-muted [&_svg]:size-4">{icon}{label}</span>
      <span className={cn('text-[30px] leading-[1.15] font-extrabold tracking-[-.03em] text-foreground tabular-nums max-sm:text-[26px]', alert && 'text-danger')}>{value}</span>
      <span className="text-[12.5px] text-muted">{meta}</span>
      {children}
      {to && <Link to={to} className="absolute inset-0 rounded-2xl"><span className="sr-only">{label}: buka</span></Link>}
    </Card>
  )
}

function FailedRow({ lead, onResent }: { lead: FailedLead; onResent: (id: string) => void }) {
  const toast = useToast()
  const { expire } = useAuth()
  const [busy, setBusy] = useState(false)
  async function resend() {
    setBusy(true)
    try {
      await api.resendLead(lead.id)
      toast(`Pesan untuk ${lead.name} terkirim ulang. Status lead kembali "Baru".`)
      onResent(lead.id)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      toast(err instanceof ApiError ? err.message : 'Kirim ulang gagal. Coba lagi.', 'danger')
      setBusy(false)
    }
  }
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border px-5 py-3.5 first:border-t-0 max-sm:px-4">
      <span className="grid size-9 place-items-center rounded-[10px] bg-danger-soft text-danger" aria-hidden="true"><AlertTriangle className="size-[18px]" /></span>
      <span className="min-w-0">
        <Link to={`/leads/${lead.id}`} className="-my-[5px] flex min-h-8 w-fit max-w-full items-center font-semibold text-foreground hover:text-primary">{lead.name}</Link>
        <span className="block truncate text-[12.5px] text-muted">{CHANNEL_LABEL[lead.channel]} gagal · {lead.reason} · {formatRelative(lead.failedAt)}</span>
      </span>
      <Button variant="outline" size="sm" disabled={busy} onClick={() => void resend()} aria-label={`Kirim ulang pesan untuk ${lead.name}`}>
        <RefreshCw className={cn(busy && 'animate-spin')} aria-hidden="true" />{busy ? 'Mengirim…' : 'Kirim ulang'}
      </Button>
    </li>
  )
}

function LoadingView() {
  return (
    <div aria-hidden="true">
      <div className="mb-6 grid gap-2"><Skeleton className="h-7 w-48" /><Skeleton className="h-3.5 w-64" /></div>
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Card key={i} className="grid gap-2.5 p-5"><Skeleton className="h-3.5 w-3/5" /><Skeleton className="h-7 w-2/5" /><Skeleton className="h-3 w-3/4" /></Card>)}</div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card className="grid gap-3.5 p-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-5" />)}</Card>
        <Card className="grid gap-3.5 p-5">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-5" />)}</Card>
      </div>
    </div>
  )
}

const SHORTCUTS = [
  { icon: Plus, label: 'Tambah tema', to: '/themes/new' },
  { icon: QrCode, label: 'Atur paket Bukutamu', to: '/guestbook-packages' },
  { icon: CalendarClock, label: 'Atur kuota booking', to: '/promotions/popup' },
  { icon: Download, label: 'Export lead (Excel)', to: '/leads' },
]

export function DashboardPage() {
  const { user, expire } = useAuth()
  const { setFailedLeads } = useBadges()
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [now] = useState(() => new Date())

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    api.dashboard().then(data => {
      if (!alive) return
      setLoad({ state: 'ready', data })
      setFailedLeads(data.stats.failedLeads)
    }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Data dashboard gagal dimuat.' })
    })
    return () => { alive = false }
  }, [attempt, expire, setFailedLeads])
  const retry = () => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }

  const onResent = (id: string) => {
    if (load.state !== 'ready') return
    const { data } = load
    const failedLeads = data.failedLeads.filter(f => f.id !== id)
    setFailedLeads(failedLeads.length)
    setLoad({ state: 'ready', data: { ...data, failedLeads, stats: { ...data.stats, failedLeads: failedLeads.length },
      recentLeads: data.recentLeads.map(r => r.id === id ? { ...r, status: 'baru' } : r) } })
  }

  const head = (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-[-.03em] max-sm:text-[21px]">{greeting(now)}, {user?.name ?? 'Admin'}</h1>
        <p className="mt-1 text-muted">{formatLongDate(now)} · Ringkasan situs dan lead.{API_MODE === 'mock' && <Badge tone="warning" className="ml-2 before:hidden">Data tiruan (dev)</Badge>}</p>
      </div>
      <Button asChild><Link to="/leads"><Inbox aria-hidden="true" />Buka semua lead</Link></Button>
    </div>
  )

  if (load.state === 'loading') return <><LoadingView /><p role="status" className="sr-only">Memuat dashboard…</p></>
  if (load.state === 'error') return (
    <>{head}
      <Alert tone="danger" className="items-center">
        <span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span>
        <Button variant="outline" size="sm" className="ml-2" onClick={retry}>Coba lagi</Button>
      </Alert>
    </>
  )

  const { stats, failedLeads, recentLeads, promos } = load.data
  const quota = stats.quota
  return (
    <>
      {head}
      <section aria-label="Ringkasan" className="mb-5 grid grid-cols-2 gap-4 max-sm:gap-3 xl:grid-cols-4 max-[380px]:grid-cols-1">
        <Stat label="Lead baru" icon={<Inbox aria-hidden="true" />} value={stats.newLeads7d} to="/leads"
          meta={stats.newLeads7d ? `7 hari terakhir · ${stats.newLeadsToday} hari ini` : 'Belum ada lead masuk'} />
        <Stat label="Gagal kirim WhatsApp" icon={<AlertTriangle aria-hidden="true" />} value={stats.failedLeads} alert={stats.failedLeads > 0} to="/leads?status=gagal_kirim"
          meta={stats.failedLeads ? 'Perlu dikirim ulang' : 'Semua pesan terkirim'} />
        <Stat label={`Kuota booking ${quota ? formatMonth(quota.month).split(' ')[0] : 'bulan ini'}`} icon={<CalendarClock aria-hidden="true" />}
          value={quota ? <>{quota.filled}<small className="text-base font-semibold text-muted"> / {quota.quota}</small></> : '–'}
          meta={quota ? (quota.filled >= quota.quota ? 'Kuota bulan ini penuh' : `${quota.quota - quota.filled} slot tersisa`) : 'Kuota bulan ini belum diatur'}>
          {quota && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface" role="meter" aria-label="Kuota terisi" aria-valuemin={0} aria-valuemax={quota.quota} aria-valuenow={quota.filled}><i className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (quota.filled / quota.quota) * 100)}%` }} /></div>}
        </Stat>
        <Stat label="Promo aktif" icon={<Megaphone aria-hidden="true" />} value={stats.activePromos}
          meta={stats.activePromos ? [promos.announcement?.live && 'Announcement bar', promos.popup?.live && 'popup booking'].filter(Boolean).join(' + ') : 'Tidak ada promo yang tayang'} />
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Perlu tindakan</CardTitle>{failedLeads.length > 0 && <Badge tone="danger">{failedLeads.length} gagal kirim</Badge>}</CardHeader>
            {failedLeads.length
              ? <ul>{failedLeads.map(f => <FailedRow key={f.id} lead={f} onResent={onResent} />)}</ul>
              : <EmptyState icon={<CheckCircle2 />} title="Tidak ada yang perlu ditindaklanjuti">Lead gagal kirim akan muncul di sini.</EmptyState>}
          </Card>

          <Card>
            <CardHeader><CardTitle>Lead terbaru</CardTitle><Link to="/leads" className="inline-flex min-h-8 items-center text-[13px] font-semibold text-primary">Lihat semua</Link></CardHeader>
            {recentLeads.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse max-sm:block">
                  <thead className="max-sm:hidden"><tr className="bg-background text-left text-xs font-semibold text-muted">
                    <th scope="col" className="border-b border-border px-5 py-2.5">Nama</th><th scope="col" className="border-b border-border px-5 py-2.5">Tanggal acara</th>
                    <th scope="col" className="border-b border-border px-5 py-2.5">Sumber</th><th scope="col" className="border-b border-border px-5 py-2.5">Status</th>
                  </tr></thead>
                  <tbody className="max-sm:block">
                    {recentLeads.map(l => (
                      <tr key={l.id} className="border-b border-border last:border-b-0 hover:bg-[#FBFCFE] max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-4 max-sm:py-3">
                        <td className="px-5 py-3 max-sm:p-0"><Link to={`/leads/${l.id}`} className="-my-[5px] flex min-h-8 w-fit max-w-full items-center font-semibold text-foreground hover:text-primary">{l.name}</Link><span className="text-[12.5px] text-muted">{l.city} · {formatRelative(l.createdAt)}</span></td>
                        <td className="px-5 py-3 whitespace-nowrap tabular-nums max-sm:p-0 max-sm:text-right max-sm:text-[12.5px] max-sm:text-muted"><span className="sm:hidden">Acara </span>{formatShortDate(l.eventDate)}</td>
                        <td className="px-5 py-3 whitespace-nowrap max-sm:p-0 max-sm:text-[12.5px] max-sm:text-muted">{l.source === 'lainnya' && l.sourceOther ? l.sourceOther : LEAD_SOURCE_LABEL[l.source]}</td>
                        <td className="px-5 py-3 max-sm:justify-self-end max-sm:p-0"><LeadStatusBadge status={l.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState icon={<Inbox />} title="Belum ada lead">Lead dari form di situs akan tampil di sini.</EmptyState>}
          </Card>
        </div>

        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Promo &amp; popup</CardTitle><Link to="/promotions/announcement" className="inline-flex min-h-8 items-center text-[13px] font-semibold text-primary">Kelola</Link></CardHeader>
            {promos.announcement || promos.popup ? (
              <ul>
                {promos.announcement && <PromoRow title="Announcement bar" live={promos.announcement.live} detail={`"${promos.announcement.text}"${promos.announcement.endsAt ? ` · sampai ${formatDateTimeWib(promos.announcement.endsAt)}` : ''}`} />}
                {promos.popup && <PromoRow title="Popup booking slot" live={promos.popup.live} detail={`Hanya di beranda${promos.popup.endsAt ? ` · sampai ${formatDateTimeWib(promos.popup.endsAt)}` : ''}`} />}
                {!promos.nextMonthQuotaSet && <PromoRow title={`Kuota ${formatMonth(promos.nextMonth)}`} pending detail="Isi kuota bulan depan agar popup bisa menampilkan sisa slot saat bulan ini penuh." />}
              </ul>
            ) : <EmptyState icon={<Megaphone />} title="Tidak ada promo aktif">Atur announcement bar atau popup booking.</EmptyState>}
          </Card>
          <Card>
            <CardHeader><CardTitle>Pintasan</CardTitle></CardHeader>
            <div className="grid grid-cols-2 gap-2.5 p-4 max-sm:grid-cols-1">
              {SHORTCUTS.map(({ icon: Icon, label, to }) => (
                <Link key={label} to={to} className="flex min-h-[52px] items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft">
                  <Icon className="size-[18px] shrink-0 text-primary" aria-hidden="true" />{label}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}

function PromoRow({ title, live, pending, detail }: { title: string; live?: boolean; pending?: boolean; detail: string }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-t border-border px-5 py-3.5 first:border-t-0 max-sm:px-4">
      <b className="font-semibold text-foreground">{title}</b>
      {pending ? <Badge>Belum diatur</Badge> : live ? <Badge tone="success">Tayang</Badge> : <Badge>Tidak tayang</Badge>}
      <small className="col-span-2 text-[12.5px] text-muted">{detail}</small>
    </li>
  )
}
