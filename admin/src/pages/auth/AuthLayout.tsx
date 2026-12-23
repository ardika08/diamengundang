import { useEffect, type ReactNode } from 'react'
import { Wordmark } from '../../components/layout/Sidebar'

/** Split auth layout (wireframes/admin/login.html): brand panel ≥1024px, form column always. */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => { document.title = `${title} | Admin Diamengundang` }, [title])
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-2">
      <div aria-hidden="true" className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(255,255,255,.18),transparent_60%),radial-gradient(80%_80%_at_0%_100%,rgba(0,30,110,.4),transparent_60%)]" />
        <Wordmark className="relative text-white [&>span]:text-[#BFDBFE]" />
        <div className="relative">
          <p className="max-w-[16ch] text-[34px] leading-[1.12] font-extrabold tracking-[-.035em]">Kelola situs dan lead dari satu tempat.</p>
          <p className="mt-3.5 max-w-[40ch] text-[15px] text-white/85">Katalog tema, paket Bukutamu, promo, dan lead yang masuk dari form di situs.</p>
        </div>
        <small className="relative text-white/70">admin.diamengundang.id</small>
      </div>
      <main className="grid place-items-center px-6 py-10">
        <div className="grid w-full max-w-[400px] gap-[18px]">
          <Wordmark className="lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[26px] font-extrabold tracking-[-.03em]">{title}</h1>
      {children && <p className="mt-1.5 text-muted">{children}</p>}
    </div>
  )
}

export function StatusIcon({ tone, children }: { tone: 'primary' | 'success' | 'warning'; children: ReactNode }) {
  const cls = { primary: 'bg-primary-soft text-primary', success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning' }[tone]
  return <span aria-hidden="true" className={`grid size-11 place-items-center rounded-xl [&_svg]:size-5 ${cls}`}>{children}</span>
}
