/* Wireframe Katalog Tema — markup generators + section interactions. Data in data.js, modal in modal.js. */
const state = { rm: false, empty: false, skeleton: false }
const instances = new Map()

/* ---------- Markup generators ---------- */
function coverHTML(t) {
  const [cb, ci, ca] = PAL[t.pal]
  return `<span class="kcover" data-motif="${t.motif}" style="--cb:${cb};--ci:${ci};--ca:${ca}" aria-hidden="true"><span class="kc-kicker">The Wedding of</span><span class="kc-names">${t.couple.replace('&', '<em>&amp;</em>')}</span><span class="kc-date">${t.date}</span><span class="kc-cta">Buka Undangan</span></span>`
}

function cardHTML(t, opts = {}) {
  const tag = opts.tag || 'button'
  const attrs = tag === 'button' ? 'type="button" aria-haspopup="dialog" data-open="' + t.id + '"' : ''
  const cls = 'kcard' + (opts.extra ? ' ' + opts.extra : '') + (opts.anat ? ' is-anat' : '')
  return `<${tag} class="${cls}" ${attrs}>
    <span class="kcard-cover">${coverHTML(t)}${t.best ? '<span class="kbadge">Best Seller</span>' : ''}</span>
    <span class="kcard-info"><span class="kcard-name">${t.name}</span>
      <span class="kcard-prices"><span class="kcard-main"><span class="kcard-now">${rupiah(t.price)}</span><span class="kcard-off">-${t.off}%</span></span><span class="kcard-was">${rupiah(t.normal)}</span></span>
    </span>
  </${tag}>`
}

function skelHTML() {
  return '<div class="kskel" aria-hidden="true"><span class="kskel-cover"></span><span class="kskel-line kskel-name"></span><span class="kskel-line kskel-price"></span><span class="kskel-line kskel-old"></span></div>'
}

function emptyHTML() {
  return `<div class="kempty"><span class="kempty-ico">${svg('inbox', 1.9)}</span><p class="kempty-title">Belum ada tema di kategori ini.</p><p class="kempty-sub">Tema baru sedang disiapkan. Sementara itu, lihat kategori lain, ya.</p><button type="button" class="kempty-btn" data-goto="aesthetic">Lihat kategori Aesthetic</button></div>`
}

function sectionHTML(inst) {
  const { uid } = inst
  const tabs = CATS.map(c => `<button type="button" role="tab" class="ktab" id="kt-${uid}-${c.id}" data-cat="${c.id}" aria-controls="kp-${uid}" aria-selected="false" tabindex="-1"><span>${c.label}</span> <span class="ktab-count" data-count="${c.id}">0</span></button>`).join('')
  return `<section class="ksec" aria-label="Katalog tema undangan digital">
    <div class="kinner">
      <div class="khead">
        <div class="khead-copy">
          <p class="k-eyebrow">Katalog Tema</p>
          <h2>Pilih tema undanganmu.</h2>
          <p class="k-lead">Temukan desain yang paling cocok dengan gaya acaramu. Klik kartu untuk melihat detail dan fiturnya.</p>
        </div>
        <a class="k-all" href="/tema" data-wf-link="Lihat semua tema → /tema (tautan hanya ada di varian landing)">Lihat semua tema ${svg('right', 2.2)}</a>
      </div>
      <div class="ktabs-row">
        <div class="ktabs-scroll"><div class="ktabs" role="tablist" aria-label="Kategori tema"><span class="ktab-ind" aria-hidden="true"></span>${tabs}</div></div>
      </div>
      <div class="kpanel" id="kp-${uid}" role="tabpanel" aria-labelledby="kt-${uid}-aesthetic" tabindex="-1">
        <p class="sr-only" role="status" data-srstatus></p>
        <div class="kgrid" data-grid></div>
        <div class="kfoot" data-foot hidden>
          <button type="button" class="kmore" data-more>Muat lebih banyak</button>
          <p class="kstatus" role="status" aria-live="polite" data-status></p>
        </div>
      </div>
    </div>
  </section>`
}

