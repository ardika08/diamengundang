/* Wireframe "CTA & Form Lead" — render frame A/B/C, state form nyata (validasi, loading, sukses, error server),
   kontrol atas, dan URL params. Tidak ada jaringan nyata: pengiriman disimulasikan dengan jeda 900 ms.
   URL: ?variant=a|b  ?simulate=error  ?rm=1  ?states=1  ?frame=mobile&w=360&variant=a */

const Q = new URLSearchParams(location.search)
const RM_MQ = matchMedia('(prefers-reduced-motion: reduce)')
const SIM_DELAY = 900
const state = {
  variant: Q.get('variant') === 'b' ? 'b' : 'a',
  simulate: Q.get('simulate') === 'error' ? 'error' : 'success',
  rm: Q.get('rm') === '1',
  states: Q.get('states') === '1',
  solo: Q.get('frame') === 'mobile',
  w: Math.max(280, Math.min(899, parseInt(Q.get('w'), 10) || 390)),
  events: [],
}
window.__lfEvents = state.events
const isRM = () => state.rm || RM_MQ.matches

/* ---------- Analytics (simulasi): GA4 `event` + Meta Pixel `trackCustom`, aman bila tidak terpasang ---------- */
function track(name, params) {
  state.events.push({ name, params, time: new Date().toLocaleTimeString('id-ID', { hour12: false }) })
  if (typeof window.gtag === 'function') window.gtag('event', name, params)
  if (typeof window.fbq === 'function') window.fbq('trackCustom', name, params)
  renderEventLog()
}
function renderEventLog() {
  const box = document.querySelector('[data-eventlog]'); if (!box) return
  box.innerHTML = state.events.length
    ? state.events.slice(-8).reverse().map(ev => `<li><b>${esc(ev.name)}</b><code>${esc(JSON.stringify(ev.params))}</code><em>${esc(ev.time)}</em></li>`).join('')
    : '<li class="is-empty">Belum ada event. Mulai isi field di Frame A, B, atau C.</li>'
}

/* ---------- Markup section & halaman ---------- */
function sectionHTML(variant, mode) {
  const title = `lf-title-${variant}-${mode}`
  const h2 = `${esc(COPY.h2.slice(0, -COPY.h2Accent.length))}<span class="lf-acc">${esc(COPY.h2Accent)}</span>`
  const head = `<header class="lf-head${variant === 'b' ? ' lf-b-head' : ''}">
    <p class="lf-eyebrow">${esc(COPY.eyebrow)}</p>
    <h2 id="${title}">${h2}</h2>
    <p class="lf-lead">${esc(COPY.lead)}</p>
  </header>`
  if (variant === 'a') {
    return `<section class="lf lf-a lf-frame" data-variant="a" aria-labelledby="${title}"><div class="lf-in"><div class="lf-grid">
      ${head}<div class="lf-form-wrap">${formCardHTML('a', mode)}</div>
      <div class="lf-extra">${pointsHTML()}${stepsHTML()}</div>
    </div></div></section>`
  }
  return `<section class="lf lf-b lf-frame" data-variant="b" aria-labelledby="${title}"><div class="lf-in">
    ${head}<div class="lf-b-card">${formCardHTML('b', mode)}</div>${stepsHTML()}
  </div></section>`
}
function ctxHTML() {
  return {
    prev: `<div class="ctx ctx-prev" aria-hidden="true"><span>Sebelumnya — FAQ</span><b>Pertanyaan yang sering diajukan.</b></div>`,
    next: `<div class="ctx ctx-next" aria-hidden="true"><span>Berikutnya — Footer</span><b>Kontak, sosial media, dan tautan kebijakan.</b></div>`,
  }
}
function pageHTML(mode) {
  const vw = mode === 'desktop' ? 1440 : mode === 'tablet' ? 1024 : 390
  const { prev, next } = ctxHTML()
  return `<div class="page mode-${mode} variant-${state.variant}" style="--vw:${vw}px">${prev}${sectionHTML(state.variant, mode)}${next}</div>`
}

