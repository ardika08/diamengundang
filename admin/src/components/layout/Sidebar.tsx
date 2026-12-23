import { NavLink } from 'react-router-dom'
import { NAV_GROUPS, SETTINGS_ITEM, type NavItem } from '../../lib/nav'
import { cn } from '../../lib/utils'
import { useBadges } from './badges'

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn('text-[19px] font-extrabold tracking-[-.03em] text-foreground', className)}>diamengundang<span className="text-primary">.</span></span>
}

function Item({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { failedLeads } = useBadges()
  const count = item.key === 'leads' && failedLeads ? failedLeads : null
  const Icon = item.icon
  return (
    <NavLink to={item.path} onClick={onNavigate}
      className={({ isActive }) => cn(
        'flex min-h-10 items-center gap-2.5 rounded-[10px] px-2.5 font-medium text-body transition-colors duration-150 hover:bg-background hover:text-foreground',
        isActive && 'bg-primary-soft font-semibold text-primary hover:bg-primary-soft hover:text-primary',
      )}>
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
      {count !== null && <span className="ml-auto min-w-[22px] rounded-full bg-danger-soft px-1.5 py-px text-center text-[11.5px] font-bold text-danger" aria-label={`${count} gagal kirim`}>{count}</span>}
    </NavLink>
  )
}

/** Sidebar content, shared by the desktop rail and the mobile sheet. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5">
        <Wordmark />
        <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold tracking-[.02em] text-muted">Admin</span>
      </div>
      <nav aria-label="Navigasi admin" className="flex-1 overflow-y-auto px-3 pt-3 pb-5">
        {NAV_GROUPS.map((g, i) => (
          <div key={g.label ?? i} className={cn(i > 0 && 'mt-[18px]')}>
            {g.label && <p className="px-2.5 pb-1.5 text-[11px] font-bold tracking-[.06em] text-subtle uppercase">{g.label}</p>}
            <div className="grid gap-0.5">{g.items.map(it => <Item key={it.key} item={it} onNavigate={onNavigate} />)}</div>
          </div>
        ))}
      </nav>
      <div className="border-t border-border p-3"><Item item={SETTINGS_ITEM} onNavigate={onNavigate} /></div>
    </div>
  )
}
