/* Wireframe "CTA & Form Lead" — copy, kontrak field PRD §6.1, pesan validasi, ikon, dan pembangun markup.
   Tidak ada jaringan nyata: pengiriman disimulasikan di app.js. Teks sukses PRD memakai "Anda" (bukan "kamu"). */

const COPY = {
  eyebrow: 'Konsultasi',
  h2: 'Siap menyiapkan undangan dan bukutamu digitalmu?',
  h2Accent: 'digitalmu?',
  lead: 'Ceritakan rencana acaramu. Isi form ini, lalu admin kami akan menghubungi kamu lewat WhatsApp untuk membantu memilih tema dan paket yang sesuai kebutuhanmu.',
  cardTitle: 'Isi data singkat',
  cardSub: 'Semua kolom wajib diisi. Perkiraan waktu: ± 1 menit.',
  submit: 'Kirim data',
  sending: 'Mengirim…',
  info: 'Admin Diamengundang akan menghubungi kamu lewat WhatsApp di nomor yang kamu isi.',
  success: 'Data berhasil dikirim. Admin Diamengundang akan menghubungi Anda melalui WhatsApp.',
  successAgain: 'Kirim data lain',
  stepsTitle: 'Apa yang terjadi setelah kamu kirim?',
  honeypot: 'Jangan isi kolom ini',
}

const MSG = {
  namaRequired: 'Nama wajib diisi.',
  namaMin: 'Nama minimal 2 karakter.',
  namaMax: 'Nama maksimal 80 karakter.',
  waRequired: 'Nomor WhatsApp wajib diisi.',
  waDigits: 'Nomor WhatsApp hanya boleh berisi angka.',
  waPrefix: 'Nomor WhatsApp harus diawali 08.',
  waLength: 'Nomor WhatsApp harus 10–14 digit.',
  tglRequired: 'Tanggal acara wajib diisi.',
  tglInvalid: 'Format tanggal acara tidak dikenali.',
  tglPast: 'Tanggal acara tidak boleh sebelum hari ini.',
  kotaRequired: 'Kota asal wajib diisi.',
  kotaMin: 'Kota asal minimal 2 karakter.',
  kotaMax: 'Kota asal maksimal 60 karakter.',
  sumberRequired: 'Pilih salah satu sumber terlebih dahulu.',
  sumberInvalid: 'Pilihan sumber tidak dikenali.',
  lainnyaRequired: 'Sumber lainnya wajib diisi.',
  lainnyaMin: 'Sumber lainnya minimal 2 karakter.',
  lainnyaMax: 'Sumber lainnya maksimal 80 karakter.',
  summaryTitle: 'Periksa kembali data berikut:',
  serverError: 'Data belum terkirim. Coba lagi sebentar lagi.',
  serverSub: 'Isianmu masih tersimpan di form ini.',
  retry: 'Coba lagi',
  waConverted: 'Disesuaikan otomatis ke format 08: ',
}

const OPTIONS = [
  { v: 'teman', t: 'Rekomendasi teman' },
  { v: 'instagram', t: 'Instagram' },
  { v: 'tiktok', t: 'TikTok' },
  { v: 'undangan-teman', t: 'Undangan teman' },
  { v: 'vendor', t: 'Vendor partner' },
  { v: 'lainnya', t: 'Lainnya' },
]

/* Urutan field = urutan fokus error pertama. `group` menentukan baris 2 kolom di kartu lebar. */
const FIELDS = [
  { key: 'nama', label: 'Nama', type: 'text', autocomplete: 'name', maxlength: 80, placeholder: 'Contoh: Rani', group: 1 },
  { key: 'whatsapp', label: 'Nomor WhatsApp', type: 'tel', inputmode: 'numeric', autocomplete: 'tel', maxlength: 20, placeholder: 'Contoh: 0812 3456 7890', hint: 'Diawali 08. Spasi dan tanda hubung dihapus otomatis.', note: true, group: 1 },
  { key: 'tanggal', label: 'Tanggal acara', type: 'date', autocomplete: 'off', hint: 'Boleh hari ini atau tanggal setelahnya.', group: 2 },
  { key: 'kota', label: 'Kota asal', type: 'text', autocomplete: 'address-level2', maxlength: 60, placeholder: 'Contoh: Bandung', group: 2 },
  { key: 'sumber', label: 'Tahu Diamengundang dari mana?', type: 'select', autocomplete: 'off', placeholder: 'Pilih salah satu', group: 0 },
  { key: 'lainnya', label: 'Sumber lainnya', type: 'text', autocomplete: 'off', maxlength: 80, placeholder: 'Contoh: komunitas pengantin di kantor', hint: 'Ceritakan singkat dari mana kamu tahu Diamengundang.', conditional: true, group: 0 },
]
const FIELD_ORDER = FIELDS.map(f => f.key)

