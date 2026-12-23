import { cn, formatRupiah, themePricing } from '../../lib/utils'

/** Price as visitors see it (PRD §6.5 rule, also used for Bukutamu packages). */
export function PriceView({ normal, discount, size = 'sm' }: { normal: number; discount: number | null; size?: 'sm' | 'lg' }) {
  const p = themePricing(normal, discount)
  return (
    <span className="grid gap-0.5">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <b className={cn('font-extrabold text-foreground tabular-nums', size === 'lg' ? 'text-2xl tracking-[-.02em]' : 'text-[14px]')}>{formatRupiah(p.price)}</b>
        {p.compareAt !== null && <s className="text-[12.5px] text-muted tabular-nums">{formatRupiah(p.compareAt)}</s>}
        {p.percent > 0 && <span className="rounded-full bg-danger-soft px-1.5 text-[11.5px] font-bold text-danger">-{p.percent}%</span>}
      </span>
      {size === 'lg' && p.savings > 0 && <span className="text-[13px] font-semibold text-success">Hemat {formatRupiah(p.savings)}</span>}
    </span>
  )
}