/* ---------- Section state -> DOM (motion: {type:'switch'} | {type:'more', from} | null) ---------- */
function paint(inst, motion) {
  const root = inst.root
  const list = themesOf(inst.cat, state.empty)
  const total = list.length
  const shown = list.slice(0, Math.min(inst.limit, total))
  const grid = root.querySelector('[data-grid]')
  const foot = root.querySelector('[data-foot]')
  const more = root.querySelector('[data-more]')
  const status = root.querySelector('[data-status]')
  const sr = root.querySelector('[data-srstatus]')

  root.querySelectorAll('[role="tab"]').forEach(tab => {
    const c = tab.dataset.cat
    tab.setAttribute('aria-selected', String(c === inst.cat))
    tab.tabIndex = c === inst.cat ? 0 : -1
    tab.querySelector('[data-count]').textContent = themesOf(c, state.empty).length
  })
  const ind = root.querySelector('.ktab-ind')
  if (ind) ind.style.setProperty('--i', CATS.findIndex(c => c.id === inst.cat))
  root.querySelector('[role="tabpanel"]').setAttribute('aria-labelledby', `kt-${inst.uid}-${inst.cat}`)

  if (state.skeleton) {
    grid.classList.remove('is-leaving')
    grid.style.minHeight = ''
    grid.innerHTML = Array.from({ length: inst.cfg.initial }, skelHTML).join('')
    grid.setAttribute('aria-hidden', 'true')
    grid.setAttribute('aria-busy', 'true')
    foot.hidden = true
    sr.textContent = 'Memuat tema…'
    return
  }
  grid.removeAttribute('aria-hidden')
  grid.removeAttribute('aria-busy')
  sr.textContent = ''
  grid.innerHTML = total ? shown.map(t => cardHTML(t)).join('') : emptyHTML()
  if (motion && total && !isRM()) {
    const from = motion.type === 'more' ? motion.from : 0
    grid.querySelectorAll('.kcard').forEach((c, i) => {
      if (i < from) return
      c.classList.add('is-in')
      c.style.setProperty('--st', Math.min(i - from, 8))
    })
  }
  foot.hidden = total === 0
  if (!total) return
  const remaining = total - shown.length
  more.hidden = remaining <= 0
  more.disabled = inst.loading
  more.setAttribute('aria-busy', String(inst.loading))
  more.innerHTML = inst.loading ? `${svg('loader', 2, 'k-spin')}Memuat…` : 'Muat lebih banyak'
  status.innerHTML = `Menampilkan <b>${shown.length}</b> dari <b>${total}</b> tema`
}

function setCat(inst, cat, focusTab) {
  if (inst.cat === cat) return
  clearTimeout(inst.timer)
  const grid = inst.root.querySelector('[data-grid]')
  const commit = () => {
    const oldH = grid.offsetHeight
    inst.cat = cat
    inst.limit = inst.cfg.initial
    inst.loading = false
    paint(inst, { type: 'switch' })
    if (oldH && !isRM() && !state.skeleton) {
      grid.style.minHeight = ''
      const natural = grid.offsetHeight
      grid.style.minHeight = oldH + 'px'
      requestAnimationFrame(() => {
        grid.style.minHeight = natural + 'px'
        inst.timer = setTimeout(() => { grid.style.minHeight = '' }, 300)
      })
    } else {
      grid.style.minHeight = ''
    }
    const tab = inst.root.querySelector(`[data-cat="${cat}"]`)
    if (focusTab) tab.focus()
  }
  if (isRM() || state.skeleton) return commit()
  grid.classList.add('is-leaving')
  inst.timer = setTimeout(() => { grid.classList.remove('is-leaving'); commit() }, 120)
}

function loadMore(inst) {
  if (inst.loading) return
  const total = themesOf(inst.cat, state.empty).length
  const before = Math.min(inst.limit, total)
  if (before >= total) return
  inst.loading = true
  paint(inst, null)
  const more = inst.root.querySelector('[data-more]')
  inst.timer = setTimeout(() => {
    inst.loading = false
    inst.limit += inst.cfg.step
    paint(inst, { type: 'more', from: before })
    if (more.hidden) {
      const cards = inst.root.querySelectorAll('.kcard')
      const target = cards[before]
      if (target) {
        target.focus({ preventScroll: true })
        target.scrollIntoView({ block: 'nearest', behavior: isRM() ? 'auto' : 'smooth' })
      }
    } else {
      more.focus({ preventScroll: true })
    }
  }, isRM() ? 250 : 450)
}

