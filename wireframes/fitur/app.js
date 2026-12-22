/* Wireframe Section "Fitur Undangan Website" — render Varian A/B, loop mini-UI, kontrol, frame.
   Prinsip motion: hanya transform/opacity; loop mini-UI hanya berjalan saat section terlihat;
   reduced motion / pause = keadaan akhir statis; tanpa JS kelas .js-motion tidak pernah dipasang
   sehingga tile langsung tampil (produksi: markup dirender server/CMS). */

const Q = new URLSearchParams(location.search)
const RM_MQ = matchMedia('(prefers-reduced-motion: reduce)')
const CNT = [4, 6, 10, 12]
const state = {
  variant: Q.get('variant') === 'b' ? 'b' : 'a',
  count: CNT.includes(+Q.get('count')) ? +Q.get('count') : 10,
  rm: Q.get('rm') === '1',
  paused: Q.get('pause') === '1',
  solo: Q.get('frame') === 'mobile',
  w: Math.max(280, Math.min(899, parseInt(Q.get('w'), 10) || 390)),
}
const isRM = () => state.rm || RM_MQ.matches
const feats = () => FEATURES.slice(0, state.count)

/* ---------- Planner bento (12 kolom, desktop/tablet) ----------
   Fitur dengan kunci mini-UI dikenal (maks 3) naik ke slot besar sesuai urutan CMS; sisanya tile ikon.
   Setiap baris selalu berjumlah 12 kolom supaya tidak ada lubang untuk jumlah fitur berapa pun. */
function planBento(list) {
  const L = list.filter(isLarge).slice(0, 3)
  const S = list.filter(f => !L.includes(f))
  const out = []
  const add = (f, c, r, cls = '') => out.push({ f, c, r, cls })
  const packS = arr => {
    let i = 0
    const take = (n, c, cls = '') => { for (let k = 0; k < n; k++) add(arr[i++], c, 1, cls) }
    while (arr.length - i > 4) {
      if (arr.length - i === 5) { take(3, 4); take(2, 6, 'is-wide') } else take(4, 3)
    }
    const rem = arr.length - i
    if (rem === 3) take(3, 4)
    else if (rem === 2) take(2, 6, 'is-wide')
    else if (rem === 1) take(1, 12, 'is-strip')
  }
  if (L.length >= 2) {
    add(L[0], 7, 2); add(L[1], 5, 2)
    if (L.length === 3) {
      if (S.length >= 4) { add(L[2], 6, 2); S.slice(0, 4).forEach(f => add(f, 3, 1)); packS(S.slice(4)) }
      else if (S.length === 3) { add(L[2], 6, 2); add(S[0], 6, 1, 'is-wide'); add(S[1], 3, 1); add(S[2], 3, 1) }
      else if (S.length === 2) { add(L[2], 6, 2); add(S[0], 6, 1, 'is-wide'); add(S[1], 6, 1, 'is-wide') }
      else if (S.length === 1) { add(L[2], 12, 2, 'is-horiz'); add(S[0], 12, 1, 'is-strip') }
      else add(L[2], 12, 2, 'is-horiz')
    } else packS(S)
  } else if (L.length === 1) {
    if (S.length >= 2) { add(L[0], 8, 2); add(S[0], 4, 1); add(S[1], 4, 1); packS(S.slice(2)) }
    else if (S.length === 1) { add(L[0], 8, 2); add(S[0], 4, 2, 'is-tall') }
    else add(L[0], 12, 2, 'is-horiz')
  } else packS(S)
  return out
}

function tileHTML(p, i, mode) {
  const f = p.f
  const large = isLarge(f)
  const mini = large ? MINI[f.key]() : ''
  const cls = `tile ${large ? 'tile-L' : 'tile-S'} ${p.cls}`
  const delay = Math.min(i, 8)
  if (large) return `<li class="${cls}" data-key="${f.key}" style="--c:${p.c};--r:${p.r};--i:${delay}"><div class="t-copy"><span class="t-ico">${svg(f.icon)}</span><h3>${f.title}</h3><p>${f.desc}</p></div>${mini}</li>`
  return `<li class="${cls}" data-key="${f.key}" style="--c:${p.c};--r:${p.r};--i:${delay}"><span class="t-ico">${svg(f.icon)}</span><h3>${f.title}</h3><p>${f.desc}</p></li>`
}

function headHTML() {
  return `<header class="fit-head"><p class="fit-eyebrow">${COPY.eyebrow}</p><h2>${COPY.h2}</h2><p class="fit-lead">${COPY.lead}</p></header>`
}