/* ---------- State per instance form (menempel pada elemen .lf; ikut hilang saat render ulang) ---------- */
function getState(lf) {
  if (!lf._lf) {
    const frame = lf.closest('[data-frame]')
    lf._lf = { variant: lf.dataset.variant || state.variant, mode: frame ? frame.dataset.frame : 'mobile', status: 'idle', started: false, errors: {}, notes: {}, touched: {}, values: {}, summaryShown: false }
  }
  return lf._lf
}
function readValues(form) {
  const el = form.elements, sumber = el['sumber'].value
  return {
    nama: el['nama'].value, whatsapp: el['whatsapp'].value, tanggal: el['tanggal'].value, kota: el['kota'].value,
    sumber, lainnya: sumber === 'lainnya' ? el['lainnya'].value : '',
  }
}
function markStart(lf, st) {
  if (st.started) return
  st.started = true
  track('lead_form_start', { form_variant: st.variant, frame: st.mode })
}
function updateNote(lf, text) {
  const note = lf.querySelector('.lf-note'); if (!note) return
  note.textContent = text || ''
  note.hidden = !text
}
function normalizePhoneDisplay(lf, st, form) {
  const input = form.elements['whatsapp'], raw = input.value
  const r = validateField('whatsapp', raw)
  if (raw.trim() !== '') input.value = r.value
  const note = r.converted && !r.error ? MSG.waConverted + r.value : ''
  st.notes.whatsapp = note
  updateNote(lf, note)
}

/* Tampilkan error/valid state satu field: aria-invalid, aria-describedby, teks error. */
function showFieldState(lf, st, key, res) {
  const field = lf.querySelector(`[data-field="${key}"]`); if (!field) return
  const input = field.querySelector('.lf-input'), err = field.querySelector('.lf-err')
  const msg = res.error || ''
  if (msg) st.errors[key] = msg; else delete st.errors[key]
  if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid')
  err.hidden = !msg
  field.querySelector('[data-err-text]').textContent = msg
  const f = FIELDS.find(x => x.key === key), ids = []
  if (f.hint) ids.push(`${input.id}-hint`)
  if (f.note && st.notes.whatsapp) ids.push(`${input.id}-note`)
  if (msg) ids.push(`${input.id}-err`)
  if (ids.length) input.setAttribute('aria-describedby', ids.join(' ')); else input.removeAttribute('aria-describedby')
}
function refreshSummary(lf, st) {
  const alerts = lf.querySelector('[data-alerts]'), old = alerts.querySelector('[data-summary]')
  const keys = FIELD_ORDER.filter(k => st.errors[k])
  if (!keys.length) {
    if (old) old.remove()
    st.summaryShown = false
    return
  }
  if (!old) {
    alerts.insertAdjacentHTML('afterbegin', summaryHTML(st.mode, st.errors))
    st.summaryShown = true
    return
  }
  /* Perbarui di tempat agar tautan tidak diganti saat blur (klik tautan tidak hilang di tengah mousedown → click). */
  const list = old.querySelector('ul')
  const same = list.children.length === keys.length && keys.every((k, i) => list.children[i].firstElementChild.dataset.sumLink === k)
  if (!same) {
    list.innerHTML = keys.map(k => {
      const f = FIELDS.find(x => x.key === k)
      return `<li><a href="#lf-${st.mode}-${k}" data-sum-link="${k}">${esc(f.label)}: ${esc(st.errors[k])}</a></li>`
    }).join('')
  } else {
    keys.forEach((k, i) => {
      const a = list.children[i].firstElementChild, f = FIELDS.find(x => x.key === k)
      a.textContent = `${f.label}: ${st.errors[k]}`
    })
  }
  st.summaryShown = true
}
function liveValidateAll(lf, st) {
  const values = readValues(lf.querySelector('form'))
  FIELD_ORDER.forEach(k => showFieldState(lf, st, k, validateField(k, values[k], values)))
  refreshSummary(lf, st)
}
function syncLainnya(lf, st) {
  const form = lf.querySelector('form'), show = form.elements['sumber'].value === 'lainnya'
  lf.querySelector('[data-field="lainnya"]').hidden = !show
  if (!show) showFieldState(lf, st, 'lainnya', { value: '', error: '' })
}
function focusField(lf, key) {
  const input = lf.querySelector(`[data-field="${key}"] .lf-input`)
  if (input) input.focus()
}
function setLoading(lf, on) {
  const btn = lf.querySelector('[data-submit]'), label = lf.querySelector('[data-submit-label]'), form = lf.querySelector('form')
  if (!btn) return
  btn.disabled = on
  btn.classList.toggle('is-loading', on)
  label.textContent = on ? COPY.sending : COPY.submit
  form.setAttribute('aria-busy', on ? 'true' : 'false')
}
function showSuccess(lf, st, values, silent) {
  const card = lf.querySelector('[data-card]'), body = card.querySelector('[data-body]'), done = card.querySelector('[data-done]')
  body.hidden = true
  done.innerHTML = successHTML(st.mode, values)
  const panel = done.querySelector('[data-done-panel]')
  if (silent) panel.dataset.silent = '1'
  if (!isRM()) panel.querySelector('.lf-done-ico').classList.add('is-in')
  panel.focus()
}
function resetCard(lf) {
  const st = lf._lf, card = lf.querySelector('[data-card]')
  card.outerHTML = formCardHTML(st.variant, st.mode)
  lf._lf = { variant: st.variant, mode: st.mode, status: 'idle', started: false, errors: {}, notes: {}, touched: {}, values: {}, summaryShown: false }
  focusField(lf, 'nama')
}