/* ---------- Bind one interactive section instance ---------- */
function bindInstance(root, uid, mode) {
  const inst = { uid, mode, cfg: CFG[mode], cat: 'aesthetic', limit: CFG[mode].initial, loading: false, root, timer: 0 }
  root.innerHTML = sectionHTML(inst)
  instances.set(uid, inst)
  const tabs = [...root.querySelectorAll('[role="tab"]')]
  root.addEventListener('click', e => {
    const tab = e.target.closest('[role="tab"]')
    if (tab) return setCat(inst, tab.dataset.cat)
    if (e.target.closest('[data-more]')) return loadMore(inst)
    const go = e.target.closest('[data-goto]')
    if (go) { setCat(inst, go.dataset.goto); return root.querySelector(`[data-cat="${go.dataset.goto}"]`).focus() }
    const card = e.target.closest('[data-open]')
    if (card) return openModal(card.dataset.open, card, mode)
    const link = e.target.closest('[data-wf-link]')
    if (link) { e.preventDefault(); toast(`${link.dataset.wfLink} — di produksi berupa tautan biasa, bukan tombol.`) }
  })
  root.querySelector('[role="tablist"]').addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement)
    if (i < 0) return
    let n = -1
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = tabs.length - 1
    if (n < 0) return
    e.preventDefault()
    setCat(inst, tabs[n].dataset.cat, true)
  })
  paint(inst, null)
}

/* ---------- Static modal mocks for frame D ---------- */
function staticMock(frame, mode) {
  const host = document.querySelector(`[data-frame="${frame}"]`)
  if (!host) return
  const t = THEMES[0]
  const inst = { uid: 'st-' + frame, mode, cfg: CFG[mode], cat: 'aesthetic', limit: CFG[mode].initial, loading: false, root: null, timer: 0 }
  const wrap = document.createElement('div')
  wrap.className = 'katalog-root'
  wrap.dataset.mode = mode
  wrap.innerHTML = sectionHTML(inst)
  inst.root = wrap
  paint(inst, null)
  wrap.setAttribute('inert', '')
  wrap.setAttribute('aria-hidden', 'true')
  const sheet = mode === 'mobile'
  host.innerHTML = `<div class="d-static${sheet ? ' is-mobile' : ''}">${wrap.outerHTML}<div class="d-layer${sheet ? ' is-sheet' : ''}" aria-hidden="true"><div class="kmodal is-static${sheet ? ' is-sheet' : ''}">${modalHTML(t)}</div></div></div>`
}

/* ---------- Chrome: toggles, frame scaling, boot ---------- */
/* URL params: ?frame=mobile&w=360 renders ONLY the mobile mock at real width (no scaling);
   &rm=1 / &empty=1 / &skel=1 preselect states (solo preview + responsive tests). */
const Q = new URLSearchParams(location.search)
const SOLO = Q.get('frame') === 'mobile'
function fitFrames() {
  if (document.body.classList.contains('wf-solo')) return
  document.querySelectorAll('.wf-scale').forEach(el => {
    const first = el.firstElementChild
    if (!first) return
    const w = first.offsetWidth || 1
    el.style.width = w + 'px'
    const s = Math.min(1, el.parentElement.clientWidth / w)
    el.style.transform = `scale(${s})`
    el.parentElement.style.height = (el.offsetHeight * s) + 'px'
  })
}
function applyState() {
  instances.forEach(inst => {
    clearTimeout(inst.timer)
    inst.loading = false
    const grid = inst.root.querySelector('[data-grid]')
    grid.classList.remove('is-leaving')
    grid.style.minHeight = ''
    paint(inst, null)
  })
}
function bindToggle(id, fn) {
  const btn = document.getElementById(id)
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    btn.setAttribute('aria-pressed', String(on))
    fn(on)
  })
}

bindToggle('btn-rm', on => { state.rm = on; document.body.classList.toggle('rm', on) })
bindToggle('btn-empty', on => { state.empty = on; applyState() })
bindToggle('btn-skel', on => { state.skeleton = on; applyState() })

if (Q.get('rm') === '1') { state.rm = true; document.body.classList.add('rm'); document.getElementById('btn-rm').setAttribute('aria-pressed', 'true') }
if (Q.get('empty') === '1') state.empty = true
if (Q.get('skel') === '1') state.skeleton = true
if (SOLO) {
  const w = Math.max(280, Math.min(900, parseInt(Q.get('w'), 10) || innerWidth))
  document.body.classList.add('wf-solo')
  const frame = document.querySelector('#sec-c').querySelector('.wf-frame')
  frame.style.width = w + 'px'
  frame.querySelector('.wf-scale').style.width = w + 'px'
}

document.querySelectorAll('.katalog-root[data-mode]').forEach(root => {
  bindInstance(root, root.dataset.uid, root.dataset.mode)
})
staticMock('d-desktop', 'desktop')
staticMock('d-mobile', 'mobile')
document.querySelector('[data-frame="anatomi"]').innerHTML = anatomyHTML()
fitFrames()
requestAnimationFrame(fitFrames)
addEventListener('resize', fitFrames)
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitFrames)
