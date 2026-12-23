import { createContext, useContext, useState, type ReactNode } from 'react'

/** Sidebar counters fed by pages that already loaded the numbers (no extra request). null = unknown, hidden. */
type Badges = { failedLeads: number | null; setFailedLeads: (n: number | null) => void }
const BadgeContext = createContext<Badges>({ failedLeads: null, setFailedLeads: () => {} })

export function BadgeProvider({ children }: { children: ReactNode }) {
  const [failedLeads, setFailedLeads] = useState<number | null>(null)
  return <BadgeContext.Provider value={{ failedLeads, setFailedLeads }}>{children}</BadgeContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export const useBadges = () => useContext(BadgeContext)
