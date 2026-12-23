import { CMS_ENABLED, loadSiteContent } from '../lib/site-content'

export type ThemeCategory = 'Aesthetic' | 'Platinum' | 'Exclusive'

export type RecentActivity = {
  id: string
  /** Couple names as entered by the admin, e.g. "Raka & Nadia". */
  couple: string
  /** Purchased theme name, e.g. "Tema Garden 001". */
  theme: string
  category?: ThemeCategory
}

/** The ticker only renders when there are at least this many entries. */
export const MIN_ACTIVITIES = 3

// Placeholder entries with invented names. Replace with the CMS "Aktivitas terkini"
// module (active entries, admin-defined order) once the Laravel API exists.
const placeholder: RecentActivity[] = [
  { id: 'p1', couple: 'Raka & Nadia', theme: 'Tema Garden 001', category: 'Aesthetic' },
  { id: 'p2', couple: 'Bima & Sekar', theme: 'Tema Royal Jawa', category: 'Exclusive' },
  { id: 'p3', couple: 'Fajar & Laras', theme: 'Tema Serene', category: 'Platinum' },
  { id: 'p4', couple: 'Dimas & Ayu', theme: 'Tema Vintage Jawa 002', category: 'Aesthetic' },
  { id: 'p5', couple: 'Arga & Kirana', theme: 'Tema Minang 02', category: 'Exclusive' },
  { id: 'p6', couple: 'Yoga & Citra', theme: 'Tema Garden 003', category: 'Aesthetic' },
  { id: 'p7', couple: 'Reza & Anisa', theme: 'Tema Monochrome', category: 'Platinum' },
  { id: 'p8', couple: 'Galih & Puspa', theme: 'Tema Sunda Klasik', category: 'Exclusive' },
  { id: 'p9', couple: 'Hanif & Tiara', theme: 'Tema Botanical', category: 'Platinum' },
  { id: 'p10', couple: 'Ilham & Wulan', theme: 'Tema Garden 001', category: 'Aesthetic' },
]

export async function getRecentActivities(): Promise<RecentActivity[]> {
  if (CMS_ENABLED) return (await loadSiteContent())?.activities ?? []
  return placeholder
}
