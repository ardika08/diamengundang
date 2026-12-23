/** Admin API types. The Laravel backend does not exist yet; this is the contract the UI expects (see README). */
export type AdminUser = { email: string; name: string }

/** PRD §6.3. `gagal_kirim` = at least one required StarSender message failed. */
export type LeadStatus = 'baru' | 'dihubungi' | 'selesai' | 'gagal_kirim'
/** Statuses the admin may set by hand; `gagal_kirim` is only set by the system. */
export type ManualLeadStatus = Exclude<LeadStatus, 'gagal_kirim'>

/** Same codes as the public form payload (web/src/lib/lead.ts). */
export type LeadSource = 'teman' | 'instagram' | 'tiktok' | 'undangan_teman' | 'vendor' | 'lainnya'

export type LeadSummary = {
  id: string
  name: string
  whatsapp: string
  /** YYYY-MM-DD. null only for /booking leads (date optional there). */
  eventDate: string | null
  /** null only for /booking leads. */
  city: string | null
  /** null for /booking leads (that form has no source question). */
  source: LeadSource | null
  sourceOther?: string | null
  /** Which public form sent it. Older mock rows omit it (= landing). */
  origin?: 'landing' | 'booking'
  /** /booking form: chosen theme, if any. */
  theme?: string | null
  status: LeadStatus
  /** ISO timestamp */
  createdAt: string
}

export type MessageChannel = 'pelanggan' | 'admin'

/** One StarSender attempt (PRD §6.2, table `lead_message_logs`). attempt 1 = sent on submit, 2+ = "Kirim ulang". */
export type MessageLog = {
  id: string
  channel: MessageChannel
  status: 'terkirim' | 'gagal'
  /** StarSender response or failure reason, when available. */
  detail: string | null
  attempt: number
  at: string
}

export type LeadDetail = LeadSummary & { messages: MessageLog[] }

export type LeadFilter = {
  q?: string
  status?: LeadStatus
  /** Lead received date range, YYYY-MM-DD in WIB, inclusive. */
  from?: string
  to?: string
  page?: number
}

export type LeadPage = {
  items: LeadSummary[]
  total: number
  page: number
  perPage: number
  /** Counts per status for the current q/from/to (ignoring the status filter), for the filter chips. */
  counts: Record<LeadStatus | 'semua', number>
}

export type FailedLead = {
  id: string
  name: string
  /** Which StarSender message failed (PRD §6.2: stored separately). */
  channel: MessageChannel | 'keduanya'
  reason: string
  failedAt: string
}

export type BookingQuota = { month: string; quota: number; filled: number }

export type DashboardData = {
  stats: {
    newLeads7d: number
    newLeadsToday: number
    failedLeads: number
    /** Current booking month (WIB); null when the admin has not set it. */
    quota: BookingQuota | null
    activePromos: number
  }
  failedLeads: FailedLead[]
  recentLeads: LeadSummary[]
  promos: {
    announcement: { live: boolean; text: string; endsAt: string | null } | null
    popup: { live: boolean; endsAt: string | null } | null
    /** YYYY-MM of next month and whether its quota exists (popup needs it when this month is full). */
    nextMonth: string
    nextMonthQuotaSet: boolean
  }
}

export type ThemeCategory = 'Aesthetic' | 'Platinum' | 'Exclusive'

/** PRD §6.5 "Data Tema" (tables `invitation_themes` + `invitation_theme_features`). */
export type AdminTheme = {
  id: string
  name: string
  category: ThemeCategory
  /** Public URL of the uploaded cover (10:13, 1000×1300); null = the site shows its placeholder cover. */
  coverUrl: string | null
  normalPrice: number
  /** null = no discount. The site ignores a discount that is not > 0 and < normalPrice. */
  discountPrice: number | null
  bestSeller: boolean
  description: string
  features: string[]
  checkoutUrl: string
  demoUrl: string | null
  /** 1-based display order on the site (global across categories). */
  order: number
  updatedAt: string
}