/* ---------- Alur submit: honeypot → validasi → loading → sukses / error server ---------- */
function attemptSubmit(lf, form) {
  const st = getState(lf)
  if (!st || st.status === 'loading' || st.status === 'success') return
  const hp = form.elements['website']
  if (hp && hp.value.trim() !== '') {
    /* Honeypot terisi → blokir diam-diam: tanpa request, tanpa event analytics; bot melihat sukses palsu. */
    st.status = 'success'
    showSuccess(lf, st, readValues(form), true)
    return
  }
  const oldBanner = lf.querySelector('[data-banner]'); if (oldBanner) oldBanner.remove()
  normalizePhoneDisplay(lf, st, form)
  const values = readValues(form)
  st.values = values
  FIELD_ORDER.forEach(k => { st.touched[k] = true })
  FIELD_ORDER.forEach(k => showFieldState(lf, st, k, validateField(k, values[k], values)))
  refreshSummary(lf, st)
  const first = FIELD_ORDER.find(k => st.errors[k])
  if (first) { focusField(lf, first); return }
  st.status = 'loading'
  const willFail = state.simulate === 'error'
  setLoading(lf, true)
  setTimeout(() => {
    if (!lf.isConnected) return
    if (willFail) {
      st.status = 'error'
      setLoading(lf, false)
      lf.querySelector('[data-alerts]').insertAdjacentHTML('afterbegin', bannerHTML(st.mode))
      const banner = lf.querySelector('[data-banner]'); if (banner) banner.focus()
    } else {
      st.status = 'success'
      showSuccess(lf, st, values, false)
      track('lead_form_submit', { form_variant: st.variant, frame: st.mode, sumber: values.sumber })
    }
  }, SIM_DELAY)
}

/* ---------- Delegasi event (aman terhadap render ulang) ---------- */
document.addEventListener('submit', e => {
  const form = e.target.closest('form[data-lf-form]'); if (!form) return
  e.preventDefault()
  attemptSubmit(form.closest('.lf'), form)
})
document.addEventListener('input', e => {
  const field = e.target.closest('.lf [data-field]'); if (!field) return
  const lf = field.closest('.lf'), key = field.dataset.field, st = getState(lf)
  if (st.status === 'loading' || st.status === 'success') return
  markStart(lf, st)
  if (key === 'whatsapp' && st.notes.whatsapp) { st.notes.whatsapp = ''; updateNote(lf, '') }
  if (st.summaryShown) { liveValidateAll(lf, st); return }
  if (st.touched[key]) {
    const values = readValues(lf.querySelector('form'))
    showFieldState(lf, st, key, validateField(key, values[key], values))
  }
})
document.addEventListener('change', e => {
  const field = e.target.closest('.lf [data-field]'); if (!field) return
  const lf = field.closest('.lf'), key = field.dataset.field, st = getState(lf)
  if (st.status === 'loading' || st.status === 'success') return
  markStart(lf, st)
  st.touched[key] = true
  if (key === 'sumber') {
    syncLainnya(lf, st)
    const values = readValues(lf.querySelector('form'))
    showFieldState(lf, st, 'sumber', validateField('sumber', values.sumber, values))
    showFieldState(lf, st, 'lainnya', validateField('lainnya', values.lainnya, values))
    if (st.summaryShown) refreshSummary(lf, st)
    return
  }
  if (st.summaryShown) { liveValidateAll(lf, st); return }
  const values = readValues(lf.querySelector('form'))
  showFieldState(lf, st, key, validateField(key, values[key], values))
})
document.addEventListener('focusout', e => {
  const field = e.target.closest('.lf [data-field]'); if (!field) return
  const lf = field.closest('.lf'), key = field.dataset.field, st = getState(lf)
  if (st.status === 'loading' || st.status === 'success') return
  if (key === 'whatsapp') normalizePhoneDisplay(lf, st, lf.querySelector('form'))
  st.touched[key] = true
  const values = readValues(lf.querySelector('form'))
  showFieldState(lf, st, key, validateField(key, values[key], values))
  if (st.summaryShown) refreshSummary(lf, st)
})
document.addEventListener('click', e => {
  const lf = e.target.closest('.lf'); if (!lf) return
  const sum = e.target.closest('[data-sum-link]')
  if (sum) { e.preventDefault(); focusField(lf, sum.dataset.sumLink); return }
  if (e.target.closest('[data-retry]')) { attemptSubmit(lf, lf.querySelector('form')); return }
  if (e.target.closest('[data-reset]')) { resetCard(lf) }
})