/* ---------- Varian A — bento asimetris ---------- */
function varA(mode, list) {
  const tiles = mode === 'mobile'
    ? (() => {
        const L = list.filter(isLarge).slice(0, 3), S = list.filter(f => !L.includes(f))
        const rows = L.map((f, i) => ({ f, c: 2, r: 1, cls: '' }))
        let i = 0
        while (S.length - i >= 2) { rows.push({ f: S[i++], c: 1, r: 1, cls: '' }); rows.push({ f: S[i++], c: 1, r: 1, cls: '' }) }
        if (S.length - i === 1) rows.push({ f: S[i++], c: 2, r: 1, cls: 'is-strip' })
        return rows.map((p, k) => tileHTML(p, k, mode)).join('')
      })()
    : planBento(list).map((p, k) => tileHTML(p, k, mode)).join('')
  return `<section class="fit fit-sec fit-a" aria-label="Fitur Undangan Website">
    <div class="fit-in">${headHTML()}<ul class="bento" role="list">${tiles}</ul></div>
  </section>`
}

/* ---------- Varian B — daftar interaktif + pratinjau ponsel / akordeon ---------- */
function phoneHTML(f) {
  return `<div class="phone" aria-hidden="true"><div class="ph-in"><span class="ph-notch"></span>
    <div class="ph-top"><span>Sekar &amp; Bima</span><em>12 · 06 · 2027</em></div>
    <div class="ph-screen">${phonePreview(f.key)}<span class="ph-foot">Contoh tampilan di undangan</span></div>
  </div></div><p class="vb-cap" aria-hidden="true"><b>${f.title}</b> · pratinjau di undangan</p>`
}

function varB(mode, list) {
  if (mode === 'mobile') {
    const items = list.map((f, i) => `<div class="vb-item${i === 0 ? ' is-open' : ''}" style="--i:${Math.min(i, 8)}">
      <h3><button type="button" class="vb-acc-btn" id="vba-${i}" aria-expanded="${i === 0}" aria-controls="vbap-${i}" data-idx="${i}"><span class="vb-num">${String(i + 1).padStart(2, '0')}</span><span class="vb-ico">${svg(f.icon)}</span><span class="vb-title">${f.title}</span><span class="vb-plus">${svg('plus', 2.2)}</span></button></h3>
      <div class="vb-acc-panel" id="vbap-${i}" role="region" aria-labelledby="vba-${i}"${i === 0 ? '' : ' hidden'}><p class="vb-desc">${f.desc}</p><div class="vb-inline" aria-hidden="true">${phonePreview(f.key)}</div></div>
    </div>`).join('')
    return `<section class="fit fit-sec fit-b" aria-label="Fitur Undangan Website"><div class="fit-in">${headHTML()}<div class="vb-acc">${items}</div></div></section>`
  }
  const tabs = list.map((f, i) => `<div class="vb-item${i === 0 ? ' is-active' : ''}" style="--i:${Math.min(i, 8)}"><h3><button type="button" class="vb-tab" role="tab" id="vbt-${i}" aria-selected="${i === 0}" aria-controls="vbp" tabindex="${i === 0 ? 0 : -1}" data-idx="${i}"><span class="vb-num">${String(i + 1).padStart(2, '0')}</span><span class="vb-ico">${svg(f.icon)}</span><span class="vb-tt"><span class="vb-title">${f.title}</span><span class="vb-desc">${f.desc}</span></span><span class="vb-arrow" aria-hidden="true">${svg('arrow', 2)}</span></button></h3></div>`).join('')
  const first = list[0]
  return `<section class="fit fit-sec fit-b" aria-label="Fitur Undangan Website"><div class="fit-in">${headHTML()}
    <div class="vb-wrap">
      <div class="vb-list" role="tablist" aria-label="Daftar fitur undangan" aria-orientation="vertical">${tabs}</div>
      <div class="vb-stage"><div class="vb-panel" role="tabpanel" id="vbp" aria-labelledby="vbt-0" tabindex="0"><p class="sr-only">Pratinjau ${first.title}: ${first.desc}</p>${phoneHTML(first)}</div></div>
    </div></div></section>`
}

function pageHTML(mode, variant, list) {
  const vw = mode === 'desktop' ? 1440 : mode === 'tablet' ? 1024 : 390
  const sec = variant === 'b' ? varB(mode, list) : varA(mode, list)
  return `<div class="page mode-${mode}" style="--vw:${vw}px">
    <div class="ctx ctx-prev" aria-hidden="true"><span>Sebelumnya — Katalog Tema</span><b>Pilih tema undanganmu.</b></div>
    ${sec}
    <div class="ctx ctx-next" aria-hidden="true"><span>Berikutnya — FAQ</span><b>Pertanyaan yang sering diajukan.</b></div>
  </div>`
}