export type ThemeInput = Omit<AdminTheme, 'id' | 'coverUrl' | 'order' | 'updatedAt'> & {
  /** New cover file to upload, or 'remove' to clear it. Omitted = keep the current cover. */
  cover?: File | 'remove'
}

/** /bukutamu pricing switch (owner decision 22 Dec 2026: each mode has its own packages). */
export type UsherMode = 'tanpa' | 'pakai'

/** PRD §6.6 "Data Paket" (`guestbook_packages` + `guestbook_package_features`, plus the usher-mode column).
 *  No checkout URL: every package CTA on the site opens admin WhatsApp with the package name + mode (owner decision). */
export type AdminPackage = {
  id: string
  name: string
  usherMode: UsherMode
  description: string
  normalPrice: number
  discountPrice: number | null
  /** "Terlaris" badge on the site card. */
  popular: boolean
  features: string[]
  /** 1-based order within its usher mode. */
  order: number
  updatedAt: string
}

export type PackageInput = Omit<AdminPackage, 'id' | 'order' | 'updatedAt'>

/* ---------------------------------------------------------------- content (PRD §5.4 / §6.7 / §9.4) */

export type FaqContext = 'landing' | 'tema' | 'bukutamu'
/** `fitur_key` values that map to a code-managed mini-UI tile on the landing Fitur section. */
export type MiniUiKey = 'rsvp' | 'countdown' | 'qr'

/** Editable fields per ordered content list. Shapes mirror web/src/data/{recent-activity,testimonials,features,faqs}.ts. */
export type ContentFields = {
  /** `recent_activities`: the "Aktivitas terkini" strip renders only with ≥3 active entries. */
  activity: { couple: string; theme: string; category: ThemeCategory | null; active: boolean }
  /** `testimonials`: at most 6 active are shown; without a valid Instagram permalink the card has no play button. */
  testimonials: { instagramUrl: string | null; handle: string; name: string; quote: string; posterUrl: string | null; active: boolean }
  /** `features`: icon name from the site's code whitelist. */
  features: { icon: string; title: string; description: string; featureKey: MiniUiKey | null }
  /** `faqs`: order is per page context. */
  faq: { question: string; answer: string; context: FaqContext }
}
export type ContentKind = keyof ContentFields
export type ContentRecord<K extends ContentKind> = ContentFields[K] & { id: string; order: number; updatedAt: string }
/** Create/update payload. Testimonial posters travel as a file (multipart), like theme covers. */
export type ContentInput<K extends ContentKind> = K extends 'testimonials'
  ? Omit<ContentFields['testimonials'], 'posterUrl'> & { poster?: File | 'remove' }
  : ContentFields[K]

export type FooterLink = { label: string; url: string }
export type FooterGroup = { id: string; title: string; links: FooterLink[] }
/** Single footer document (seed: web/src/data/footer.ts). Copyright keeps a `{year}` placeholder. */
export type FooterContent = {
  tagline: string
  /** Local number, digits only, e.g. "085924540663". */
  whatsapp: string
  email: string
  address: string
  mapsUrl: string
  instagramUrl: string
  tiktokUrl: string
  groups: FooterGroup[]
  copyright: string
  updatedAt: string
}
export type FooterInput = Omit<FooterContent, 'updatedAt'>

/** `page_settings` (PRD §5.4 "Halaman produk", owner decision 23 Dec 2026: hero title/subtitle + SEO per page). */
export type ProductPageKey = 'tema' | 'bukutamu'
export type ProductPage = {
  key: ProductPageKey
  /** Public path, e.g. "/tema". */
  path: string
  /** h1 line 1; lines never wrap on desktop (site CSS `nowrap`). */
  heroTitle: string
  /** Optional h1 line 2. */
  heroTitleLine2: string
  /** Optional words inside the title to mark (blue highlight), must appear verbatim. */
  heroHighlight: string
  heroSubtitle: string
  seoTitle: string
  seoDescription: string
  /** Share image (Open Graph), 1200 × 630. */
  ogImageUrl: string | null
  updatedAt: string
}
export type ProductPageInput = Omit<ProductPage, 'key' | 'path' | 'ogImageUrl' | 'updatedAt'> & { ogImage?: File | 'remove' }

