import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from 'react'
import { Check, ChevronDown, CircleAlert, ShieldCheck } from 'lucide-react'
import { getThemes, THEME_CATEGORIES, type Theme } from '../../data/themes'
import { LEAD_MESSAGES, normalizePhone, submitLead, todayISO, validateLeadField } from '../../lib/lead'
import { buildBookingWhatsAppUrl } from '../../lib/booking'
import { useWaNumber } from '../../lib/site-content'
import { trackBookingFormStart, trackBookingFormSubmit, trackWhatsAppRedirect } from '../../lib/analytics'
import { WhatsAppGlyph } from './WhatsAppGlyph'

type Field = 'name' | 'whatsapp' | 'eventDate' | 'theme' | 'city'
type Values = Record<Field, string>
type Status = 'idle' | 'loading' | 'error' | 'success'

const FIELD_ORDER: readonly Field[] = ['name', 'whatsapp', 'eventDate', 'city']
const EMPTY: Values = { name: '', whatsapp: '', eventDate: '', theme: '', city: '' }
export const BOOKING_REDIRECT_MS = 1200
const RM_REDIRECT_MS = 300

const MSG = {
  nameRequired: 'Nama calon mempelai wajib diisi.',
  success: 'Data booking tersimpan. Mengarahkan ke WhatsApp admin…',
  successSub: 'Kalau WhatsApp tidak terbuka otomatis, ketuk tombol di bawah.',
  failSub: 'Isianmu masih tersimpan. Kamu juga bisa langsung menghubungi admin lewat WhatsApp.',
}

/** Optional fields are only validated when filled; required ones reuse the landing lead rules (lib/lead.ts). */
function validate(field: Field, raw: string): string {
  if (field === 'theme') return ''
  if ((field === 'eventDate' || field === 'city') && !raw.trim()) return ''
  const error = validateLeadField(field, raw).error
  return field === 'name' && error === LEAD_MESSAGES.nameRequired ? MSG.nameRequired : error
}

function validateAll(values: Values) {
  const errors: Partial<Record<Field, string>> = {}
  for (const field of FIELD_ORDER) {
    const error = validate(field, values[field])
    if (error) errors[field] = error
  }
  return errors
}

const collapse = (value: string) => value.trim().replace(/\s+/g, ' ')

