import type { ComponentProps, ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '../../lib/utils'

const ALERT = {
  danger: { cls: 'bg-danger-soft text-[#7F1D1D]', Icon: AlertTriangle },
  success: { cls: 'bg-success-soft text-[#14532D]', Icon: CheckCircle2 },
  info: { cls: 'bg-primary-soft text-[#0A3A8C]', Icon: Info },
  warning: { cls: 'bg-warning-soft text-[#713F12]', Icon: AlertTriangle },
}

export function Alert({ tone = 'info', children, className, ...props }: ComponentProps<'div'> & { tone?: keyof typeof ALERT }) {
  const { cls, Icon } = ALERT[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex gap-2.5 rounded-xl px-3.5 py-3 text-[13.5px]', cls, className)} {...props}>
      <Icon className="mt-px size-[18px] shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block animate-skeleton rounded-lg bg-[linear-gradient(90deg,#F1F5F9,#E9EEF5,#F1F5F9)] bg-size-[200%_100%]', className)} />
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 px-5 py-9 text-center text-muted">
      <span className="grid size-11 place-items-center rounded-xl bg-surface [&_svg]:size-5" aria-hidden="true">{icon}</span>
      <p className="font-semibold text-foreground">{title}</p>
      {children && <p>{children}</p>}
    </div>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('inline-block size-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white', className)} />
}