/* ---------------------------------------------------------------- promotions (PRD §6.9 / §6.10) */

/** Same colour keys as web/src/components/AnnouncementBar.tsx (`.announcement-dark|blue`). */
export type AnnouncementColor = 'dark' | 'blue'
/** `announcement_bars`: one bar. Times are ISO 8601 (+07:00 when set from the admin). */
export type Announcement = {
  text: string
  /** "/path", "#anchor" or http(s) URL; null = plain text. */
  url: string | null
  color: AnnouncementColor
  active: boolean
  startsAt: string | null
  endsAt: string | null
  updatedAt: string
}
export type AnnouncementInput = Omit<Announcement, 'updatedAt'>

/** `promo_popups`: booking-slot popup on `/` only. `endsAt` is also the /booking countdown target. */
export type BookingPopup = { active: boolean; startsAt: string | null; endsAt: string | null; updatedAt: string }
export type BookingPopupInput = Omit<BookingPopup, 'updatedAt'>

/** `booking_feed_items`: "Booking terbaru". Names are public, so only `consent: true` entries are shown on the site. */
export type BookingFeedItem = {
  id: string
  name: string
  /** YYYY-MM-DD, optional ("belum fix"). */
  eventDate: string | null
  bookedAt: string
  source: 'form' | 'manual'
  consent: boolean
}
export type BookingFeedInput = Pick<BookingFeedItem, 'name' | 'eventDate' | 'bookedAt' | 'consent'>

/** `site_settings` (PRD §9.8): non-secret integration settings. Secrets (StarSender, Mailketing, Google Places) stay in server env (§9.7). */
export type SiteSettings = {
  /** Local number, digits only ("08…"): receives the StarSender "lead baru" notification (§6.2). */
  leadRecipientWhatsapp: string
  /** Local number ("08…") behind every wa.me button on the site: custom design, Bukutamu packages, /booking redirect,
   *  closing CTAs (owner decision 23 Dec 2026). Can differ from the lead recipient. */
  siteWhatsapp: string
  /** GA4 Measurement ID ("G-…"); empty = GA4 off. */
  ga4Id: string
  /** Meta Pixel ID (digits); empty = Pixel off. */
  metaPixelId: string
  /** Header/footer logo; null = text wordmark "diamengundang.". */
  logoUrl: string | null
  updatedAt: string
}
export type SiteSettingsInput = Omit<SiteSettings, 'logoUrl' | 'updatedAt'> & { logo?: File | 'remove' }

export type ApiErrorKind = 'unauthorized' | 'validation' | 'token_invalid' | 'throttled' | 'network' | 'not_configured' | 'not_found' | 'server'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly fields: Record<string, string>
  constructor(kind: ApiErrorKind, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.kind = kind
    this.fields = fields
  }
}

export interface AdminApi {
  /** Current session user, or null when signed out. */
  me(): Promise<AdminUser | null>
  login(input: { email: string; password: string; remember: boolean }): Promise<AdminUser>
  logout(): Promise<void>
  /** Always resolves the same way whether or not the email exists (no account enumeration). */
  forgotPassword(email: string): Promise<void>
  resetPassword(input: { token: string; email: string; password: string; passwordConfirmation: string }): Promise<void>
  dashboard(): Promise<DashboardData>

