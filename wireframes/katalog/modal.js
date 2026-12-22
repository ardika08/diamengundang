/* Modal detail (native <dialog>), open/close motion, checkout sequence (same-tab nav after animation), demo link, toast. */
const dlg = document.getElementById('kmodal')
let lastOpener = null
let playing = false      // overlay visible (sequence running or Thank You held while navigation is pending)
let navigating = false   // navigation already triggered for this run (exactly once)
let playToken = 0        // bumped on every start/cancel; stale promises/timers compare against it
let curCheckout = ''
let navTimer = 0, safetyTimer = 0
const playTimers = []
const isRM = () => document.body.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches
/* Wireframe flag: only the wireframe intercepts checkout/demo and navigates to the local stub checkout-contoh.html.
   `?wireframe=0` = production mode: real `location.assign(checkout_url)` in the same tab after the animation. */
const WIREFRAME = new URLSearchParams(location.search).get('wireframe') !== '0'
const T = { HOLD: 550, RM: 600, SAFETY: 3200, NAV_AT: 2600 }
const CHECKOUT_NOTE = 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk; demo di tab baru.'
const CHECKOUT_NOTE_NO_DEMO = 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk.'

function modalHTML(t) {
  const demo = t.demo ? `<a class="km-demo" href="${t.demo}" target="_blank" rel="noopener noreferrer" data-demo="${t.id}">Lihat Demo ${svg('up-right', 2.2)}</a>` : ''
  return `<span class="km-grab" aria-hidden="true"></span>
  <button type="button" class="km-close" data-close aria-label="Tutup detail tema">${svg('x')}</button>
  <div class="km-cover"><div class="km-art">${coverHTML(t)}</div></div>
  <div class="km-info">
    <div class="km-head">
      <div class="km-thumb"><div class="km-art">${coverHTML(t)}</div></div>
      <div class="km-headtext">
        <p class="km-eyebrow"><span>Kategori · ${catLabel(t.cat)}</span>${t.best ? '<span class="km-badge">Best Seller</span>' : ''}</p>
        <h3 class="km-name" id="km-title">${t.name}</h3>
      </div>
    </div>
    <p class="km-desc">${t.desc}</p>
    <div class="km-feats"><h4>Fitur yang didapat</h4><ul>${t.feats.map(f => `<li>${svg('check', 2.4)}<span>${f}</span></li>`).join('')}</ul></div>
    <div class="km-buy">
      <div class="km-price">
        <div class="km-price-row"><span class="km-now">${rupiah(t.price)}</span><span class="km-off">-${t.off}%</span></div>
        <div class="km-price-sub"><span class="km-was">${rupiah(t.normal)}</span><span class="km-save">Hemat ${rupiah(t.save)}</span></div>
      </div>
      <div class="km-actions">${demo}<a class="km-checkout" href="${t.checkout}" data-checkout="${t.id}">Checkout Sekarang ${svg('right')}</a></div>
      <p class="km-note">${demo ? CHECKOUT_NOTE : CHECKOUT_NOTE_NO_DEMO}</p>
    </div>
  </div>
  <div class="km-play" data-play hidden aria-hidden="true">
    <div class="kp-scene">
      <span class="kp-cart">${svg('cart', 1.8)}</span>
      <span class="kp-bag">${svg('bag', 2)}</span>
      <div class="kp-thanks">
        <strong>Thank You</strong>
        <p class="kp-sub">Mengarahkan ke halaman checkout…</p>
      </div>
    </div>
  </div>`
}

function openModal(id, opener, mode) {
  const t = THEMES.find(x => x.id === id)
  if (!t) return
  cancelPlayback()
  lastOpener = opener
  dlg.innerHTML = modalHTML(t)
  dlg.classList.remove('is-closing', 'is-sheet')
  dlg.classList.toggle('is-sheet', mode === 'mobile' || innerWidth < 768)
  document.documentElement.classList.add('modal-open')
  dlg.showModal()
  dlg.querySelector('.km-info').scrollTop = 0
  dlg.querySelector('.km-close').focus()
}

/* Animated close (<= 200ms) before dialog.close(); close event restores focus + scroll. */
function closeModal(instant) {
  if (!dlg.open || dlg.classList.contains('is-closing')) return
  cancelPlayback()
  if (instant || isRM()) return dlg.close()
  dlg.classList.add('is-closing')
  setTimeout(() => { if (dlg.open) dlg.close() }, dlg.classList.contains('is-sheet') ? 200 : 190)
}

/* ---------- Checkout: same tab, navigation only after the cart sequence ---------- */
function clearPlayTimers() {
  playTimers.forEach(clearTimeout); playTimers.length = 0
  clearTimeout(navTimer); clearTimeout(safetyTimer)
  navTimer = safetyTimer = 0
}

function startCheckout(t) {
  const overlay = dlg.querySelector('[data-play]')
  if (!overlay || playing) return
  playing = true; navigating = false; curCheckout = t.checkout
  const token = ++playToken
  clearPlayTimers()
  const rm = isRM()
  overlay.hidden = false
  overlay.classList.remove('is-done', 'is-rm')
  overlay.classList.toggle('is-rm', rm)
  overlay.setAttribute('aria-hidden', 'true')
  if (rm) { // reduced motion: no animation, static Thank You ~600ms, then navigate
    markDone(token, true)
    playTimers.push(setTimeout(() => goCheckout(token), T.RM))
    return
  }
  /* Sequence end = the last animation (kp-thanks-in, 1680ms delay + 380ms) `finished` promise (resolve only).
     If that promise never resolves or is rejected (background tab / animation cancelled by the browser / lost event),
     the safety timer navigates at ~3.2s. */
  const t0 = performance.now()
  const thanks = document.getAnimations().find(a => a.animationName === 'kp-thanks-in')
  if (thanks) thanks.finished.then(() => {
    if (token !== playToken || !playing || navigating) return
    markDone(token, false)
    clearTimeout(safetyTimer); safetyTimer = 0
    if (!navTimer) navTimer = setTimeout(() => goCheckout(token), Math.max(T.HOLD, T.NAV_AT - (performance.now() - t0)))
  }, () => {})
  safetyTimer = setTimeout(() => {
    if (token !== playToken || !playing || navigating) return
    markDone(token, false)
    goCheckout(token)
  }, T.SAFETY)
}

