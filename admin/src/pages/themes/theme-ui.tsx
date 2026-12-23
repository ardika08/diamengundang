import { ImageOff } from 'lucide-react'
import type { ThemeCategory } from '../../lib/api'
import { cn, formatRupiah, themePricing } from '../../lib/utils'

const TINT: Record<ThemeCategory, string> = { Aesthetic: 'bg-[#E6ECE2] text-[#2E3D32]', Platinum: 'bg-[#E3EBF6] text-[#213149]', Exclusive: 'bg-[#F3E2DC] text-[#5A2A2A]' }

/** 10:13 cover thumbnail (owner covers are 1000×1300); without an upload it shows a neutral tile (the site uses its own placeholder cover). */
export function CoverThumb({ url, name, category, className }: { url: string | null; name: string; category: ThemeCategory; className?: string }) {
  return (
    <span className={cn('relative grid aspect-[10/13] w-12 shrink-0 place-items-center overflow-hidden rounded-lg ring-1 ring-black/5', !url && TINT[category], className)}>
      {url
        ? <img src={url} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
        : <span aria-hidden="true" className="grid justify-items-center gap-0.5 text-center"><ImageOff className="size-4 opacity-60" /><span className="text-[10px] font-bold">{name.slice(0, 2).toUpperCase()}</span></span>}
    </span>
  )
}

export function CategoryBadge({ category }: { category: ThemeCategory }) {
  return <span className={cn('inline-flex rounded-full px-2 py-px text-[11.5px] font-semibold', TINT[category])}>{category}</span>
}

/** Price as visitors see it (PRD §6.5 rule). */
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
