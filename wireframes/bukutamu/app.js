/* Wireframe "Bukutamu Digital" — render frame A/B/C, tab + akordeon, autoplay 6 dtk, kontrol, URL params.
   Prinsip: keadaan dasar CSS tiap demo = keadaan akhir; animasi CSS berjalan hanya di frame running
   (.is-running). JS hanya menggerakkan [data-cnt], undian [data-dz], dan nama/tautan tamu WhatsApp
   ([data-wa-name]/[data-wa-link]), disinkronkan ke jam autoplay yang sama sehingga jeda/hover/fokus/
   off-screen membekukan semuanya. RM = tanpa autoplay, frame statis. */

const Q = new URLSearchParams(location.search)
const RM_MQ = matchMedia('(prefers-reduced-motion: reduce)')
const state = {
  rm: Q.get('rm') === '1',
  paused: Q.get('pause') === '1',
  solo: Q.get('frame') === 'mobile',
  w: Math.max(280, Math.min(899, parseInt(Q.get('w'), 10) || 390)),
  opt: Q.get('opt') === 'c2' ? 'c2' : 'c1',
}
const isRM = () => state.rm || RM_MQ.matches
const frames = []

/* ---------- Markup ---------- */
function headHTML() {
  return `<header class="bt-head">
    <div><p class="bt-eyebrow">${COPY.eyebrow}</p><h2>${COPY.h2}</h2></div>
    <div><p class="bt-lead">${COPY.lead}</p>
      <div class="bt-ctas"><a class="bt-btn bt-btn-primary" href="/bukutamu">${COPY.cta1}${svg('arrow', 2.2)}</a><a class="bt-btn bt-btn-ghost" href="/#form-lead">${COPY.cta2}</a></div></div>
  </header>`
}
function captionHTML(f, i) {
  return `<div class="bt-cap">
    <div class="bt-cap-main"><p class="bt-cap-eye">${nn(i)} · ${f.tag}</p><h3 class="bt-cap-title">${f.title}</h3><p class="bt-cap-desc">${f.desc}</p></div>
    <div class="bt-cap-side"><span class="bt-avail"><i></i>Tersedia</span><span class="bt-step"><b>${nn(i)}</b> / ${nn(FEATURES.length - 1)}</span></div>
  </div>`
}
function tabBtn(f, i, uid) {
  return `<button type="button" class="bt-tab" role="tab" id="t-${uid}-${i}" aria-selected="false" aria-controls="p-${uid}" tabindex="-1" data-idx="${i}"><span class="bt-num">${nn(i)}</span><span class="bt-ico">${svg(f.icon)}</span><span class="bt-tit">${f.title}</span><span class="bt-prog" aria-hidden="true"><i></i></span></button>`
}
function tabBlock(uid) {
  const tabs = FEATURES.map((f, i) => tabBtn(f, i, uid)).join('')
  return `<div class="bt-layout">
    <div class="bt-tabs" role="tablist" aria-label="Fitur Bukutamu Digital" aria-orientation="vertical">${tabs}</div>
    <div class="bt-panel" role="tabpanel" id="p-${uid}" aria-labelledby="t-${uid}-0" tabindex="0">
      <div class="bt-card"><div class="bt-stage"><div class="bt-viewport" aria-hidden="true"></div></div><div class="bt-cap-slot"></div></div>
    </div>
  </div>`
}
function accItem(f, i, uid) {
  const open = i === 0
  return `<div class="bt-acc-item${open ? ' is-open' : ''}">
    <h3 class="bt-acc-h"><button type="button" class="bt-acc-btn" id="acc-${uid}-${i}" aria-expanded="${open}" aria-controls="accp-${uid}-${i}" data-idx="${i}"><span class="bt-num">${nn(i)}</span><span class="bt-ico">${svg(f.icon)}</span><span class="bt-tit">${f.title}</span><span class="bt-acc-pl">${svg('chevron', 2.2)}</span></button></h3>
    <div class="bt-acc-panel" id="accp-${uid}-${i}" role="region" aria-labelledby="acc-${uid}-${i}"${open ? '' : ' hidden'}>
      <div class="bt-card"><div class="bt-stage"><div class="bt-viewport" aria-hidden="true"></div></div><div class="bt-cap-slot"></div></div>
    </div>
  </div>`
}
function pageHTML(mode) {
  const vw = mode === 'desktop' ? 1440 : mode === 'tablet' ? 1024 : 390
  const ctxP = `<div class="ctx ctx-prev" aria-hidden="true"><span>Sebelumnya — Fitur</span><b>Semua yang tamu butuhkan, dalam satu tautan.</b></div>`
  const ctxN = `<div class="ctx ctx-next" aria-hidden="true"><span>Berikutnya — FAQ</span><b>Pertanyaan yang sering diajukan.</b></div>`
  let body
  if (mode === 'mobile') {
    body = `<section class="bt bt-sec bt-frame bt-c1" data-opt="c1" data-autoplay="1" aria-label="Bukutamu Digital"><div class="bt-in"><p class="bt-alt-label is-pick">Dipilih — C1: chip scroll horizontal + satu demo ber-autoplay</p>${headHTML()}${tabBlock('c1')}</div></section>
    <section class="bt bt-sec bt-frame bt-c2" data-opt="c2" data-autoplay="0" aria-label="Bukutamu Digital — opsi akordeon (tidak dipilih)"><div class="bt-in"><p class="bt-alt-label is-off">Tidak dipilih — C2: akordeon statis, disimpan sebagai pembanding</p><div class="bt-acc">${FEATURES.map((f, i) => accItem(f, i, 'c2')).join('')}</div></div></section>`
  } else {
    body = `<section class="bt bt-sec bt-frame" data-autoplay="1" aria-label="Bukutamu Digital"><div class="bt-in">${headHTML()}${tabBlock(mode === 'desktop' ? 'a' : 'b')}</div></section>`
  }
  return `<div class="page mode-${mode}" style="--vw:${vw}px">${ctxP}${body}${ctxN}</div>`
}