export function BookingForm() {
  const [values, setValues] = useState<Values>({ ...EMPTY })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [summaryShown, setSummaryShown] = useState(false)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [honeypot, setHoneypot] = useState('')
  const [waUrl, setWaUrl] = useState('')
  const [themes, setThemes] = useState<Theme[]>([])
  const waNumber = useWaNumber()
  const touched = useRef<Set<Field>>(new Set())
  const doneRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLDivElement>(null)
  const redirectRef = useRef(0)

  useEffect(() => {
    let alive = true
    getThemes().then(list => { if (alive) setThemes(list) }).catch(() => {})
    return () => { alive = false; window.clearTimeout(redirectRef.current) }
  }, [])

  useEffect(() => {
    if (status === 'success') doneRef.current?.focus()
    else if (status === 'error') bannerRef.current?.focus()
  }, [status])

  const themeLabel = (id: string) => {
    const theme = themes.find(item => item.id === id)
    return theme ? `${theme.name} (${theme.category})` : ''
  }

  const setFieldError = (field: Field, message: string) => setErrors(prev => {
    const next = { ...prev }
    if (message) next[field] = message
    else delete next[field]
    return next
  })

  const trackStart = (event: { nativeEvent: Event }) => { if (event.nativeEvent.isTrusted) trackBookingFormStart() }

  const onChange = (field: Field) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (status === 'loading') return
    trackStart(event)
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    if (field === 'whatsapp' && note) setNote('')
    if (summaryShown) {
      const all = validateAll(next)
      setErrors(all)
      if (!Object.keys(all).length) setSummaryShown(false)
    } else if (touched.current.has(field) || field === 'eventDate') {
      setFieldError(field, validate(field, next[field]))
    }
  }

  const onBlur = (field: Field) => (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (status === 'loading') return
    let next = values
    if (field === 'whatsapp') {
      const raw = event.target.value
      if (raw.trim()) {
        next = { ...values, whatsapp: normalizePhone(raw).value }
        setValues(next)
        const result = validateLeadField('whatsapp', raw)
        setNote(result.converted && !result.error ? `${LEAD_MESSAGES.waConverted}${result.value}` : '')
      } else setNote('')
    }
    touched.current.add(field)
    setFieldError(field, validate(field, next[field]))
  }

  const focusField = (field: Field) => requestAnimationFrame(() => document.getElementById(`bk-${field}`)?.focus())

  const redirect = (url: string, via: 'auto' | 'manual' | 'fallback') => {
    window.clearTimeout(redirectRef.current)
    trackWhatsAppRedirect(via)
    if (via === 'auto') window.location.assign(url)
  }

  const attempt = async () => {
    if (status === 'loading') return
    const next = { ...values, whatsapp: values.whatsapp.trim() ? normalizePhone(values.whatsapp).value : '' }
    const url = buildBookingWhatsAppUrl({ name: collapse(next.name), eventDate: next.eventDate || undefined, theme: themeLabel(next.theme) }, waNumber)
    setWaUrl(url)
    // Honeypot: fake success, no request, no analytics, no redirect.
    if (honeypot.trim()) { setStatus('success'); return }
    if (next.whatsapp !== values.whatsapp) setValues(next)
    const all = validateAll(next)
    FIELD_ORDER.forEach(field => touched.current.add(field))
    setErrors(all)
    setSummaryShown(true)
    const first = FIELD_ORDER.find(field => all[field])
    if (first) { if (status === 'error') setStatus('idle'); focusField(first); return }

    setStatus('loading')
    const result = await submitLead({
      origin: 'booking',
      name: collapse(next.name),
      whatsapp: next.whatsapp,
      ...(next.eventDate ? { eventDate: next.eventDate } : {}),
      ...(collapse(next.city) ? { city: collapse(next.city) } : {}),
      // Readable "Nama (Kategori)" so the admin's WhatsApp notice and lead detail need no id lookup.
      ...(next.theme ? { theme: themeLabel(next.theme) || next.theme } : {}),
      website: '',
    })
    if (!result.ok) { setStatus('error'); return }
    trackBookingFormSubmit({ hasDate: !!next.eventDate, hasTheme: !!next.theme })
    setStatus('success')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    redirectRef.current = window.setTimeout(() => redirect(url, 'auto'), reduced ? RM_REDIRECT_MS : BOOKING_REDIRECT_MS)
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void attempt() }

  const loading = status === 'loading'
  const errorKeys = FIELD_ORDER.filter(field => errors[field])
  const describe = (field: Field, hint = false) => {
    const ids: string[] = []
    if (hint) ids.push(`bk-${field}-hint`)
    if (field === 'whatsapp' && note) ids.push('bk-whatsapp-note')
    if (errors[field]) ids.push(`bk-${field}-err`)
    return ids.length ? ids.join(' ') : undefined
  }
  const invalid = (field: Field) => (errors[field] ? 'true' : undefined)
  const err = (field: Field) => errors[field] && <p className="lf-err" id={`bk-${field}-err`}><CircleAlert size={15} aria-hidden="true" /><span>{errors[field]}</span></p>

  return (
    <div className="lf-section bk-form" id="bk-form">
      <div className="lf-card">
        {status === 'success' ? (
          <div className="lf-done bk-done" role="status" tabIndex={-1} ref={doneRef}>
            <span className="lf-done-ico is-in" aria-hidden="true"><Check size={30} strokeWidth={2.6} /></span>
            <p className="lf-done-msg">{MSG.success}</p>
            <p className="bk-done-sub">{MSG.successSub}</p>
            <a className="bk-wa-btn" href={waUrl} onClick={() => redirect(waUrl, 'manual')}><WhatsAppGlyph />Buka WhatsApp</a>
          </div>
        ) : (
          <form className="lf-form" noValidate onSubmit={onSubmit} aria-busy={loading ? 'true' : 'false'} onFocus={event => { const id = (event.target as HTMLElement).id ?? ''; if (id.startsWith('bk-') && id !== 'bk-website') trackStart(event) }}>
            {status === 'error' && (
              <div className="lf-banner bk-banner" role="alert" tabIndex={-1} ref={bannerRef}>
                <span className="lf-banner-ico" aria-hidden="true"><CircleAlert size={20} /></span>
                <div className="lf-banner-t">
                  <p className="lf-banner-msg">{LEAD_MESSAGES.serverError}</p>
                  <p className="lf-banner-sub">{MSG.failSub}</p>
                </div>
                <div className="bk-banner-actions">
                  <button className="lf-btn-ghost is-sm" type="button" onClick={() => { void attempt() }}>{LEAD_MESSAGES.retry}</button>
                  <a className="bk-wa-link" href={waUrl} onClick={() => redirect(waUrl, 'fallback')}><WhatsAppGlyph />Lanjut ke WhatsApp</a>
                </div>
              </div>
            )}
            {summaryShown && errorKeys.length > 0 && (
              <div className="lf-summary" role="alert">
                <p className="lf-summary-title"><CircleAlert size={16} aria-hidden="true" /><span>{LEAD_MESSAGES.summaryTitle}</span></p>
                <ul>{errorKeys.map(field => <li key={field}><a href={`#bk-${field}`} onClick={event => { event.preventDefault(); focusField(field) }}>{errors[field]}</a></li>)}</ul>
              </div>
            )}

            <div className="lf-card-head">
              <h2 className="lf-card-title bk-form-title">Mulai booking</h2>
              <p className="lf-card-sub">Isi dua data wajib. Detail lain bisa menyusul.</p>
            </div>

            <div className="lf-fields">
              <div className="lf-field">
                <label className="lf-label" htmlFor="bk-name">Nama calon mempelai <span className="bk-req" aria-hidden="true">*</span></label>
                <input id="bk-name" name="name" className="lf-input" type="text" autoComplete="name" maxLength={80} placeholder="Contoh: Raka & Nisa" required aria-required="true" aria-invalid={invalid('name')} aria-describedby={describe('name')} value={values.name} onChange={onChange('name')} onBlur={onBlur('name')} />
                {err('name')}
              </div>
              <div className="lf-field">
                <label className="lf-label" htmlFor="bk-whatsapp">Nomor WhatsApp <span className="bk-req" aria-hidden="true">*</span></label>
                <input id="bk-whatsapp" name="whatsapp" className="lf-input" type="tel" inputMode="numeric" autoComplete="tel" maxLength={20} placeholder="Contoh: 0812 3456 7890" required aria-required="true" aria-invalid={invalid('whatsapp')} aria-describedby={describe('whatsapp', true)} value={values.whatsapp} onChange={onChange('whatsapp')} onBlur={onBlur('whatsapp')} />
                <p className="lf-hint" id="bk-whatsapp-hint">Admin akan menghubungimu lewat nomor ini.</p>
                {note && <p className="lf-note" id="bk-whatsapp-note" aria-live="polite">{note}</p>}
                {err('whatsapp')}
              </div>
              <div className="lf-field">
                <label className="lf-label" htmlFor="bk-eventDate">Tanggal acara <span className="bk-opt">Opsional, jika belum fix</span></label>
                <input id="bk-eventDate" name="eventDate" className="lf-input" type="date" min={todayISO()} aria-invalid={invalid('eventDate')} aria-describedby={describe('eventDate')} value={values.eventDate} onChange={onChange('eventDate')} onBlur={onBlur('eventDate')} />
                {err('eventDate')}
              </div>
              <div className="lf-field">
                <label className="lf-label" htmlFor="bk-theme">Pilihan tema <span className="bk-opt">Opsional</span></label>
                <div className="lf-sel">
                  <select id="bk-theme" name="theme" className="lf-input lf-select bk-select" value={values.theme} onChange={onChange('theme')}>
                    <option value="">Minta rekomendasi admin</option>
                    {THEME_CATEGORIES.map(category => {
                      const list = themes.filter(theme => theme.category === category).sort((a, b) => a.order - b.order)
                      return list.length ? <optgroup key={category} label={category}>{list.map(theme => <option key={theme.id} value={theme.id}>{theme.name}</option>)}</optgroup> : null
                    })}
                  </select>
                  <ChevronDown size={18} className="lf-sel-ico" aria-hidden="true" />
                </div>
              </div>
              <div className="lf-field">
                <label className="lf-label" htmlFor="bk-city">Kota <span className="bk-opt">Opsional</span></label>
                <input id="bk-city" name="city" className="lf-input" type="text" autoComplete="address-level2" maxLength={60} placeholder="Contoh: Tangerang" aria-invalid={invalid('city')} aria-describedby={describe('city')} value={values.city} onChange={onChange('city')} onBlur={onBlur('city')} />
                {err('city')}
              </div>
            </div>

            <div className="lf-hp" aria-hidden="true">
              <label htmlFor="bk-website">Jangan isi kolom ini</label>
              <input id="bk-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={event => setHoneypot(event.target.value)} />
            </div>

            <button className={`lf-submit bk-submit${loading ? ' is-loading' : ''}`} type="submit" disabled={loading}>
              <span className="lf-spinner" aria-hidden="true" />
              {!loading && <WhatsAppGlyph />}
              <span>{loading ? 'Menyimpan data…' : 'Booking via WhatsApp'}</span>
            </button>
            <p className="bk-privacy">Data disimpan dulu, lalu WhatsApp admin terbuka otomatis dengan pesan berisi nama, tanggal, dan tema. Nomor WhatsApp-mu tidak ikut di pesan.</p>
          </form>
        )}
        <p className="bk-assure"><ShieldCheck size={18} aria-hidden="true" /><span><b>Foto dan data bisa menyusul.</b> Slot dikonfirmasi admin lewat WhatsApp.</span></p>
      </div>
    </div>
  )
}
