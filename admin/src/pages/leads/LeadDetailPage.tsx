import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, MessageCircle, RefreshCw, SearchX, Trash2, XCircle } from 'lucide-react'
import { LeadStatusBadge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardHeader, CardTitle } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/dialog'
import { Alert, EmptyState, Skeleton } from '../../components/ui/feedback'
import { useToast } from '../../components/ui/toast'
import { ApiError, api, type LeadDetail, type ManualLeadStatus, type MessageLog } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { CHANNEL_LABEL, LEAD_STATUS_LABEL, MANUAL_STATUSES, sourceText } from '../../lib/labels'
import { cn, formatDateTimeWib, formatPhone, formatShortDate, waLink } from '../../lib/utils'

type Load = { state: 'loading' } | { state: 'missing' } | { state: 'error'; message: string } | { state: 'ready'; lead: LeadDetail }

/** Latest attempt per channel, when it failed. */
function failures(messages: MessageLog[]) {
  return (['pelanggan', 'admin'] as const).flatMap(ch => {
    const last = messages.filter(m => m.channel === ch).sort((a, b) => b.attempt - a.attempt)[0]
    return last?.status === 'gagal' ? [last] : []
  })
}

/** PRD §6.2–6.4: lead data, manual status, WhatsApp history, resend failed messages, delete. */
export function LeadDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { expire } = useAuth()
  const toast = useToast()
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState<null | 'status' | 'resend' | 'delete'>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    let alive = true
    api.getLead(id).then(lead => { if (alive) setLoad({ state: 'ready', lead }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'not_found') return setLoad({ state: 'missing' })
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : 'Lead gagal dimuat.' })
    })
    return () => { alive = false }
  }, [id, attempt, expire])

  function handle(err: unknown, fallback: string) {
    if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
    toast(err instanceof ApiError ? err.message : fallback, 'danger')
  }

  async function setStatus(s: ManualLeadStatus) {
    setBusy('status')
    try { const lead = await api.updateLeadStatus(id, s); setLoad({ state: 'ready', lead }); toast(`Status diubah ke "${LEAD_STATUS_LABEL[s]}".`) }
    catch (err) { handle(err, 'Status gagal diubah.') }
    finally { setBusy(null) }
  }

  async function resend() {
    setBusy('resend')
    try { const lead = await api.resendLead(id); setLoad({ state: 'ready', lead }); toast('Pesan terkirim ulang. Status lead kembali "Baru".') }
    catch (err) {
      handle(err, 'Kirim ulang gagal. Coba lagi.')
      // The failed attempt is logged server-side; refresh the history.
      if (!(err instanceof ApiError && err.kind === 'unauthorized')) setAttempt(a => a + 1)
    }
    finally { setBusy(null) }
  }

  async function remove() {
    setBusy('delete')
    try {
      await api.deleteLead(id)
      toast(`Lead ${load.state === 'ready' ? load.lead.name : ''} dihapus.`)
      navigate('/leads', { replace: true })
    } catch (err) { handle(err, 'Lead gagal dihapus.'); setBusy(null) }
  }

  const back = <Link to="/leads" className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-[13px] font-semibold text-primary"><ArrowLeft className="size-4" aria-hidden="true" />Semua lead</Link>

  if (load.state === 'loading') return (
    <>{back}<div aria-hidden="true" className="grid gap-4"><Skeleton className="h-8 w-64" /><div className="grid gap-5 xl:grid-cols-2"><Card className="grid gap-3 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-5" />)}</Card><Card className="grid gap-3 p-5">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-5" />)}</Card></div></div><p role="status" className="sr-only">Memuat lead…</p></>
  )
  if (load.state === 'missing') return (
    <>{back}<Card><EmptyState icon={<SearchX />} title="Lead tidak ditemukan">Lead ini mungkin sudah dihapus.</EmptyState></Card><h1 className="sr-only">Lead tidak ditemukan</h1></>
  )
  if (load.state === 'error') return (
    <>{back}<h1 className="mb-4 text-2xl font-extrabold tracking-[-.03em]">Detail lead</h1>
      <Alert tone="danger" className="items-center"><span><b>{load.message}</b> Periksa koneksi lalu coba lagi.</span><Button variant="outline" size="sm" className="ml-2" onClick={() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }}>Coba lagi</Button></Alert>
    </>
  )

  const { lead } = load
  const failed = failures(lead.messages)
  const rows: Array<[string, ReactNode]> = [
    ['Nama', lead.name],
    ['WhatsApp', <a key="wa" href={waLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer" className="-my-[5px] inline-flex min-h-8 items-center font-semibold text-primary tabular-nums hover:underline">{formatPhone(lead.whatsapp)}<span className="sr-only"> (buka WhatsApp, tab baru)</span></a>],
    ['Tanggal acara', formatShortDate(lead.eventDate)],
    ['Kota asal', lead.city ?? '—'],
    lead.origin === 'booking' ? ['Dari', 'Form /booking'] : ['Tahu dari', sourceText(lead)],
    ...(lead.origin === 'booking' ? [['Tema pilihan', lead.theme || '—'] as [string, ReactNode]] : []),
    ['Masuk', formatDateTimeWib(lead.createdAt)],
  ]

  return (
    <>
      {back}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-[-.03em] break-words max-sm:text-[21px]">{lead.name}</h1>
            <LeadStatusBadge status={lead.status} />
          </div>
          <p className="mt-1 text-muted">Masuk {formatDateTimeWib(lead.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href={waLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />Chat WhatsApp<span className="sr-only"> (tab baru)</span></a></Button>
          <Button variant="outline" className="text-danger hover:border-[#FCA5A5] hover:bg-danger-soft" onClick={() => setConfirmDelete(true)}><Trash2 aria-hidden="true" />Hapus</Button>
        </div>
      </div>

      {failed.length > 0 && (
        <Alert tone="danger" className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <b className="block">Pesan WhatsApp gagal terkirim</b>
              <ul className="mt-1 grid gap-0.5">{failed.map(f => <li key={f.id}>{CHANNEL_LABEL[f.channel]}: {f.detail ?? 'tidak ada keterangan'}</li>)}</ul>
            </div>
            <Button variant="danger" size="sm" disabled={busy === 'resend'} onClick={() => void resend()}>
              <RefreshCw className={cn(busy === 'resend' && 'animate-spin')} aria-hidden="true" />{busy === 'resend' ? 'Mengirim…' : 'Kirim ulang'}
            </Button>
          </div>
        </Alert>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="grid min-w-0 gap-5">
          <Card>
            <CardHeader><CardTitle>Data lead</CardTitle></CardHeader>
            <dl className="grid">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 border-t border-border px-5 py-3 first:border-t-0 max-sm:grid-cols-1 max-sm:gap-0.5 max-sm:px-4">
                  <dt className="text-[13px] text-muted">{k}</dt><dd className="font-medium break-words text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <CardHeader><CardTitle id="status-title">Status follow-up</CardTitle></CardHeader>
            <div className="grid gap-3 p-5 max-sm:p-4">
              <div role="group" aria-labelledby="status-title" className="grid grid-cols-3 gap-2">
                {MANUAL_STATUSES.map(s => (
                  <button key={s} type="button" aria-pressed={lead.status === s} disabled={busy === 'status'} onClick={() => lead.status !== s && void setStatus(s)}
                    className={cn('min-h-11 rounded-[10px] border px-2 text-[13.5px] font-semibold transition-colors disabled:opacity-60',
                      lead.status === s ? 'border-primary bg-primary-soft text-primary' : 'border-border text-body hover:border-border-strong')}>
                    {LEAD_STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
              <p className="text-[12.5px] text-muted">{lead.status === 'gagal_kirim' ? 'Status "Gagal kirim" diatur sistem. Kirim ulang pesan untuk mengembalikannya ke "Baru", atau pilih status lain bila sudah kamu tindak lanjuti manual.' : 'Ubah status setelah kamu menghubungi calon pelanggan.'}</p>
            </div>
          </Card>
        </div>

        <Card className="min-w-0">
          <CardHeader><CardTitle>Riwayat WhatsApp</CardTitle><span className="text-[12.5px] text-muted">via StarSender</span></CardHeader>
          {lead.messages.length ? (
            <ol className="grid">
              {lead.messages.map(m => (
                <li key={m.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-t border-border px-5 py-3.5 first:border-t-0 max-sm:px-4">
                  {m.status === 'terkirim'
                    ? <CheckCircle2 className="mt-0.5 size-[18px] text-success" aria-hidden="true" />
                    : <XCircle className="mt-0.5 size-[18px] text-danger" aria-hidden="true" />}
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{CHANNEL_LABEL[m.channel]} <span className={m.status === 'terkirim' ? 'text-success' : 'text-danger'}>{m.status === 'terkirim' ? 'terkirim' : 'gagal'}</span></p>
                    <p className="text-[12.5px] text-muted">{m.attempt === 1 ? 'Kirim otomatis' : `Kirim ulang ke-${m.attempt - 1}`} · {formatDateTimeWib(m.at)}</p>
                    {m.detail && <p className="mt-1 text-[12.5px] break-words text-body">{m.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>
          ) : <EmptyState icon={<MessageCircle />} title="Belum ada riwayat pengiriman" />}
        </Card>
      </div>

      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Hapus lead ini?" confirmLabel="Hapus lead" busy={busy === 'delete'} onConfirm={() => void remove()}>
        <p>Data <b className="text-foreground">{lead.name}</b> dan riwayat WhatsApp-nya dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      </ConfirmDialog>
    </>
  )
}