/* ---------- Panel & demo ---------- */
function prepareDemo(f, i) {
  f.key = FEATURES[i].key
  f.counters = [...f.viewport.querySelectorAll('[data-cnt]')].map(el => ({ el, from: +el.dataset.from, to: +el.dataset.to, delay: +el.dataset.delay, dur: +el.dataset.dur }))
  f.dz = f.viewport.querySelector('[data-dz]')
  f.waName = f.viewport.querySelector('[data-wa-name]')
  f.waLink = f.viewport.querySelector('[data-wa-link]')
  f.dzWin = false; f.dzNext = 0; f.dzName = ''
  const can = f.autoplay && !isRM()
  f.counters.forEach(c => { c.el.textContent = can ? String(c.from) : String(c.to) })
  if (f.dz) {
    if (can) { f.dz.classList.remove('is-win'); const n = DZ_NAMES[Math.floor(Math.random() * DZ_NAMES.length)]; f.dzName = n; f.dz.querySelector('.dz-name').textContent = n }
    else { f.dz.classList.add('is-win'); f.dz.querySelector('.dz-name').textContent = f.dz.dataset.winner }
  }
  if (f.waName && can) {
    const k = f.waTurn || 0
    f.waTurn = (k + 1) % WA_GUESTS.length
    const g = WA_GUESTS[k]
    f.waName.textContent = g.name
    f.waLink.textContent = `diamengundang.id/sekar-bima/${g.slug}`
  }
}
function renderPanel(f, i, animate = true) {
  const feat = FEATURES[i]
  f.panel.setAttribute('aria-labelledby', f.tabId(i))
  ;(f.tabs || []).forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; t.classList.toggle('is-active', on) })
  f.viewport.innerHTML = demoHTML(i)
  f.capSlot.innerHTML = captionHTML(feat, i)
  prepareDemo(f, i)
  if (animate && !isRM()) { f.panel.classList.remove('is-in'); void f.panel.offsetWidth; f.panel.classList.add('is-in') }
  else f.panel.classList.remove('is-in')
}