function markDone(token, rm) {
  if (token !== playToken) return
  const overlay = dlg.querySelector('[data-play]')
  if (!overlay || overlay.hidden || overlay.classList.contains('is-done')) return
  overlay.classList.add('is-done')
  overlay.removeAttribute('aria-hidden')
  toast(rm
    ? 'Reduced motion: tanpa animasi, “Thank You” statis ±600 ms → lanjut ke checkout di tab yang sama.'
    : `Animasi selesai (±2,3 dtk) → “Thank You” ditahan ±0,5 dtk → ${WIREFRAME ? 'pindah ke halaman checkout contoh (wireframe)' : 'location.assign ke checkout di tab yang sama'}.`)
}

/* Guarded by token + navigating: runs at most once per click, never after cancel. */
function goCheckout(token) {
  if (token !== playToken || !playing || navigating) return
  navigating = true
  clearTimeout(navTimer); clearTimeout(safetyTimer); navTimer = safetyTimer = 0
  location.assign(WIREFRAME ? 'checkout-contoh.html?to=' + encodeURIComponent(curCheckout) : curCheckout)
}

/* Esc / X / backdrop: cancel sequence AND pending navigation, restore the modal. */
function cancelPlayback() {
  clearPlayTimers()
  playToken++
  playing = false; navigating = false
  const overlay = dlg.querySelector('[data-play]')
  if (!overlay) return
  overlay.hidden = true
  overlay.classList.remove('is-rm', 'is-done')
  overlay.setAttribute('aria-hidden', 'true')
}

/* ---------- Dialog events ---------- */
dlg.addEventListener('cancel', e => {
  e.preventDefault()
  if (playing) return cancelPlayback() // Esc during sequence/done state cancels + restores modal
  closeModal()
})
dlg.addEventListener('close', () => {
  cancelPlayback()
  dlg.classList.remove('is-closing', 'is-sheet')
  document.documentElement.classList.remove('modal-open')
  const o = lastOpener
  lastOpener = null
  if (o && o.isConnected) o.focus({ preventScroll: true })
})
dlg.addEventListener('click', e => {
  if (e.target === dlg) { if (playing) return cancelPlayback(); return closeModal() }
  if (e.target.closest('[data-close]')) { if (playing) return cancelPlayback(); return closeModal() }
  const demo = e.target.closest('[data-demo]')
  if (demo) {
    const t = THEMES.find(v => v.id === demo.dataset.demo)
    if (WIREFRAME) {
      e.preventDefault() // wireframe only: production opens the new tab normally
      toast(`<b>demo_click</b> (disetujui; tambahkan ke PRD §12 saat implementasi) → GA4 + Meta Pixel · ${t.name} (${catLabel(t.cat)}) · tab baru → <code>${t.demo}</code>`)
    } else {
      toast(`<b>demo_click</b> → tab baru dibuka (produksi): <code>${t.demo}</code>`)
    }
    return
  }
  const a = e.target.closest('[data-checkout]')
  if (a) {
    // Ctrl/Cmd/Shift/Alt/middle-click: untouched normal browser behaviour, no animation, no checkout_click.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault() // plain click / Enter (keyboard activation has button 0): never follow the link natively
    if (playing) return // double click during sequence: no replay, no second event, no second navigation
    const t = THEMES.find(v => v.id === a.dataset.checkout)
    // checkout_click fires ONCE, before the animation (GA4 + Meta Pixel, transport_type: 'beacon').
    if (WIREFRAME) {
      toast(`<b>checkout_click</b> → GA4 + Meta Pixel · ${t.name} (${catLabel(t.cat)}) · value ${t.price} · IDR · dikirim <b>sekali sebelum animasi</b>. Wireframe: URL dummy <code>${t.checkout}</code> tidak dibuka; produksi: <code>location.assign</code> di tab yang sama setelah urutan (±2,7 dtk).`)
    } else {
      toast(`<b>checkout_click</b> → GA4 + Meta Pixel · ${t.name} (${catLabel(t.cat)}) · value ${t.price} · IDR · dikirim <b>sekali sebelum animasi</b>. Produksi: <code>location.assign(${t.checkout})</code> setelah urutan (±2,7 dtk).`)
    }
    startCheckout(t)
  }
})

/* Back/forward cache: returning via Back resets the overlay so the modal/catalog is usable, not a frozen Thank You. */
window.addEventListener('pageshow', e => { if (e.persisted) cancelPlayback() })

/* Anatomy "Putar animasi checkout": opens Garden 001 modal and plays the sequence. */
document.addEventListener('click', e => {
  if (!e.target.closest('[data-replay]')) return
  const t = THEMES[0]
  openModal(t.id, null, innerWidth < 768 ? 'mobile' : 'desktop')
  startCheckout(t)
})

/* ---------- Toast (simulated analytics / links) ---------- */
let toastTimer = 0
function toast(html) {
  const el = document.getElementById('wf-toast')
  el.innerHTML = html
  el.classList.add('is-on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 5200)
}