/* ---------- Mini-UI: RSVP & Countdown (JS) + static state ---------- */
function paintRsvp(mini, step, instant) {
  const track = mini.querySelector('[data-track]'), row = track.firstElementChild
  if (!row || !row.offsetHeight) return
  if (instant) track.style.transition = 'none'
  track.style.transform = `translateY(${-step * row.offsetHeight}px)`
  if (instant) { void track.offsetWidth; track.style.transition = '' }
  const cnt = mini.querySelector('[data-count]')
  // Only newly revealed guests who attend raise the count ("Berhalangan" does not).
  const total = 128 + WISHES.slice(3, 3 + step).filter(w => w[4]).length
  if (cnt && cnt.textContent !== String(total)) {
    cnt.textContent = total
    cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump')
  }
  mini.dataset.step = step
}
function paintCd(mini, parts, animate) {
  CD_UNITS.forEach(([k], i) => {
    const el = mini.querySelector(`[data-cd="${k}"]`), v = String(parts[i]).padStart(2, '0')
    if (el.textContent !== v) {
      el.textContent = v
      if (animate && k === 's') { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick') }
    }
  })
}
function paintStatic() {
  document.querySelectorAll('[data-mini="rsvp"]').forEach(m => { if (m.offsetParent) paintRsvp(m, 2, true) })
  const parts = cdParts(Date.now())
  document.querySelectorAll('[data-mini="countdown"]').forEach(m => { if (m.offsetParent) paintCd(m, parts, false) })
}

/* Loop global: hanya jalan saat section terlihat, tidak paused, tidak reduced motion. */
setInterval(() => {
  if (isRM() || state.paused) return
  const parts = cdParts(Date.now())
  document.querySelectorAll('.fit-sec.in-view [data-mini="countdown"]').forEach(m => { if (m.offsetParent) paintCd(m, parts, true) })
}, 1000)
setInterval(() => {
  if (isRM() || state.paused) return
  document.querySelectorAll('.fit-sec.in-view [data-mini="rsvp"]').forEach(m => {
    if (m.offsetParent) paintRsvp(m, (Number(m.dataset.step || 0) + 1) % 3, false)
  })
}, 3400)

/* QR: ganti nama tamu tepat saat loop mengulang (kartu hasil sedang tak terlihat). */
document.addEventListener('animationiteration', e => {
  if (e.animationName !== 'f-qs-guest') return
  const m = e.target.closest('[data-mini="qr"]'), n = (Number(m.dataset.guest) + 1) % GUESTS.length
  m.dataset.guest = n
  ;['ini', 'name', 'time'].forEach((k, i) => { m.querySelector(`[data-${k}]`).textContent = GUESTS[n][i] })
})

/* ---------- Varian B: tabs (desktop/tablet) + akordeon (mobile) ---------- */
function selectTab(sec, idx) {
  const list = feats(), f = list[idx]
  if (!f) return
  sec.querySelectorAll('.vb-tab').forEach((b, i) => {
    const on = i === idx
    b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1
    b.closest('.vb-item').classList.toggle('is-active', on)
  })
  const panel = sec.querySelector('.vb-panel')
  panel.setAttribute('aria-labelledby', `vbt-${idx}`)
  panel.innerHTML = `<p class="sr-only">Pratinjau ${f.title}: ${f.desc}</p>${phoneHTML(f)}`
  if (isRM()) paintStatic()
  fitFrames()
}

function bindSection(sec) {
  const list = sec.querySelector('.vb-list')
  if (list) {
    list.addEventListener('click', e => {
      const tab = e.target.closest('.vb-tab'); if (tab) selectTab(sec, +tab.dataset.idx)
    })
    list.addEventListener('keydown', e => {
      const tabs = [...list.querySelectorAll('.vb-tab')], cur = tabs.indexOf(document.activeElement)
      if (cur < 0) return
      let n = cur
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (cur + 1) % tabs.length
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (cur - 1 + tabs.length) % tabs.length
      else if (e.key === 'Home') n = 0
      else if (e.key === 'End') n = tabs.length - 1
      else return
      e.preventDefault(); tabs[n].focus(); selectTab(sec, n)
    })
  }
  const acc = sec.querySelector('.vb-acc')
  if (acc) {
    const btns = [...acc.querySelectorAll('.vb-acc-btn')]
    const toggle = (btn, force) => {
      const open = force !== undefined ? force : btn.getAttribute('aria-expanded') !== 'true'
      btns.forEach(b => {
        const on = b === btn && open
        b.setAttribute('aria-expanded', String(on))
        b.closest('.vb-item').classList.toggle('is-open', on)
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on
      })
      if (isRM()) paintStatic()
      fitFrames()
    }
    acc.addEventListener('click', e => { const b = e.target.closest('.vb-acc-btn'); if (b) toggle(b) })
    acc.addEventListener('keydown', e => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
      const cur = btns.indexOf(document.activeElement); if (cur < 0) return
      e.preventDefault()
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (cur + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length
      btns[n].focus()
    })
  }
}

/* ---------- Render, observer masuk viewport, fit frames, kontrol ---------- */
let IO = null
function bindAll() {
  if (IO) IO.disconnect()
  IO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => {
      const sec = en.target
      sec._vis = en.isIntersecting
      sec.classList.toggle('in-view', en.isIntersecting)
      if (en.isIntersecting) sec.classList.add('in')
    })
  }, { threshold: 0.06 }) : null
  document.querySelectorAll('.fit-sec').forEach(sec => {
    bindSection(sec)
    if (IO) IO.observe(sec); else { sec._vis = true; sec.classList.add('in', 'in-view') }
  })
}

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
  const get = m => { const el = document.querySelector(`[data-frame="${m}"] .fit`); return el ? Math.round(el.offsetHeight) : 0 }
  const v = state.variant === 'b' ? 'B' : 'A'
  box.innerHTML = `<b>Varian ${v} · ${state.count} fitur · tinggi section terukur:</b> <span>Desktop <code>${get('desktop')} px</code></span><span>Tablet <code>${get('tablet')} px</code></span><span>Mobile <code>${get('mobile')} px</code></span>`
}