/* ---------- Autoplay per frame ---------- */
function canRun(f) { return f.autoplay && !state.paused && !isRM() && f.inView && !f.hover && !f.focus && !document.hidden }
function select(f, i, auto = false) {
  const n = FEATURES.length
  i = ((i % n) + n) % n
  f.idx = i
  f.elapsed = 0
  f.root.style.setProperty('--p', '0')
  renderPanel(f, i)
  if (auto && f.horizontal) {
    const tab = f.tabs[i], list = f.tablist
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: isRM() ? 'auto' : 'smooth' })
  }
  if (!auto && f.accBtn) openAcc(f, i)
}
function openAcc(f, i) {
  f.accItems.forEach((item, k) => {
    const on = k === i
    item.classList.toggle('is-open', on)
    item.querySelector('.bt-acc-btn').setAttribute('aria-expanded', String(on))
    item.querySelector('.bt-acc-panel').hidden = !on
  })
  f.accIdx = i
  const item = f.accItems[i]
  f.panel = item.querySelector('.bt-acc-panel'); f.viewport = f.panel.querySelector('.bt-viewport'); f.capSlot = f.panel.querySelector('.bt-cap-slot')
  f.tabId = () => `acc-c2-${i}`
  f.tablist = null
  renderPanel(f, i)
  fitFrames()
}
function step(f, dt, now) {
  const on = canRun(f)
  if (on !== f.running) { f.running = on; f.root.classList.toggle('is-running', on) }
  if (!on) return
  f.elapsed += dt
  if (f.elapsed >= TURN) { select(f, f.idx + 1, true); return }
  f.root.style.setProperty('--p', Math.min(1, f.elapsed / TURN).toFixed(4))
  const el = f.elapsed
  for (const c of f.counters) {
    const t = Math.max(0, Math.min(1, (el - c.delay) / c.dur))
    const v = Math.round(c.from + (c.to - c.from) * (1 - Math.pow(1 - t, 3)))
    if (c.el.textContent !== String(v)) c.el.textContent = v
  }
  if (f.dz) {
    if (el < 3400) {
      if (now >= f.dzNext) {
        let n = DZ_NAMES[Math.floor(Math.random() * DZ_NAMES.length)]
        if (n === f.dzName) n = DZ_NAMES[(DZ_NAMES.indexOf(n) + 1) % DZ_NAMES.length]
        f.dzName = n; f.dz.querySelector('.dz-name').textContent = n; f.dzNext = now + 70
      }
    } else if (!f.dzWin) {
      f.dzWin = true; f.dz.querySelector('.dz-name').textContent = f.dz.dataset.winner; f.dz.classList.add('is-win')
    }
  }
}
let last = performance.now()
function loop(now) {
  const dt = Math.min(100, Math.max(0, now - last)); last = now
  frames.forEach(f => { if (f.autoplay) step(f, dt, now) })
  requestAnimationFrame(loop)
}

/* ---------- Bind frame tab / akordeon ---------- */
function bindTabFrame(f) {
  f.tabs = [...f.root.querySelectorAll('.bt-tab')]
  f.tablist = f.root.querySelector('.bt-tabs')
  f.panel = f.root.querySelector('.bt-panel')
  f.viewport = f.panel.querySelector('.bt-viewport')
  f.capSlot = f.panel.querySelector('.bt-cap-slot')
  f.horizontal = f.root.closest('.mode-mobile') !== null
  f.tabId = i => `t-${f.uid}-${i}`
}
function bindAccFrame(f) {
  f.accItems = [...f.root.querySelectorAll('.bt-acc-item')]
  f.idx = 0; f.accIdx = 99
  openAcc(f, 0)
}
function bindSection(f) {
  const { root } = f
  root.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') f.hover = true })
  root.addEventListener('pointerleave', () => { f.hover = false })
  root.addEventListener('focusin', () => { f.focus = true })
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) f.focus = false })
  if (f.accItems) {
    const btns = f.accItems.map(it => it.querySelector('.bt-acc-btn'))
    root.querySelector('.bt-acc').addEventListener('click', e => {
      const b = e.target.closest('.bt-acc-btn'); if (!b) return
      const i = +b.dataset.idx
      openAcc(f, f.accIdx === i ? (i + 1) % FEATURES.length : i)
      btns[i].focus()
    })
    root.querySelector('.bt-acc').addEventListener('keydown', e => {
      const cur = btns.indexOf(document.activeElement)
      if (cur < 0 || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
      e.preventDefault()
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (cur + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length
      btns[n].focus()
    })
  } else {
    f.tablist.addEventListener('click', e => { const t = e.target.closest('.bt-tab'); if (t) select(f, +t.dataset.idx) })
    f.tablist.addEventListener('keydown', e => {
      const cur = f.tabs.indexOf(document.activeElement)
      if (cur < 0) return
      let n = cur
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (cur + 1) % f.tabs.length
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (cur - 1 + f.tabs.length) % f.tabs.length
      else if (e.key === 'Home') n = 0
      else if (e.key === 'End') n = f.tabs.length - 1
      else return
      e.preventDefault(); f.tabs[n].focus(); select(f, n)
    })
  }
}
let IO = null
function initAll() {
  frames.length = 0
  if (IO) IO.disconnect()
  IO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { const f = frames.find(x => x.root === en.target); if (f) f.inView = en.isIntersecting })
  }, { threshold: 0.12 }) : null
  document.querySelectorAll('.bt-frame').forEach(root => {
    const f = { root, uid: root.querySelector('.bt-panel') ? root.querySelector('.bt-panel').id.slice(2) : 'c2', autoplay: root.dataset.autoplay === '1', idx: 0, elapsed: 0, running: false, hover: false, focus: false, inView: !IO, counters: [] }
    if (f.autoplay) bindTabFrame(f); else bindAccFrame(f)
    frames.push(f); bindSection(f)
    if (root.classList.contains('bt-c2')) f.inView = true
    if (f.autoplay) { select(f, 0); if (IO) IO.observe(root) }
  })
}

