import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, CircleAlert, MessageCircle, RefreshCw, Zap } from 'lucide-react'
import { trackLeadFormStart, trackLeadFormSubmit } from '../lib/analytics'
import {
  LEAD_FIELD_ORDER,
  LEAD_MESSAGES,
  LEAD_SOURCES,
  formatEventDate,
  normalizePhone,
  sourceLabel,
  submitLead,
  todayISO,
  validateLead,
  validateLeadField,
  type LeadCleaned,
  type LeadField,
  type LeadFormValues,
  type LeadPayload,
  type LeadSource,
} from '../lib/lead'

const EMPTY_VALUES: LeadFormValues = { name: '', whatsapp: '', eventDate: '', city: '', source: '', sourceOther: '' }

const POINTS = [
  { Icon: Zap, title: 'Undangan siap dalam 5–10 menit', desc: 'Setelah pembayaran, kamu isi data mempelai dan undangan siap dibagikan.' },
  { Icon: RefreshCw, title: 'Revisi sepuasnya sampai hari acara', desc: 'Isi undangan bisa kamu ubah kapan saja, sampai hari-H.' },
  { Icon: MessageCircle, title: 'Dihubungi admin lewat WhatsApp', desc: 'Admin membantu memilih tema dan paket, dan menjawab pertanyaanmu.' },
]

const STEPS = [
  { n: '1', title: 'Isi data', desc: 'Isi form singkat tentang rencana acaramu.' },
  { n: '2', title: 'Dihubungi via WhatsApp', desc: 'Admin mengonfirmasi kebutuhan dan menjawab pertanyaanmu.' },
  { n: '3', title: 'Pilih tema atau paket', desc: 'Mulai susun undangan dan bukutamu digitalmu.' },
]

type Status = 'idle' | 'loading' | 'error' | 'success'

type LeadSummary = {
  name: string
  whatsapp: string
  eventDate: string
  city: string
  source: string
  sourceOther: string
}

const isLeadField = (name: string): name is LeadField => (LEAD_FIELD_ORDER as readonly string[]).includes(name)

const toSummary = (cleaned: LeadCleaned): LeadSummary => ({
  name: cleaned.name,
  whatsapp: cleaned.whatsapp,
  eventDate: cleaned.eventDate,
  city: cleaned.city,
  source: cleaned.source,
  sourceOther: cleaned.sourceOther,
})