function render() {
  const list = feats()
  document.querySelectorAll('[data-frame="desktop"], [data-frame="tablet"], [data-frame="mobile"]').forEach(el => {
    el.innerHTML = pageHTML(el.dataset.frame, state.variant, list)
  })
  document.querySelector('[data-frame="anatomi"]').innerHTML = anatomyHTML(list, state)
  document.body.classList.toggle('js-motion', !isRM())
  bindAll()
  if (isRM()) paintStatic()
  fitFrames()
  requestAnimationFrame(() => { fitFrames(); measureHeights(); fitFrames() })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitFrames(); measureHeights(); fitFrames() })
}

/* Chrome */
document.querySelectorAll('[data-variant]').forEach(b => b.addEventListener('click', () => {
  state.variant = b.dataset.variant
  document.querySelectorAll('[data-variant]').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
  render()
}))
document.querySelectorAll('[data-count]').forEach(b => b.addEventListener('click', () => {
  state.count = +b.dataset.count
  document.querySelectorAll('[data-count]').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
  render()
}))
const rmBtn = document.getElementById('btn-rm')
rmBtn.addEventListener('click', () => {
  state.rm = rmBtn.getAttribute('aria-pressed') !== 'true'
  rmBtn.setAttribute('aria-pressed', String(state.rm))
  document.body.classList.toggle('rm', state.rm)
  document.body.classList.toggle('js-motion', !isRM())
  if (isRM()) paintStatic()
  else document.querySelectorAll('.fit-sec').forEach(s => { if (s._vis) s.classList.add('in') })
})
const pauseBtn = document.getElementById('btn-pause')
pauseBtn.addEventListener('click', () => {
  state.paused = pauseBtn.getAttribute('aria-pressed') !== 'true'
  pauseBtn.setAttribute('aria-pressed', String(state.paused))
  document.body.classList.toggle('paused', state.paused)
})
RM_MQ.addEventListener && RM_MQ.addEventListener('change', () => {
  document.body.classList.toggle('js-motion', !isRM())
  if (isRM()) paintStatic()
  else document.querySelectorAll('.fit-sec').forEach(s => { if (s._vis) s.classList.add('in') })
})

/* URL params: ?variant=a|b &count=4|6|10|12 &rm=1 &pause=1 &frame=mobile&w=360 (solo, tanpa skala) */
if (state.rm) { document.body.classList.add('rm'); rmBtn.setAttribute('aria-pressed', 'true') }
if (state.paused) { document.body.classList.add('paused'); pauseBtn.setAttribute('aria-pressed', 'true') }
document.querySelectorAll('[data-variant]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.variant === state.variant)))
document.querySelectorAll('[data-count]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.count === state.count)))
if (state.solo) {
  document.body.classList.add('wf-solo')
  const frame = document.querySelector('#sec-c .wf-frame'), scale = frame.querySelector('.wf-scale')
  frame.style.width = state.w + 'px'; scale.style.width = state.w + 'px'
  const apply = () => { const page = scale.querySelector('.page'); if (page) page.style.setProperty('--vw', state.w + 'px') }
  const orig = render
  render = () => { orig(); apply(); requestAnimationFrame(apply) }
}
addEventListener('resize', fitFrames)
render()
