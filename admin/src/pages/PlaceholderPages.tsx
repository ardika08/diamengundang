import { Link, useLocation } from 'react-router-dom'
import { Construction, SearchX } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { ALL_NAV } from '../lib/nav'

/** Routes from PRD §9.6 whose module is not built yet: honest placeholder, no fake data. */
export function ComingSoonPage() {
  const { pathname } = useLocation()
  const item = ALL_NAV.find(n => pathname === n.path || pathname.startsWith(`${n.path}/`))
  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold tracking-[-.03em]">{item?.label}</h1>
      <Card className="grid justify-items-center gap-2 px-6 py-12 text-center">
        <span className="grid size-11 place-items-center rounded-xl bg-warning-soft text-warning" aria-hidden="true"><Construction className="size-5" /></span>
        <p className="font-semibold text-foreground">Modul ini sedang dibangun</p>
        <p className="max-w-[46ch] text-muted">{item?.description} Untuk sementara konten ini masih dikelola di kode situs.</p>
        <Button asChild variant="outline" className="mt-2"><Link to="/dashboard">Kembali ke dashboard</Link></Button>
      </Card>
    </>
  )
}

export function NotFoundPage() {
  return (
    <Card className="grid justify-items-center gap-2 px-6 py-12 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-surface text-muted" aria-hidden="true"><SearchX className="size-5" /></span>
      <h1 className="text-lg font-bold">Halaman tidak ditemukan</h1>
      <p className="text-muted">Alamat ini tidak ada di admin.</p>
      <Button asChild variant="outline" className="mt-2"><Link to="/dashboard">Ke dashboard</Link></Button>
    </Card>
  )
}