function FieldError({ field, message }: { field: LeadField; message?: string }) {
  if (!message) return null
  return (
    <p className="lf-err" id={`lf-${field}-err`}>
      <CircleAlert size={15} aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}

/**
 * Landing section #form-lead (muted band after #faq). Visual source: wireframes/form-lead/
 * (Varian A). Desktop >=1280: copy + reassurance left, 560px card right; 900-1279: 46% card;
 * <900: heading -> form -> reassurance. Validation, phone rules and submit live in lib/lead.ts.
 */
export function LeadForm() {
  const [values, setValues] = useState<LeadFormValues>({ ...EMPTY_VALUES })
  const [honeypot, setHoneypot] = useState('')
  const [errors, setErrors] = useState<Partial<Record<LeadField, string>>>({})
  const [note, setNote] = useState('')
  const [summaryShown, setSummaryShown] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [submitted, setSubmitted] = useState<LeadSummary | null>(null)
  const touched = useRef<Set<LeadField>>(new Set())
  const doneRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'success') doneRef.current?.focus()
    else if (status === 'error') bannerRef.current?.focus()
  }, [status])

  const focusField = (field: LeadField) => {
    requestAnimationFrame(() => document.getElementById(`lf-${field}`)?.focus())
  }

  const applyFieldError = (field: LeadField, message: string) => {
    setErrors(prev => {
      const next = { ...prev }
      if (message) next[field] = message
      else delete next[field]
      return next
    })
  }

  const liveValidateAll = (nextValues: LeadFormValues) => {
    const nextErrors = validateLead(nextValues).errors
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) setSummaryShown(false)
  }

  // Script-dispatched events (bots filling fields via dispatchEvent) are untrusted and must not send analytics.
  const trackStart = (event: { nativeEvent: Event }) => {
    if (event.nativeEvent.isTrusted) trackLeadFormStart()
  }

  const handleFocus = (event: FocusEvent<HTMLFormElement>) => {
    if (status === 'loading') return
    const name = (event.target as HTMLElement).getAttribute?.('name') ?? ''
    if (isLeadField(name)) trackStart(event)
  }

  const handleTextChange = (field: LeadField) => (event: ChangeEvent<HTMLInputElement>) => {
    if (status === 'loading') return
    trackStart(event)
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    if (field === 'whatsapp' && note) setNote('')
    if (summaryShown) liveValidateAll(next)
    else if (touched.current.has(field)) applyFieldError(field, validateLeadField(field, next[field], next).error)
  }

  const handlePickChange = (field: 'eventDate' | 'source') => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (status === 'loading') return
    trackStart(event)
    let next: LeadFormValues
    if (field === 'source') {
      const source = event.target.value
      next = { ...values, source, sourceOther: source === 'lainnya' ? values.sourceOther : '' }
      if (source !== 'lainnya') touched.current.delete('sourceOther')
    } else {
      next = { ...values, eventDate: event.target.value }
    }
    setValues(next)
    touched.current.add(field)
    if (summaryShown) {
      liveValidateAll(next)
      return
    }
    applyFieldError(field, validateLeadField(field, next[field], next).error)
    if (field === 'source') applyFieldError('sourceOther', validateLeadField('sourceOther', next.sourceOther, next).error)
  }

  const handleBlur = (field: LeadField) => (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (status === 'loading') return
    let next = values
    if (field === 'whatsapp') {
      const raw = event.target.value
      if (raw.trim() !== '') {
        const phone = normalizePhone(raw)
        next = { ...values, whatsapp: phone.value }
        setValues(next)
        // Validate the raw input: after normalisation the +62/62 prefix is gone, so `converted` would be false.
        const result = validateLeadField('whatsapp', raw)
        setNote(result.converted && !result.error ? `${LEAD_MESSAGES.waConverted}${result.value}` : '')
      } else {
        setNote('')
      }
    }
    touched.current.add(field)
    if (summaryShown) liveValidateAll(next)
    else applyFieldError(field, validateLeadField(field, next[field], next).error)
  }

  const attemptSubmit = async () => {
    if (status === 'loading') return

    // Honeypot filled: bots see a fake success; no request, no analytics, no state leak.
    if (honeypot.trim() !== '') {
      setSubmitted(toSummary(validateLead(values).cleaned))
      setStatus('success')
      return
    }

    if (status === 'error') setStatus('idle')

    let next = values
    if (values.whatsapp.trim() !== '') {
      const raw = values.whatsapp
      const phone = normalizePhone(raw)
      if (phone.value !== raw) {
        next = { ...values, whatsapp: phone.value }
        setValues(next)
      }
      const result = validateLeadField('whatsapp', raw)
      setNote(result.converted && !result.error ? `${LEAD_MESSAGES.waConverted}${result.value}` : '')
    }

    const { errors: nextErrors, cleaned } = validateLead(next)
    LEAD_FIELD_ORDER.forEach(field => touched.current.add(field))
    setErrors(nextErrors)
    setSummaryShown(true)
    const firstError = LEAD_FIELD_ORDER.find(field => nextErrors[field])
    if (firstError) {
      focusField(firstError)
      return
    }

    const source = cleaned.source as LeadSource
    const payload: LeadPayload = {
      name: cleaned.name,
      whatsapp: cleaned.whatsapp,
      eventDate: cleaned.eventDate,
      city: cleaned.city,
      source,
      ...(source === 'lainnya' ? { sourceOther: cleaned.sourceOther } : {}),
      website: '',
      origin: 'landing',
    }
    setStatus('loading')
    const result = await submitLead(payload)
    if (!result.ok) {
      setStatus('error')
      return
    }
    trackLeadFormSubmit({ source })
    setSubmitted(toSummary(cleaned))
    setStatus('success')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void attemptSubmit()
  }

  const handleReset = () => {
    touched.current.clear()
    setValues({ ...EMPTY_VALUES })
    setHoneypot('')
    setErrors({})
    setNote('')
    setSummaryShown(false)
    setSubmitted(null)
    setStatus('idle')
    focusField('name')
  }

  const errorKeys = LEAD_FIELD_ORDER.filter(field => errors[field])
  const loading = status === 'loading'
  const describe = (field: LeadField, hasHint = false) => {
    const ids: string[] = []
    if (hasHint) ids.push(`lf-${field}-hint`)
    if (field === 'whatsapp' && note) ids.push('lf-whatsapp-note')
    if (errors[field]) ids.push(`lf-${field}-err`)
    return ids.length ? ids.join(' ') : undefined
  }
  const invalid = (field: LeadField) => (errors[field] ? 'true' : undefined)
  const minDate = todayISO()

  return (
    <section id="form-lead" className="band band-muted lf-section" tabIndex={-1} aria-labelledby="lead-title">
      <div className="container lf-grid">
        <div className="lf-left">
          <header className="lf-head">
            <p className="lf-eyebrow">Konsultasi</p>
            <h2 id="lead-title">Siap menyiapkan undangan dan bukutamu <span className="lf-acc">digitalmu?</span></h2>
            <p className="lf-lead">Ceritakan rencana acaramu. Isi form ini, lalu admin kami akan menghubungi kamu lewat WhatsApp untuk membantu memilih tema dan paket yang sesuai kebutuhanmu.</p>
          </header>
          <div className="lf-extra">
            <ul className="lf-points" role="list">
              {POINTS.map(point => (
                <li key={point.title}>
                  <span className="lf-point-ico" aria-hidden="true"><point.Icon size={20} /></span>
                  <div>
                    <b>{point.title}</b>
                    <span>{point.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="lf-steps">
              <h3 className="lf-steps-title">Apa yang terjadi setelah kamu kirim?</h3>
              <ol role="list">
                {STEPS.map(step => (
                  <li key={step.n}>
                    <span className="lf-step-n" aria-hidden="true">{step.n}</span>
                    <div>
                      <b>{step.title}</b>
                      <span>{step.desc}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="lf-form-wrap">
          <div className="lf-card">
            {status === 'success' && submitted ? (
              <div className="lf-done" id="lf-done" role="status" tabIndex={-1} ref={doneRef}>
                <span className="lf-done-ico is-in" aria-hidden="true"><Check size={30} strokeWidth={2.6} /></span>
                <p className="lf-done-msg">{LEAD_MESSAGES.success}</p>
                <dl className="lf-recap">
                  <div><dt>Nama</dt><dd>{submitted.name}</dd></div>
                  <div><dt>Nomor WhatsApp</dt><dd>{submitted.whatsapp}</dd></div>
                  <div><dt>Tanggal acara</dt><dd>{formatEventDate(submitted.eventDate)}</dd></div>
                  <div><dt>Kota asal</dt><dd>{submitted.city}</dd></div>
                  <div><dt>Tahu dari</dt><dd>{submitted.source === 'lainnya' ? `Lainnya: ${submitted.sourceOther}` : sourceLabel(submitted.source)}</dd></div>
                </dl>
                <div className="lf-done-actions">
                  <button className="lf-btn-ghost" type="button" onClick={handleReset}>{LEAD_MESSAGES.successAgain}</button>
                  <Link className="lf-theme-link" to="/tema">Sambil menunggu, lihat koleksi tema →</Link>
                </div>
              </div>
            ) : (
              <form className="lf-form" noValidate onSubmit={handleSubmit} onFocus={handleFocus} aria-busy={loading ? 'true' : 'false'}>
                {status === 'error' && (
                  <div className="lf-banner" id="lf-banner" role="alert" tabIndex={-1} ref={bannerRef}>
                    <span className="lf-banner-ico" aria-hidden="true"><CircleAlert size={20} /></span>
                    <div className="lf-banner-t">
                      <p className="lf-banner-msg">{LEAD_MESSAGES.serverError}</p>
                      <p className="lf-banner-sub">{LEAD_MESSAGES.serverSub}</p>
                    </div>
                    <button className="lf-btn-ghost is-sm" type="button" onClick={() => { void attemptSubmit() }}>{LEAD_MESSAGES.retry}</button>
                  </div>
                )}

                {summaryShown && errorKeys.length > 0 && (
                  <div className="lf-summary" id="lf-summary" role="alert">
                    <p className="lf-summary-title"><CircleAlert size={16} aria-hidden="true" /><span>{LEAD_MESSAGES.summaryTitle}</span></p>
                    <ul>
                      {errorKeys.map(field => (
                        <li key={field}>
                          <a href={`#lf-${field}`} onClick={event => { event.preventDefault(); focusField(field) }}>{errors[field]}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="lf-card-head">
                  <h3 className="lf-card-title">Isi data singkat</h3>
                  <p className="lf-card-sub">Semua kolom wajib diisi. Perkiraan waktu: ± 1 menit.</p>
                </div>

                <div className="lf-fields">
                  <div className="lf-row">
                    <div className="lf-field" data-field="name">
                      <label className="lf-label" htmlFor="lf-name">Nama</label>
                      <input
                        id="lf-name"
                        name="name"
                        className="lf-input"
                        type="text"
                        autoComplete="name"
                        maxLength={80}
                        placeholder="Contoh: Rani"
                        required
                        aria-required="true"
                        aria-invalid={invalid('name')}
                        aria-describedby={describe('name')}
                        value={values.name}
                        onChange={handleTextChange('name')}
                        onBlur={handleBlur('name')}
                      />
                      <FieldError field="name" message={errors.name} />
                    </div>

                    <div className="lf-field" data-field="whatsapp">
                      <label className="lf-label" htmlFor="lf-whatsapp">Nomor WhatsApp</label>
                      <input
                        id="lf-whatsapp"
                        name="whatsapp"
                        className="lf-input"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={20}
                        placeholder="Contoh: 0812 3456 7890"
                        required
                        aria-required="true"
                        aria-invalid={invalid('whatsapp')}
                        aria-describedby={describe('whatsapp', true)}
                        value={values.whatsapp}
                        onChange={handleTextChange('whatsapp')}
                        onBlur={handleBlur('whatsapp')}
                      />
                      <p className="lf-hint" id="lf-whatsapp-hint">Diawali 08. Spasi dan tanda hubung dihapus otomatis.</p>
                      {note && <p className="lf-note" id="lf-whatsapp-note" aria-live="polite">{note}</p>}
                      <FieldError field="whatsapp" message={errors.whatsapp} />
                    </div>
                  </div>

                  <div className="lf-row">
                    <div className="lf-field" data-field="eventDate">
                      <label className="lf-label" htmlFor="lf-eventDate">Tanggal acara</label>
                      <input
                        id="lf-eventDate"
                        name="eventDate"
                        className="lf-input"
                        type="date"
                        autoComplete="off"
                        min={minDate}
                        required
                        aria-required="true"
                        aria-invalid={invalid('eventDate')}
                        aria-describedby={describe('eventDate', true)}
                        value={values.eventDate}
                        onChange={handlePickChange('eventDate')}
                        onBlur={handleBlur('eventDate')}
                      />
                      <p className="lf-hint" id="lf-eventDate-hint">Boleh hari ini atau tanggal setelahnya.</p>
                      <FieldError field="eventDate" message={errors.eventDate} />
                    </div>

                    <div className="lf-field" data-field="city">
                      <label className="lf-label" htmlFor="lf-city">Kota asal</label>
                      <input
                        id="lf-city"
                        name="city"
                        className="lf-input"
                        type="text"
                        autoComplete="address-level2"
                        maxLength={60}
                        placeholder="Contoh: Bandung"
                        required
                        aria-required="true"
                        aria-invalid={invalid('city')}
                        aria-describedby={describe('city')}
                        value={values.city}
                        onChange={handleTextChange('city')}
                        onBlur={handleBlur('city')}
                      />
                      <FieldError field="city" message={errors.city} />
                    </div>
                  </div>

                  <div className="lf-field" data-field="source">
                    <label className="lf-label" htmlFor="lf-source">Tahu Diamengundang dari mana?</label>
                    <div className="lf-sel">
                      <select
                        id="lf-source"
                        name="source"
                        className="lf-input lf-select"
                        autoComplete="off"
                        required
                        aria-required="true"
                        aria-invalid={invalid('source')}
                        aria-describedby={describe('source')}
                        value={values.source}
                        onChange={handlePickChange('source')}
                        onBlur={handleBlur('source')}
                      >
                        <option value="">Pilih salah satu</option>
                        {LEAD_SOURCES.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                      <ChevronDown size={18} className="lf-sel-ico" aria-hidden="true" />
                    </div>
                    <FieldError field="source" message={errors.source} />
                  </div>

                  {values.source === 'lainnya' && (
                    <div className="lf-field" data-field="sourceOther">
                      <label className="lf-label" htmlFor="lf-sourceOther">Sumber lainnya</label>
                      <input
                        id="lf-sourceOther"
                        name="sourceOther"
                        className="lf-input"
                        type="text"
                        autoComplete="off"
                        maxLength={80}
                        placeholder="Contoh: komunitas pengantin di kantor"
                        required
                        aria-required="true"
                        aria-invalid={invalid('sourceOther')}
                        aria-describedby={describe('sourceOther', true)}
                        value={values.sourceOther}
                        onChange={handleTextChange('sourceOther')}
                        onBlur={handleBlur('sourceOther')}
                      />
                      <p className="lf-hint" id="lf-sourceOther-hint">Ceritakan singkat dari mana kamu tahu Diamengundang.</p>
                      <FieldError field="sourceOther" message={errors.sourceOther} />
                    </div>
                  )}
                </div>

                <div className="lf-hp" aria-hidden="true">
                  <label htmlFor="lf-website">Jangan isi kolom ini</label>
                  <input id="lf-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={event => setHoneypot(event.target.value)} />
                </div>

                <p className="lf-info">
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Admin Diamengundang akan menghubungi kamu lewat WhatsApp di nomor yang kamu isi.</span>
                </p>

                <button className={`lf-submit${loading ? ' is-loading' : ''}`} type="submit" disabled={loading} aria-busy={loading ? 'true' : undefined}>
                  <span className="lf-spinner" aria-hidden="true" />
                  <span>{loading ? 'Mengirim…' : 'Kirim data'}</span>
                  <ArrowRight size={18} className="lf-submit-ico" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
