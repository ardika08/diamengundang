import {
  Activity, CalendarClock, FileText, HelpCircle, Inbox, LayoutDashboard, Megaphone, Palette, PanelBottom, QrCode, Settings, Sparkles, Video,
  type LucideIcon,
} from 'lucide-react'

/** CMS routes (PRD §9.6). `ready: false` = module not built yet; the route renders an honest placeholder. */
export type NavItem = { key: string; label: string; path: string; icon: LucideIcon; ready: boolean; description: string }

export const NAV_GROUPS: Array<{ label: string | null; items: NavItem[] }> = [
  { label: null, items: [
    { key: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, ready: true, description: 'Ringkasan situs dan lead.' },
    { key: 'leads', label: 'Leads', path: '/leads', icon: Inbox, ready: true, description: 'Daftar, detail, status, kirim ulang WhatsApp, dan export Excel.' },
  ] },
  { label: 'Katalog', items: [
    { key: 'themes', label: 'Tema Undangan', path: '/themes', icon: Palette, ready: true, description: 'Tema, kategori, cover, harga, diskon, badge, fitur, dan URL.' },
    { key: 'packages', label: 'Paket Bukutamu', path: '/guestbook-packages', icon: QrCode, ready: false, description: 'Paket Tanpa Usher dan Pakai Usher.' },
  ] },
  { label: 'Konten', items: [
    { key: 'activity', label: 'Aktivitas Terkini', path: '/content/activity', icon: Activity, ready: false, description: 'Strip "Aktivitas terkini" di beranda.' },
    { key: 'testimonials', label: 'Testimoni', path: '/content/testimonials', icon: Video, ready: false, description: 'Video Instagram, maksimal 6 tampil.' },
    { key: 'features', label: 'Fitur', path: '/content/features', icon: Sparkles, ready: false, description: 'Daftar fitur undangan website.' },
    { key: 'faq', label: 'FAQ', path: '/content/faq', icon: HelpCircle, ready: false, description: 'Pertanyaan per halaman.' },
    { key: 'footer', label: 'Footer', path: '/content/footer', icon: PanelBottom, ready: false, description: 'Kontak, sosial media, dan tautan.' },
    { key: 'pages', label: 'Halaman Produk', path: '/content/pages', icon: FileText, ready: false, description: 'Konten dan SEO halaman /tema dan /bukutamu.' },
  ] },
  { label: 'Promo', items: [
    { key: 'announcement', label: 'Announcement Bar', path: '/promotions/announcement', icon: Megaphone, ready: false, description: 'Teks promo di atas navbar.' },
    { key: 'popup', label: 'Popup Booking', path: '/promotions/popup', icon: CalendarClock, ready: false, description: 'Jadwal, kuota bulanan, dan booking terbaru.' },
  ] },
]

export const SETTINGS_ITEM: NavItem = { key: 'settings', label: 'Pengaturan', path: '/settings', icon: Settings, ready: false, description: 'Nomor admin, GA4, Meta Pixel, logo, kontak, dan sosial media.' }

export const ALL_NAV: NavItem[] = [...NAV_GROUPS.flatMap(g => g.items), SETTINGS_ITEM]

export const PUBLIC_SITE_URL = 'https://diamengundang.id'