  listLeads(filter: LeadFilter): Promise<LeadPage>
  getLead(id: string): Promise<LeadDetail>
  updateLeadStatus(id: string, status: ManualLeadStatus): Promise<LeadDetail>
  deleteLead(id: string): Promise<void>
  /** Excel workbook (.xlsx) of every lead matching the filter (all pages). */
  exportLeads(filter: LeadFilter): Promise<Blob>
  /** Re-sends the failed StarSender message(s); on success the lead returns to `baru` (PRD §6.2). Every attempt is logged. */
  resendLead(id: string): Promise<LeadDetail>

  listThemes(): Promise<AdminTheme[]>
  getTheme(id: string): Promise<AdminTheme>
  createTheme(input: ThemeInput): Promise<AdminTheme>
  updateTheme(id: string, input: ThemeInput): Promise<AdminTheme>
  deleteTheme(id: string): Promise<void>
  /** Full ordered list of theme ids; the server rewrites `order` 1..n. */
  reorderThemes(ids: string[]): Promise<void>

  /** All packages of both modes, sorted by mode then order. */
  listPackages(): Promise<AdminPackage[]>
  getPackage(id: string): Promise<AdminPackage>
  /** Appended last in its mode. */
  createPackage(input: PackageInput): Promise<AdminPackage>
  /** Changing `usherMode` moves the package to the end of the other mode. */
  updatePackage(id: string, input: PackageInput): Promise<AdminPackage>
  deletePackage(id: string): Promise<void>
  /** Full ordered id list of one mode; the server rewrites `order` 1..n within that mode. */
  reorderPackages(mode: UsherMode, ids: string[]): Promise<void>

  /** Ordered content lists (Aktivitas, Testimoni, Fitur, FAQ), sorted by order (FAQ: context, then order). */
  listContent<K extends ContentKind>(kind: K): Promise<ContentRecord<K>[]>
  getContent<K extends ContentKind>(kind: K, id: string): Promise<ContentRecord<K>>
  /** Appended last (FAQ: last in its context). */
  createContent<K extends ContentKind>(kind: K, input: ContentInput<K>): Promise<ContentRecord<K>>
  /** A changed FAQ context moves the question to the end of the other context. */
  updateContent<K extends ContentKind>(kind: K, id: string, input: ContentInput<K>): Promise<ContentRecord<K>>
  /** Only for kinds with an `active` flag (activity, testimonials). */
  setContentActive(kind: 'activity' | 'testimonials', id: string, active: boolean): Promise<void>
  deleteContent(kind: ContentKind, id: string): Promise<void>
  /** Full ordered id list of one scope (FAQ: one context; others: the whole list); the server rewrites `order` 1..n. */
  reorderContent(kind: ContentKind, ids: string[]): Promise<void>

  getFooter(): Promise<FooterContent>
  updateFooter(input: FooterInput): Promise<FooterContent>

  listPages(): Promise<ProductPage[]>
  getPage(key: string): Promise<ProductPage>
  updatePage(key: ProductPageKey, input: ProductPageInput): Promise<ProductPage>

  getAnnouncement(): Promise<Announcement>
  updateAnnouncement(input: AnnouncementInput): Promise<Announcement>

  getBookingPopup(): Promise<BookingPopup>
  updateBookingPopup(input: BookingPopupInput): Promise<BookingPopup>
  /** All booking months, ascending. */
  listQuotas(): Promise<BookingQuota[]>
  /** Upsert one booking month (YYYY-MM, WIB). */
  saveQuota(input: BookingQuota): Promise<BookingQuota>
  deleteQuota(month: string): Promise<void>
  /** Newest first. */
  listBookingFeed(): Promise<BookingFeedItem[]>
  /** Manual entry (e.g. a booking that came in via WhatsApp). */
  createBookingFeedItem(input: BookingFeedInput): Promise<BookingFeedItem>
  setBookingFeedConsent(id: string, consent: boolean): Promise<void>
  deleteBookingFeedItem(id: string): Promise<void>

  getSettings(): Promise<SiteSettings>
  updateSettings(input: SiteSettingsInput): Promise<SiteSettings>
}
