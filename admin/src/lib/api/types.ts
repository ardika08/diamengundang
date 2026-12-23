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
  /** YYYY-MM-DD */
  eventDate: string
  city: string
  source: LeadSource
  sourceOther?: string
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
}