const POINTS = [
  { icon: 'zap', title: 'Undangan siap dalam 5–10 menit', desc: 'Setelah pembayaran, kamu isi data mempelai dan undangan siap dibagikan.' },
  { icon: 'refresh', title: 'Revisi sepuasnya sampai hari acara', desc: 'Isi undangan bisa kamu ubah kapan saja, sampai hari-H.' },
  { icon: 'chat', title: 'Dihubungi admin lewat WhatsApp', desc: 'Admin membantu memilih tema dan paket, dan menjawab pertanyaanmu.' },
]
const POINTS_SHORT = [
  'Undangan siap dalam 5–10 menit setelah pembayaran',
  'Revisi sepuasnya sampai hari acara',
  'Admin menghubungi lewat WhatsApp',
]
const STEPS = [
  { n: '1', title: 'Isi data', desc: 'Isi form singkat tentang rencana acaramu.' },
  { n: '2', title: 'Dihubungi via WhatsApp', desc: 'Admin mengonfirmasi kebutuhan dan menjawab pertanyaanmu.' },
  { n: '3', title: 'Pilih tema atau paket', desc: 'Mulai susun undangan dan bukutamu digitalmu.' },
]

/* Ikon garis 24px gaya Lucide, inline agar wireframe tetap satu folder. */
const IC = {
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
}
const svg = (n, sw = 2, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

/* ---------- Tanggal lokal (bukan UTC) ---------- */
function todayISO(d = new Date()) {
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
function fmtDateID(iso) {
  try {
    const d = new Date(iso + 'T00:00:00')
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  } catch (e) { return iso }
}

/* ---------- Normalisasi & validasi (cermin aturan server-side) ---------- */
/* Keputusan: +62 / 62 di awal DIKONVERSI otomatis ke 08 (bukan ditolak). Pemisah spasi, - . ( ) dibuang.
   Nomor yang tidak diawali 08 setelah konversi (mis. "812…") DITOLAK dengan pesan "harus diawali 08". */
function normalizePhone(raw) {
  let s = String(raw).trim().replace(/[\s\-().]/g, '')
  let converted = false
  if (/^\+62/.test(s)) { s = '0' + s.slice(3); converted = true }
  else if (/^62/.test(s)) { s = '0' + s.slice(2); converted = true }
  return { value: s, converted }
}
const PHONE_RE = /^08\d{8,12}$/

function validateField(key, raw, all = {}) {
  const s = String(raw == null ? '' : raw)
  if (key === 'nama') {
    const v = s.trim().replace(/\s+/g, ' ')
    if (!v) return { value: v, error: MSG.namaRequired }
    if (v.length < 2) return { value: v, error: MSG.namaMin }
    if (v.length > 80) return { value: v, error: MSG.namaMax }
    return { value: v, error: '' }
  }
  if (key === 'whatsapp') {
    if (!s.trim()) return { value: '', error: MSG.waRequired, converted: false }
    const n = normalizePhone(s)
    if (!/^\+?\d+$/.test(n.value)) return { value: n.value, error: MSG.waDigits, converted: false }
    if (!n.value.startsWith('08')) return { value: n.value, error: MSG.waPrefix, converted: n.converted }
    if (!PHONE_RE.test(n.value)) return { value: n.value, error: MSG.waLength, converted: n.converted }
    return { value: n.value, error: '', converted: n.converted }
  }
  if (key === 'tanggal') {
    const v = s.trim()
    if (!v) return { value: '', error: MSG.tglRequired }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return { value: v, error: MSG.tglInvalid }
    if (v < todayISO()) return { value: v, error: MSG.tglPast }
    return { value: v, error: '' }
  }
  if (key === 'kota') {
    const v = s.trim().replace(/\s+/g, ' ')
    if (!v) return { value: v, error: MSG.kotaRequired }
    if (v.length < 2) return { value: v, error: MSG.kotaMin }
    if (v.length > 60) return { value: v, error: MSG.kotaMax }
    return { value: v, error: '' }
  }
  if (key === 'sumber') {
    const v = s.trim()
    if (!v) return { value: '', error: MSG.sumberRequired }
    if (!OPTIONS.some(o => o.v === v)) return { value: v, error: MSG.sumberInvalid }
    return { value: v, error: '' }
  }
  if (key === 'lainnya') {
    if ((all.sumber || '') !== 'lainnya') return { value: '', error: '' }
    const v = s.trim().replace(/\s+/g, ' ')
    if (!v) return { value: v, error: MSG.lainnyaRequired }
    if (v.length < 2) return { value: v, error: MSG.lainnyaMin }
    if (v.length > 80) return { value: v, error: MSG.lainnyaMax }
    return { value: v, error: '' }
  }
  return { value: s, error: '' }
}
function validateAll(values) {
  const errors = {}
  for (const k of FIELD_ORDER) {
    const r = validateField(k, values[k], values)
    if (r.error) errors[k] = r.error
  }
  return errors
}
const optionLabel = v => (OPTIONS.find(o => o.v === v) || { t: v }).t

/* ---------- Pembangun markup field ---------- */
function fieldHTML(f, o = {}) {
  const uid = o.uid || 'x'
  const id = `lf-${uid}-${f.key}`, errId = `${id}-err`, hintId = `${id}-hint`, noteId = `${id}-note`
  const described = []
  if (f.hint) described.push(hintId)
  if (o.error) described.push(errId)
  if (o.note) described.push(noteId)
  const attrs = [
    `id="${id}"`, `name="${f.key}"`,
    f.type !== 'select' ? `type="${f.type}"` : '',
    f.autocomplete ? `autocomplete="${f.autocomplete}"` : '',
    f.inputmode ? `inputmode="${f.inputmode}"` : '',
    f.maxlength ? `maxlength="${f.maxlength}"` : '',
    `class="lf-input${f.type === 'select' ? ' lf-select' : ''}"`,
    'required', 'aria-required="true"',
    o.error ? 'aria-invalid="true"' : '',
    described.length ? `aria-describedby="${described.join(' ')}"` : '',
  ].filter(Boolean).join(' ')
  let control
  if (f.type === 'select') {
    const opts = [`<option value="">${esc(f.placeholder)}</option>`].concat(OPTIONS.map(op => `<option value="${op.v}"${o.value === op.v ? ' selected' : ''}>${esc(op.t)}</option>`)).join('')
    control = `<div class="lf-sel"><select ${attrs}>${opts}</select>${svg('chev', 2.2, 'lf-sel-ico')}</div>`
  } else if (f.type === 'date') {
    control = `<input ${attrs} value="${esc(o.value || '')}" min="${todayISO()}">`
  } else {
    control = `<input ${attrs} value="${esc(o.value || '')}" placeholder="${esc(f.placeholder || '')}">`
  }
  const hidden = f.conditional && !o.reveal ? ' hidden' : ''
  const focusAttr = o.focus ? ' data-spec-focus="1"' : ''
  return `<div class="lf-field" data-field="${f.key}"${hidden}${focusAttr}>
    <label class="lf-label" for="${id}">${esc(f.label)}</label>
    ${control}
    ${f.hint ? `<p class="lf-hint" id="${hintId}">${esc(f.hint)}</p>` : ''}
    ${f.note ? `<p class="lf-note" id="${noteId}" aria-live="polite"${o.note ? '' : ' hidden'}>${esc(o.note || '')}</p>` : ''}
    <p class="lf-err" id="${errId}"${o.error ? '' : ' hidden'}>${svg('alert', 2)}<span data-err-text>${esc(o.error || '')}</span></p>
  </div>`
}
function honeypotHTML(uid) {
  return `<div class="lf-hp" aria-hidden="true"><label for="lf-${uid}-website">Website</label><input id="lf-${uid}-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>`
}

/* ---------- Kartu form (dipakai Varian A & B, semua frame) ---------- */
function formCardHTML(variant, uid) {
  const f = key => fieldHTML(FIELDS.find(x => x.key === key), { uid })
  return `<div class="lf-card${variant === 'b' ? ' is-b' : ''}" data-card>
    <div data-body>
      <form class="lf-form" id="lf-form-${uid}" novalidate data-lf-form>
        <div data-alerts></div>
        <div class="lf-card-head">
          <h3 class="lf-card-title">${COPY.cardTitle}</h3>
          <p class="lf-card-sub">${COPY.cardSub}</p>
        </div>
        <div class="lf-fields">
          <div class="lf-row">${f('nama')}${f('whatsapp')}</div>
          <div class="lf-row">${f('tanggal')}${f('kota')}</div>
          ${f('sumber')}${f('lainnya')}
        </div>
        ${honeypotHTML(uid)}
        <p class="lf-info">${svg('chat', 1.9)}<span>${COPY.info}</span></p>
        <button class="lf-submit" type="submit" data-submit>
          <span class="lf-spinner" aria-hidden="true"></span>
          <span data-submit-label>${COPY.submit}</span>
          ${svg('arrow', 2.2, 'lf-submit-ico')}
        </button>
        ${variant === 'b' ? pointsCompactHTML() : ''}
      </form>
    </div>
    <div data-done></div>
  </div>`
}

function pointsHTML() {
  return `<ul class="lf-points" role="list">${POINTS.map(p => `<li><span class="lf-point-ico" aria-hidden="true">${svg(p.icon, 2)}</span><div><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></div></li>`).join('')}</ul>`
}
function pointsCompactHTML() {
  const icons = ['zap', 'refresh', 'chat']
  return `<ul class="lf-points-b" role="list">${POINTS_SHORT.map((t, i) => `<li><span class="lf-point-ico" aria-hidden="true">${svg(icons[i], 2)}</span><span>${esc(t)}</span></li>`).join('')}</ul>`
}
function stepsHTML() {
  return `<div class="lf-steps">
    <h3 class="lf-steps-title">${COPY.stepsTitle}</h3>
    <ol role="list">${STEPS.map(s => `<li><span class="lf-step-n" aria-hidden="true">${s.n}</span><div><b>${esc(s.title)}</b><span>${esc(s.desc)}</span></div></li>`).join('')}</ol>
  </div>`
}

/* ---------- Panel sukses & banner error server ---------- */
function successHTML(uid, d, opts = {}) {
  const src = d.sumber === 'lainnya' ? `Lainnya: ${d.lainnya}` : optionLabel(d.sumber)
  const rows = [['Nama', d.nama], ['Nomor WhatsApp', d.whatsapp], ['Tanggal acara', fmtDateID(d.tanggal)], ['Kota asal', d.kota], ['Tahu dari', src]]
  return `<div class="lf-done" id="lf-${uid}-done" role="status" tabindex="-1" data-done-panel>
    <span class="lf-done-ico" aria-hidden="true">${svg('check', 2.6)}</span>
    <p class="lf-done-msg">${COPY.success}</p>
    <dl class="lf-recap">${rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
    <button class="lf-btn-ghost" type="button" data-reset>${COPY.successAgain}</button>
  </div>`
}
function bannerHTML(uid) {
  return `<div class="lf-banner" id="lf-${uid}-banner" role="alert" tabindex="-1" data-banner>
    <span class="lf-banner-ico" aria-hidden="true">${svg('alert', 2)}</span>
    <div class="lf-banner-t"><p class="lf-banner-msg">${MSG.serverError}</p><p class="lf-banner-sub">${MSG.serverSub}</p></div>
    <button class="lf-btn-ghost is-sm" type="button" data-retry>${MSG.retry}</button>
  </div>`
}
function summaryHTML(uid, errors) {
  const items = FIELD_ORDER.filter(k => errors[k]).map(k => {
    const f = FIELDS.find(x => x.key === k)
    return `<li><a href="#lf-${uid}-${k}" data-sum-link="${k}">${esc(f.label)}: ${esc(errors[k])}</a></li>`
  }).join('')
  return `<div class="lf-summary" id="lf-${uid}-summary" role="alert" tabindex="-1" data-summary>
    <p class="lf-summary-title">${svg('alert', 2)}<span>${MSG.summaryTitle}</span></p>
    <ul>${items}</ul>
  </div>`
}