/* ---------- Chrome, frame scaling, ukur tinggi ---------- */
const variantBtns = [...document.querySelectorAll('[data-set-variant]')]
const simBtns = [...document.querySelectorAll('[data-set-sim]')]
const rmBtn = document.getElementById('btn-rm')
const statesBtn = document.getElementById('btn-states')

function updateChrome() {
  variantBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setVariant === state.variant)))
  simBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setSim === state.simulate)))
  rmBtn.setAttribute('aria-pressed', String(state.rm))
  statesBtn.setAttribute('aria-pressed', String(state.states))
  statesBtn.textContent = state.states ? 'Sembunyikan semua state' : 'Tampilkan semua state'
  document.body.classList.toggle('rm', isRM())
  document.body.dataset.variant = state.variant
  document.body.dataset.simulate = state.simulate
  const ss = document.getElementById('sec-states'); if (ss) ss.hidden = !state.states
}
function fitFrames() {
  if (document.body.classList.contains('wf-solo')) return
  document.querySelectorAll('.wf-scale').forEach(el => {
    const inner = el.querySelector('.page, .anat'); if (!inner) return
    if (el.closest('[hidden]')) return
    const w = inner.offsetWidth || 1
    el.style.width = w + 'px'
    const s = Math.min(1, el.parentElement.clientWidth / w)
    el.style.transform = `scale(${s})`
    el.parentElement.style.height = (el.offsetHeight * s) + 'px'
  })
}
/* Konten frame berubah tinggi (ringkasan error, "Lainnya", banner, panel sukses) → hitung ulang skala & tinggi bingkai. */
let frameRO = null
function observeFrames() {
  if (!('ResizeObserver' in window)) return
  if (!frameRO) frameRO = new ResizeObserver(() => requestAnimationFrame(fitFrames))
  frameRO.disconnect()
  document.querySelectorAll('.wf-scale .page, .wf-scale .anat').forEach(el => frameRO.observe(el))
}
function measureHeights() {
  const box = document.querySelector('[data-heights]'); if (!box) return
  const h = sel => { const el = document.querySelector(sel); return el ? Math.round(el.offsetHeight) : 0 }
  const d = h('[data-frame="desktop"] .lf'), t = h('[data-frame="tablet"] .lf'), m = h('[data-frame="mobile"] .lf')
  box.innerHTML = `<b>Tinggi section terukur (DOM):</b> <span>Varian ${state.variant.toUpperCase()} · Desktop 1440 <code>${d} px</code></span><span>Tablet 1024 <code>${t} px</code></span><span>Mobile 390 <code>${m} px</code></span><span>Simulasi <code>${state.simulate}</code></span>`
  document.body.dataset.h = `${state.variant}:${d}/${t}/${m}`
}
function render() {
  document.querySelectorAll('[data-frame="desktop"], [data-frame="tablet"], [data-frame="mobile"]').forEach(el => { el.innerHTML = pageHTML(el.dataset.frame) })
  const anat = document.querySelector('[data-frame="anatomi"]'); if (anat) anat.innerHTML = anatomyHTML()
  const states = document.querySelector('[data-frame="states"]'); if (states) states.innerHTML = statesHTML()
  if (state.solo) document.querySelectorAll('#sec-c .page').forEach(p => p.style.setProperty('--vw', state.w + 'px'))
  updateChrome()
  renderEventLog()
  observeFrames()
  fitFrames()
  requestAnimationFrame(() => { fitFrames(); measureHeights(); fitFrames() })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitFrames(); measureHeights(); fitFrames() })
}

variantBtns.forEach(b => b.addEventListener('click', () => {
  state.variant = b.dataset.setVariant
  if (state.solo) { document.body.classList.remove('solo-a', 'solo-b'); document.body.classList.add('solo-' + state.variant) }
  render()
}))
simBtns.forEach(b => b.addEventListener('click', () => { state.simulate = b.dataset.setSim; updateChrome() }))
rmBtn.addEventListener('click', () => { state.rm = !state.rm; updateChrome() })
statesBtn.addEventListener('click', () => {
  state.states = !state.states
  updateChrome()
  requestAnimationFrame(() => { fitFrames(); measureHeights(); fitFrames() })
})
RM_MQ.addEventListener && RM_MQ.addEventListener('change', () => updateChrome())
addEventListener('resize', fitFrames)
if (state.solo) {
  document.body.classList.add('wf-solo', 'solo-' + state.variant)
  document.querySelector('#sec-c .wf-frame').style.width = state.w + 'px'
}
render()