/* ---------- Frame scaling & ukur tinggi ---------- */
function fitFrames() {
  if (document.body.classList.contains('wf-solo')) return
  document.querySelectorAll('.wf-scale').forEach(el => {
    const inner = el.querySelector('.page, .anat'); if (!inner) return
    const w = inner.offsetWidth || 1
    el.style.width = w + 'px'
    const s = Math.min(1, el.parentElement.clientWidth / w)
    el.style.transform = `scale(${s})`
    el.parentElement.style.height = (el.offsetHeight * s) + 'px'
  })
}
function measureHeights() {
  const box = document.querySelector('[data-heights]'); if (!box) return
  const h = sel => { const el = document.querySelector(sel); return el ? Math.round(el.offsetHeight) : 0 }
  const d = h('[data-frame="desktop"] .bt-sec'), t = h('[data-frame="tablet"] .bt-sec'), c1 = h('[data-frame="mobile"] .bt-c1'), c2 = h('[data-frame="mobile"] .bt-c2')
  box.innerHTML = `<b>Tinggi section terukur (DOM):</b> <span>Desktop 1440 <code>${d} px</code></span><span>Tablet 1024 <code>${t} px</code></span><span>Mobile 390 · C1 <code>${c1} px</code></span><span>Mobile 390 · C2 (tambahan) <code>${c2} px</code></span>`
  document.body.dataset.h = `${d}/${t}/${c1}/${c2}`
}

/* ---------- Render semua frame ---------- */
function render() {
  document.querySelectorAll('[data-frame="desktop"], [data-frame="tablet"], [data-frame="mobile"]').forEach(el => { el.innerHTML = pageHTML(el.dataset.frame) })
  const anat = document.querySelector('[data-frame="anatomi"]'); if (anat) anat.innerHTML = anatomyHTML()
  document.body.classList.toggle('rm', isRM())
  initAll()
  fitFrames()
  requestAnimationFrame(() => { fitFrames(); measureHeights(); fitFrames() })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitFrames(); measureHeights(); fitFrames() })
}
function refreshMotion() {
  document.body.classList.toggle('rm', isRM())
  frames.forEach(f => {
    f.elapsed = 0; f.running = false; f.root.classList.remove('is-running'); f.root.style.setProperty('--p', '0')
    if (f.accItems) { openAcc(f, f.accIdx === 99 ? 0 : f.accIdx) } else select(f, f.idx)
  })
}

/* ---------- Chrome ---------- */
const rmBtn = document.getElementById('btn-rm'), pauseBtn = document.getElementById('btn-pause')
rmBtn.addEventListener('click', () => { state.rm = rmBtn.getAttribute('aria-pressed') !== 'true'; rmBtn.setAttribute('aria-pressed', String(state.rm)); refreshMotion() })
pauseBtn.addEventListener('click', () => {
  state.paused = pauseBtn.getAttribute('aria-pressed') !== 'true'
  pauseBtn.setAttribute('aria-pressed', String(state.paused))
  pauseBtn.textContent = state.paused ? 'Lanjutkan autoplay' : 'Jeda autoplay'
  document.body.classList.toggle('paused', state.paused)
  frames.forEach(f => { if (f.running) { f.running = false; f.root.classList.remove('is-running') } })
})
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.jump
  frames.forEach(f => { if (f.accItems) openAcc(f, i); else select(f, i) })
}))
RM_MQ.addEventListener && RM_MQ.addEventListener('change', refreshMotion)
document.addEventListener('visibilitychange', () => { last = performance.now() })
addEventListener('resize', fitFrames)

if (state.rm) rmBtn.setAttribute('aria-pressed', 'true')
if (state.paused) { document.body.classList.add('paused'); pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Lanjutkan autoplay' }
if (state.solo) {
  document.body.classList.add('wf-solo', 'solo-' + state.opt)
  const frame = document.querySelector('#sec-c .wf-frame')
  frame.style.width = state.w + 'px'
  const apply = () => document.querySelectorAll('#sec-c .page').forEach(p => p.style.setProperty('--vw', state.w + 'px'))
  const orig = render
  render = () => { orig(); apply(); requestAnimationFrame(apply) }
}
render()
requestAnimationFrame(loop)
