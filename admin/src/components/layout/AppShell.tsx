import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, ChevronRight, ExternalLink, LogOut, Menu as MenuIcon, Settings, X } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { ALL_NAV, NAV_GROUPS, PUBLIC_SITE_URL } from '../../lib/nav'
import { Button } from '../ui/button'
import { BadgeProvider } from './badges'
import { SidebarContent } from './Sidebar'

const CONTENT_NOUN: Record<string, string> = { '/content/activity': 'aktivitas', '/content/testimonials': 'testimoni', '/content/features': 'fitur', '/content/faq': 'pertanyaan' }

/** Third breadcrumb for module sub-pages (detail/new/edit). */
function subLabel(path: string, pathname: string) {
  if (pathname === path) return null
  if (path === '/leads') return 'Detail lead'
  if (path === '/themes') return pathname === '/themes/new' ? 'Tambah tema' : 'Edit tema'
  if (path === '/guestbook-packages') return pathname === '/guestbook-packages/new' ? 'Tambah paket' : 'Edit paket'
  if (path === '/content/pages') return 'Edit halaman'
  const noun = CONTENT_NOUN[path]
  if (noun) return pathname === `${path}/new` ? `Tambah ${noun}` : `Edit ${noun}`
  return null
}

type Crumb = { label: string; to?: string }
function useCrumbs() {
  const { pathname } = useLocation()
  const item = ALL_NAV.find(n => pathname === n.path || pathname.startsWith(`${n.path}/`))
  const group = NAV_GROUPS.find(g => g.items.some(i => i.key === item?.key))?.label
  const sub = item?.ready ? subLabel(item.path, pathname) : null
  const crumbs: Crumb[] = [
    ...(group ? [{ label: group }] : []),
    { label: item?.label ?? 'Halaman tidak ditemukan', to: sub ? item?.path : undefined },
    ...(sub ? [{ label: sub }] : []),
  ]
  return { item, sub, crumbs }
}

function AccountMenu() {
  const { user, logout } = useAuth()
  const initials = (user?.name ?? 'A').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase()
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-background data-[state=open]:bg-background" aria-label="Menu akun">
        <span className="grid size-9 place-items-center rounded-full bg-foreground text-[13px] font-bold text-white" aria-hidden="true">{initials}</span>
        <span className="hidden font-medium text-foreground sm:inline">{user?.name}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} className="z-50 min-w-[230px] rounded-xl border border-border bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(17,19,24,.25)]">
          <div className="mb-1 border-b border-border px-2.5 py-2 text-[12.5px] text-muted">Masuk sebagai<b className="block truncate text-[13.5px] text-foreground">{user?.email}</b></div>
          <Menu.Item asChild><Link to="/settings" className="flex min-h-10 items-center gap-2 rounded-lg px-2.5 outline-none data-[highlighted]:bg-background"><Settings className="size-4" aria-hidden="true" />Pengaturan</Link></Menu.Item>
          <Menu.Item onSelect={() => { void logout() }} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-danger outline-none data-[highlighted]:bg-danger-soft"><LogOut className="size-4" aria-hidden="true" />Keluar</Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

/** Signed-in CMS layout: sidebar (≥1024 rail, below that a sheet), sticky header, routed page. */
export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)
  const { item, sub, crumbs } = useCrumbs()
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => { document.title = `${sub ?? item?.label ?? 'Admin'} | Admin Diamengundang` }, [item, sub])
  // Route change: move focus to the page for screen-reader/keyboard users (the sheet closes via onNavigate).
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <BadgeProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:shadow">Lewati ke konten</a>
      {/* Root wraps the whole layout so the header button can be the Dialog.Trigger (focus returns to it on close). */}
      <Dialog.Root open={navOpen} onOpenChange={setNavOpen}>
      <div className="grid min-h-dvh lg:grid-cols-[264px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-dvh border-r border-border lg:block"><SidebarContent /></aside>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[65] bg-foreground/40 lg:hidden" />
            <Dialog.Content className="fixed inset-y-0 left-0 z-[70] w-[min(300px,86vw)] shadow-[0_0_60px_rgba(17,19,24,.2)] outline-none lg:hidden" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">Menu navigasi</Dialog.Title>
              <SidebarContent onNavigate={() => setNavOpen(false)} />
              <Dialog.Close className="absolute top-3 right-3 grid size-10 place-items-center rounded-lg text-muted hover:bg-background" aria-label="Tutup menu"><X className="size-5" aria-hidden="true" /></Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>

        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md lg:px-7">
            <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu"><MenuIcon aria-hidden="true" /></Button></Dialog.Trigger>
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-1.5 text-[13px] text-muted">
                {crumbs.map((c, i) => (
                  <li key={c.label} className={`flex min-w-0 items-center gap-1.5 ${i < crumbs.length - 1 ? 'max-sm:hidden' : ''}`}>
                    {i > 0 && <ChevronRight className="size-3.5 shrink-0 max-sm:hidden" aria-hidden="true" />}
                    {i === crumbs.length - 1
                      ? <span aria-current="page" className="truncate font-semibold text-foreground">{c.label}</span>
                      : c.to ? <Link to={c.to} className="whitespace-nowrap hover:text-foreground hover:underline">{c.label}</Link> : <span className="whitespace-nowrap">{c.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="max-sm:size-10 max-sm:p-0">
                <a href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" /><span className="max-sm:sr-only">Lihat situs</span><span className="sr-only"> (tab baru)</span></a>
              </Button>
              <AccountMenu />
            </div>
          </header>
          <main id="main" ref={mainRef} tabIndex={-1} className="w-full max-w-[1280px] px-4 py-5 outline-none lg:p-7">
            <Outlet />
          </main>
        </div>
      </div>
      </Dialog.Root>
    </BadgeProvider>
  )
}
