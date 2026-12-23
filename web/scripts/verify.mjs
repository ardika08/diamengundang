import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { verifyBooking } from './verify-booking.mjs'
import { verifyBukutamu } from './verify-bukutamu.mjs'

const URL = 'http://127.0.0.1:5174'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage()
// The booking slot popup (>=30% scroll on /) would interrupt unrelated landing checks; it has its own block at the end.
const POPUP_OFF = () => { window.__DM_BOOKING_POPUP__ = 'off' }
await page.addInitScript(POPUP_OFF)
const errors = []
const failures = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', msg => {
  if (msg.type() !== 'error') return
  if ((msg.location().url || '').endsWith('/favicon.ico')) return
  errors.push(`console: ${msg.text()}`)
})
// Instagram embed.js must never be requested during page load or these checks (only on a play click).
const instagramRequests = []
page.on('request', req => { if (/instagram\.com|embed\.js/i.test(req.url())) instagramRequests.push(req.url()) })
// The browser must never call Google directly for #ulasan (Places API stays behind the Laravel proxy).
const googleRequests = []
page.on('request', req => { if (/googleapis|google\.com\/maps|maps\.app\.goo\.gl|gstatic|googleusercontent/i.test(req.url())) googleRequests.push(req.url()) })
await mkdir('verification', { recursive: true })

// Wait for finite (non-infinite, non-scroll-driven) animations and images to settle.
const settle = () => page.evaluate(async () => {
  await document.fonts.ready
  // Lazy off-screen images (e.g. below-the-fold avatars) may never start loading; decode() on them never settles.
  await Promise.all([...document.images].filter(img => img.loading !== 'lazy' || img.complete).map(img => img.decode().catch(() => {})))
  const finite = document.getAnimations().filter(a => {
    if (a.timeline && a.timeline !== document.timeline) return false // scroll-driven
    // Paused animations (e.g. Bukutamu demos gated off-screen/focus) never resolve `finished`.
    return a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity
  })
  await Promise.race([
    Promise.all(finite.map(a => a.finished.catch(() => {}))),
    new Promise(resolve => setTimeout(resolve, 4000)),
  ])
})

// Testimoni desktop (≥1280): cards inside the track's visible box at scroll 0 and at max scroll.
// Desktop shows exactly 3 full cards with no partial 4th at either end; last card flushes to the track's right edge.
const measureTstSnap = () => page.evaluate(async () => {
  const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const track = document.querySelector('#testimoni .tst-track')
  if (!track) return null
  const snap = () => {
    const tr = track.getBoundingClientRect()
    const rects = [...track.children].map(c => c.getBoundingClientRect())
    const vis = rects.map(r => {
      const v = Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left))
      return { v, full: r.left >= tr.left - 0.5 && r.right <= tr.right + 0.5 }
    })
    const fullRects = rects.filter((r, i) => vis[i].full)
    const first = fullRects[0]
    const last = fullRects[fullRects.length - 1]
    return {
      sl: +track.scrollLeft.toFixed(2),
      max: +(track.scrollWidth - track.clientWidth).toFixed(2),
      full: fullRects.length,
      visible: vis.filter(x => x.v > 0.5).length,
      partialPx: +vis.reduce((s, x) => s + (x.full ? 0 : x.v), 0).toFixed(2),
      leftGap: first ? +(first.left - tr.left).toFixed(2) : null,
      rightGap: last ? +(tr.right - last.right).toFixed(2) : null,
    }
  }
  track.style.scrollBehavior = 'auto'
  await frame()
  const start = snap()
  track.scrollLeft = track.scrollWidth - track.clientWidth
  await frame()
  const end = snap()
  track.scrollLeft = 0
  await frame()
  return { start, end }
})
const checkDesktopTst = (label, s) => {
  if (!s) { failures.push(`${label}: testimoni track missing for snap probe`); return }
  if (s.full !== 3) failures.push(`${label}: expected exactly 3 full testimoni cards, got ${s.full}`)
  if (s.visible !== 3) failures.push(`${label}: expected 3 visible testimoni cards (no partial 4th), got ${s.visible}`)
  if (s.partialPx > 0.5) failures.push(`${label}: partial testimoni card visible (${s.partialPx}px)`)
  if (Math.abs(s.leftGap - 8) > 1) failures.push(`${label}: first card inset ${s.leftGap}px (expected 8)`)
  if (Math.abs(s.rightGap) > 1) failures.push(`${label}: last card right gap ${s.rightGap}px (expected 0, flush with content edge)`)
}

// Hero layout checks: overflow, single-line labels, no collisions with key content.
// Ambient motion (drift, phone float, pill flash, entrance) is neutralized so base geometry is
// measured deterministically, then a worst-case sweep is applied on top.
const results = []
const labelExpect = { 1920: 6, 1600: 6, 1440: 6, 1280: 6, 1024: 4, 900: 4, 768: 0, 390: 0, 320: 0 }
const LABEL_SWEEP = { x: 0, y: 8 } // drift ±8 (y); labels have no pointer parallax
const IMAGE_SWEEP = { x: 0, y: 3 } // hub phone float ±3 (y); the card itself is static
const SR_TEXT = 'Undangan dikirim lewat WhatsApp; RSVP, hadiah, dan check-in tamu tercatat otomatis.'
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await settle()
  await page.screenshot({ path: `verification/${width}.png`, fullPage: false })
  const report = await page.evaluate(({ lx, ly, dy, ix, iy, srText }) => {
    const textRects = el => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()] }
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    const hero = document.querySelector('.hero')
    hero.style.setProperty('--mx', '0')
    hero.style.setProperty('--my', '0')
    document.querySelectorAll('.floating-feature, .floating-feature-inner, .hub-slot, .hub-phone, .hub-pill, .hub-status, .hub-breath').forEach(el => { el.style.animation = 'none' })
    const hubSlot = document.querySelector('.hub-slot')
    const hubStage = document.querySelector('.hub-stage')
    const hubImg = document.querySelector('.hub-phone')
    const card = document.querySelector('.hub-card').getBoundingClientRect()
    // Card target = union(card, crop marks) + 8px. Every pill and the phone photo sit inside the card.
    const cardBox = { left: card.left, top: card.top, right: card.right, bottom: card.bottom }
    for (const crop of document.querySelectorAll('.hub-crop')) {
      const c = crop.getBoundingClientRect()
      cardBox.left = Math.min(cardBox.left, c.left); cardBox.right = Math.max(cardBox.right, c.right)
      cardBox.top = Math.min(cardBox.top, c.top); cardBox.bottom = Math.max(cardBox.bottom, c.bottom)
    }
    const cardTarget = new DOMRect(cardBox.left - 8, cardBox.top - 8, cardBox.right - cardBox.left + 16, cardBox.bottom - cardBox.top + 16)
    const imgBase = hubImg.getBoundingClientRect()
    const phoneTarget = new DOMRect(imgBase.left - ix, imgBase.top - iy, imgBase.width + ix * 2, imgBase.height + iy * 2)
    const headingRects = [...document.querySelectorAll('.hero h1 span')].flatMap(el => textRects(el).map(r => [el, r]))
    const targets = [
      ...headingRects.map(([, r]) => ['heading', r]),
      ...textRects(document.querySelector('.hero-description')).map(r => ['description', r]),
      ...[...document.querySelectorAll('.hero-actions .button')].map(el => ['cta', el.getBoundingClientRect()]),
      ['diagram card', cardTarget],
      ['diagram image', phoneTarget],
      ...[...document.querySelectorAll('.hub-pill')].map(el => [`pill "${el.querySelector('.hub-pill-title').textContent}"`, el.getBoundingClientRect()]),
    ]
    const issues = []
    // Effective opacity of the diagram wrapper at scroll 0 (no ancestor, including a scroll-driven layer, may hide it).
    let diagramOpacity = 1
    for (let n = hubSlot; n && n !== document.body; n = n.parentElement) diagramOpacity *= parseFloat(getComputedStyle(n).opacity)
    if (diagramOpacity < 0.99) issues.push(`diagram: effective opacity ${diagramOpacity.toFixed(2)}`)
    // The wrapper must reserve exactly the scaled height of the design-px stage (no CLS).
    const slotRect = hubSlot.getBoundingClientRect()
    const stageRect = hubStage.getBoundingClientRect()
    if (Math.abs(slotRect.height - stageRect.height) > 1) issues.push(`diagram: slot height ${slotRect.height.toFixed(1)} != scaled card ${stageRect.height.toFixed(1)}`)
    if (Math.abs(slotRect.width - stageRect.width) > 1) issues.push(`diagram: slot width ${slotRect.width.toFixed(1)} != scaled card ${stageRect.width.toFixed(1)}`)
    // Decorative, summarized for screen readers, not focusable, image actually loaded.
    if (hubSlot.getAttribute('aria-hidden') !== 'true') issues.push('diagram: missing aria-hidden')
    if (![...document.querySelectorAll('.hero .sr-only')].some(el => el.textContent.trim() === srText)) issues.push('diagram: sr-only summary missing')
    if (hubSlot.querySelector('a, button, input, select, textarea, [tabindex]')) issues.push('diagram: focusable content inside')
    if (!hubImg.complete || hubImg.naturalWidth === 0) issues.push('diagram: photo not loaded')
    const dots = document.querySelectorAll('.hub-dot').length
    if (dots !== 8) issues.push(`diagram: expected 8 dots, got ${dots}`)
    const heroBox = hero.getBoundingClientRect()
    const labels = [...document.querySelectorAll('.floating-feature')].filter(el => getComputedStyle(el).display !== 'none')
    // Each heading line must be one line, not clipped by its nowrap/overflow wrapper, and inside the copy column.
    const copyBox = document.querySelector('.hero-copy').getBoundingClientRect()
    // nowrap lines would silently widen the 45fr column instead of wrapping; the 45/55 split must hold.
    if (innerWidth >= 900) {
      const visualBox = document.querySelector('.hero-visual').getBoundingClientRect()
      const share = copyBox.width / (copyBox.width + visualBox.width)
      if (share > 0.455) issues.push(`copy column widened to ${(share * 100).toFixed(1)}% (heading too wide)`)
    }
    document.querySelectorAll('.hero-line').forEach((line, i) => {
      const inner = line.querySelector('.hero-line-inner')
      const tops = textRects(inner).map(r => r.top)
      if (Math.max(...tops) - Math.min(...tops) > parseFloat(getComputedStyle(inner).fontSize) * 0.5) issues.push(`heading line ${i + 1}: wraps`)
      if (inner.scrollWidth > line.clientWidth + 1) issues.push(`heading line ${i + 1}: clipped (${inner.scrollWidth} > ${line.clientWidth})`)
      const textRight = Math.max(...textRects(inner).map(r => r.right))
      if (textRight > copyBox.right + 1) issues.push(`heading line ${i + 1}: exceeds copy column (${Math.round(textRight)} > ${Math.round(copyBox.right)})`)
    })
    const rects = labels.map(el => {
      const base = el.getBoundingClientRect()
      const sweep = new DOMRect(base.left - lx, base.top - ly, base.width + lx * 2, base.height + ly * 2)
      // Labels share no pointer parallax, so label-vs-label is drift-only (±dy vertical).
      const pair = new DOMRect(base.left, base.top - dy, base.width, base.height + dy * 2)
      return [el.textContent.trim(), sweep, pair, el, base]
    })
    for (const [name, sweep, , el, base] of rects) {
      if (base.height > 40) issues.push(`${name}: wraps (h=${base.height.toFixed(0)})`)
      if (getComputedStyle(el).opacity !== '0.85') issues.push(`${name}: opacity ${getComputedStyle(el).opacity}`)
      // Effective visibility: no ancestor (e.g. a scroll-driven layer) may fade the label at scroll 0.
      let eff = 1
      for (let n = el; n && n !== document.body; n = n.parentElement) eff *= parseFloat(getComputedStyle(n).opacity)
      if (Math.abs(eff - 0.85) > 0.01) issues.push(`${name}: effective opacity ${eff.toFixed(2)}`)
      if (sweep.left < heroBox.left || sweep.right > Math.min(heroBox.right, innerWidth) || sweep.top < heroBox.top || sweep.bottom > heroBox.bottom) issues.push(`${name}: clipped`)
      for (const [t, tr] of targets) if (hit(sweep, tr)) issues.push(`${name} overlaps ${t}`)
      // Labels must read as separate from the headline: at least 28px edge gap to any heading text line.
      for (const [, hr] of headingRects) {
        const gap = Math.max(Math.max(hr.left - sweep.right, sweep.left - hr.right), Math.max(hr.top - sweep.bottom, sweep.top - hr.bottom))
        if (gap < 28) issues.push(`${name}: ${Math.max(0, gap).toFixed(0)}px from heading text (< 28px)`)
      }
    }
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) if (hit(rects[i][2], rects[j][2])) issues.push(`${rects[i][0]} overlaps ${rects[j][0]}`)
    // Testimoni section: anchor, card count, bleeding track, h2 line count, card metrics, no dead play controls.
    const tst = document.querySelector('#testimoni')
    let tstReport = { present: false }
    if (tst) {
      const track = tst.querySelector('.tst-track')
      const cards = [...tst.querySelectorAll('.tst-card')]
      const h2 = document.getElementById('testimoni-title')
      const range = document.createRange(); range.selectNodeContents(h2)
      const h2Lines = new Set([...range.getClientRects()].map(r => Math.round(r.top))).size
      const tr = track ? track.getBoundingClientRect() : null
      const rects = cards.map(c => c.getBoundingClientRect())
      const vis = tr ? rects.map(r => ({ v: Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)), full: r.left >= tr.left - 0.5 && r.right <= tr.right + 0.5 })) : []
      const full = vis.filter(x => x.full).length
      const visibleCards = vis.filter(x => x.v > 0.5).length
      const partialPx = +vis.reduce((s, x) => s + (x.full ? 0 : x.v), 0).toFixed(2)
      const peek = tr && full < rects.length ? Math.max(0, Math.round(tr.right - rects[full].left)) : 0
      const navContainer = document.querySelector('.site-header .container')
      const navPad = navContainer ? parseFloat(getComputedStyle(navContainer).paddingRight) || 0 : 0
      const allIds = [...document.querySelectorAll('[id]')].map(e => e.id)
      tstReport = {
        present: true,
        tabIndex: tst.tabIndex,
        labelledby: tst.getAttribute('aria-labelledby'),
        background: getComputedStyle(tst).backgroundColor,
        cards: cards.length,
        playControls: tst.querySelectorAll('.tst-card button, .tst-play').length,
        carouselRole: tst.querySelector('.tst-carousel')?.getAttribute('aria-roledescription') ?? null,
        carouselLabel: tst.querySelector('.tst-carousel')?.getAttribute('aria-label') ?? null,
        slidesOk: cards.length > 0 && cards.every(c => c.tabIndex === 0 && c.getAttribute('role') === 'group' && c.getAttribute('aria-roledescription') === 'slide'),
        h2Lines,
        h2Size: parseFloat(getComputedStyle(h2).fontSize),
        cardW: rects[0] ? +rects[0].width.toFixed(2) : 0,
        aspect: rects[0] ? +(rects[0].height / rects[0].width).toFixed(4) : 0,
        trackWidth: tr ? +tr.width.toFixed(2) : 0,
        // Overlay text must fit inside smaller fluid cards: chip + Reel tag inside the card, no poster-top overflow.
        overlayOk: cards.length > 0 && cards.every(card => {
          const cr = card.getBoundingClientRect()
          const top = card.querySelector('.poster-top')
          if (!top || top.scrollWidth > top.clientWidth + 1) return false
          return [...card.querySelectorAll('.chip-handle, .chip-reel')].every(el => {
            const r = el.getBoundingClientRect()
            return r.left >= cr.left - 0.5 && r.right <= cr.right + 0.5
          })
        }),
        trackRight: tr ? Math.round(tr.right) : -1,
        // Outer right edge of the 1440px page container box and its content edge (container right − pad-x, same x as navbar CTA).
        containerRight: navContainer ? Math.round(navContainer.getBoundingClientRect().right) : 0,
        contentRight: navContainer ? Math.round(navContainer.getBoundingClientRect().right - navPad) : 0,
        trackOverflowX: track ? getComputedStyle(track).overflowX : null,
        full, visibleCards, partialPx, peek,
        duplicateIds: allIds.filter((id, i) => allIds.indexOf(id) !== i),
      }
    }
    return { viewport: innerWidth, clientWidth: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, labels: labels.length, preset: hubSlot.dataset.preset, dots, heroHeight: Math.round(heroBox.height), issues, tst: tstReport }
  }, { lx: LABEL_SWEEP.x, ly: LABEL_SWEEP.y, dy: 8, ix: IMAGE_SWEEP.x, iy: IMAGE_SWEEP.y, srText: SR_TEXT })
  const tstSnap = width >= 1280 ? await measureTstSnap() : null
  if (report.scroll > width) failures.push(`${width}: horizontal overflow ${report.scroll}`)
  if (!report.tst.present) failures.push(`${width}: #testimoni missing`)
  else {
    const t = report.tst
    if (t.tabIndex !== -1) failures.push(`${width}: #testimoni tabIndex ${t.tabIndex} (expected -1)`)
    if (t.labelledby !== 'testimoni-title') failures.push(`${width}: #testimoni aria-labelledby ${t.labelledby}`)
    if (t.background !== 'rgb(248, 250, 252)') failures.push(`${width}: #testimoni background ${t.background} (expected #F8FAFC)`)
    if (t.cards < 1 || t.cards > 6) failures.push(`${width}: #testimoni has ${t.cards} cards (expected 1..6)`)
    if (t.playControls !== 0) failures.push(`${width}: placeholder testimonials rendered ${t.playControls} play control(s)`)
    if (t.carouselRole !== 'carousel' || !t.carouselLabel) failures.push(`${width}: testimoni carousel region not labelled`)
    if (!t.slidesOk) failures.push(`${width}: testimoni cards not focusable slide groups`)
    if (t.duplicateIds.length) failures.push(`${width}: duplicate ids (${t.duplicateIds.join(', ')})`)
    // Container outer box = min(clientWidth, centered 1440px box). Desktop ≥1280: track ends at the CONTENT right edge
    // (container right − pad-x); tablet/mobile (<1280) keep the right bleed to the container outer edge.
    const containerRight = Math.min(report.clientWidth, (report.clientWidth + 1440) / 2)
    if (Math.abs(t.containerRight - containerRight) > 1) failures.push(`${width}: navbar container right ${t.containerRight} != expected ${Math.round(containerRight)}`)
    if (width >= 1280) {
      if (Math.abs(t.contentRight - (t.containerRight - 64)) > 1) failures.push(`${width}: navbar content right ${t.contentRight} != container right ${t.containerRight} - 64`)
      if (Math.abs(t.trackRight - t.contentRight) > 1) failures.push(`${width}: testimoni track right edge ${t.trackRight} != content right edge ${t.contentRight}`)
    } else if (Math.abs(t.trackRight - containerRight) > 1) failures.push(`${width}: testimoni track right edge ${t.trackRight} != container edge ${Math.round(containerRight)}`)
    if (t.trackRight > report.clientWidth + 1) failures.push(`${width}: testimoni track right edge ${t.trackRight} exceeds clientWidth ${report.clientWidth}`)
    if (t.trackOverflowX === 'visible') failures.push(`${width}: testimoni track clips at its right edge (overflow-x visible)`)
    // Desktop ≥1280: 3 cards + 2 × 20px gap fill the track column exactly → card = (track border width − 8px negative margin − 40px) / 3.
    // Tablet: fixed 250px; mobile: clamp(248px, 72vw, 280px).
    const wantCard = width >= 1280 ? (t.trackWidth - 48) / 3 : width >= 900 ? 250 : Math.min(280, Math.max(248, width * 0.72))
    if (Math.abs(t.cardW - wantCard) > 1) failures.push(`${width}: testimoni card width ${t.cardW}, expected ${wantCard.toFixed(1)}`)
    if (Math.abs(t.aspect - 16 / 9) > 0.01) failures.push(`${width}: testimoni card aspect ${t.aspect}, expected 16/9`)
    if (!t.overlayOk) failures.push(`${width}: testimoni card overlay text (chip/Reel) overflows the card`)
    if ([1280, 1440, 1600, 1920].includes(width)) {
      if (t.h2Lines > 4) failures.push(`${width}: testimoni h2 wraps to ${t.h2Lines} lines (max 4)`)
      if (Math.abs(t.h2Size - 44) > 0.5) failures.push(`${width}: testimoni h2 size ${t.h2Size}, expected 44`)
    }
    if (width >= 1280) {
      // Exactly 3 full cards, no partial 4th at scroll 0 or at max scroll; snap points land on card starts; last snap = max scroll.
      if (t.full !== 3) failures.push(`${width}: expected exactly 3 full testimoni cards, got ${t.full}`)
      if (t.visibleCards !== 3) failures.push(`${width}: expected 3 visible testimoni cards at scroll 0, got ${t.visibleCards}`)
      if (t.partialPx > 0.5) failures.push(`${width}: partial testimoni card visible at scroll 0 (${t.partialPx}px)`)
      if (t.peek !== 0) failures.push(`${width}: testimoni peek ${t.peek}px (expected 0 on desktop)`)
      checkDesktopTst(`${width} @start`, tstSnap?.start)
      checkDesktopTst(`${width} @end`, tstSnap?.end)
      if (tstSnap) {
        if (Math.abs(tstSnap.start.sl) > 1) failures.push(`${width}: testimoni start scrollLeft ${tstSnap.start.sl}`)
        if (Math.abs(tstSnap.end.sl - tstSnap.end.max) > 1) failures.push(`${width}: testimoni end scrollLeft ${tstSnap.end.sl} != max ${tstSnap.end.max}`)
        // 6 cards / 3 per view = 4 snap positions (3 strides); last snap is exactly max scroll.
        const wantMax = 3 * (t.cardW + 20)
        if (Math.abs(tstSnap.end.max - wantMax) > 1) failures.push(`${width}: testimoni max scroll ${tstSnap.end.max} != 3 strides ${wantMax.toFixed(1)}`)
      }
    } else if (t.peek < 16) failures.push(`${width}: next testimoni card peek only ${t.peek}px`)
  }
  if (report.labels !== labelExpect[width]) failures.push(`${width}: expected ${labelExpect[width]} labels, got ${report.labels}`)
  if (report.preset !== (width >= 900 ? 'desktop' : 'compact')) failures.push(`${width}: expected ${width >= 900 ? 'desktop' : 'compact'} diagram, got ${report.preset}`)
  for (const issue of report.issues) failures.push(`${width}: ${issue}`)
  results.push({ width, ...report })
}

// Extra desktop widths not in the 9-width hero loop (1366/1400/2000/2560): same desktop rule —
// track ends at the content right edge, exactly 3 full cards, zero partial 4th at scroll 0 and max scroll.
const tstWideResults = []
for (const [width, height] of [[1366, 768], [1400, 900], [2000, 1000], [2560, 1300]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await settle()
  const t = await page.evaluate(() => {
    const root = document.documentElement
    const cw = root.clientWidth
    const sec = document.querySelector('#testimoni')
    if (!sec) return { present: false }
    const track = sec.querySelector('.tst-track')
    const cards = [...track.children]
    const tr = track.getBoundingClientRect()
    const rects = cards.map(c => c.getBoundingClientRect())
    const vis = rects.map(r => ({ v: Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)), full: r.left >= tr.left - 0.5 && r.right <= tr.right + 0.5 }))
    const full = vis.filter(x => x.full).length
    const visibleCards = vis.filter(x => x.v > 0.5).length
    const partialPx = +vis.reduce((s, x) => s + (x.full ? 0 : x.v), 0).toFixed(2)
    const peek = full < rects.length ? Math.max(0, Math.round(tr.right - rects[full].left)) : 0
    const container = document.querySelector('.site-header .container')
    const navPad = container ? parseFloat(getComputedStyle(container).paddingRight) || 0 : 0
    return {
      present: true,
      clientWidth: cw,
      scrollWidth: root.scrollWidth,
      containerRight: container ? Math.round(container.getBoundingClientRect().right) : 0,
      contentRight: container ? Math.round(container.getBoundingClientRect().right - navPad) : 0,
      expectedRight: Math.round(Math.min(cw, (cw + 1440) / 2)),
      trackRight: Math.round(tr.right),
      trackLeft: Math.round(tr.left),
      trackW: Math.round(tr.width),
      trackWidth: +tr.width.toFixed(2),
      trackOverflowX: getComputedStyle(track).overflowX,
      cardW: rects[0] ? +rects[0].width.toFixed(2) : 0,
      aspect: rects[0] ? +(rects[0].height / rects[0].width).toFixed(4) : 0,
      full, visibleCards, partialPx, peek,
    }
  })
  const tstSnap = await measureTstSnap()
  if (!t.present) { failures.push(`${width}: #testimoni missing`); continue }
  if (t.scrollWidth > width) failures.push(`${width}: horizontal overflow ${t.scrollWidth}`)
  if (Math.abs(t.containerRight - t.expectedRight) > 1) failures.push(`${width}: container right ${t.containerRight} != expected ${t.expectedRight}`)
  if (Math.abs(t.trackRight - t.contentRight) > 1) failures.push(`${width}: testimoni track right edge ${t.trackRight} != content right edge ${t.contentRight}`)
  if (t.trackRight > t.clientWidth + 1) failures.push(`${width}: testimoni track right edge ${t.trackRight} exceeds clientWidth ${t.clientWidth}`)
  if (t.trackOverflowX !== 'auto' && t.trackOverflowX !== 'hidden') failures.push(`${width}: testimoni track does not clip at its right edge (overflow-x ${t.trackOverflowX})`)
  const wantCard = (t.trackWidth - 48) / 3
  if (Math.abs(t.cardW - wantCard) > 1) failures.push(`${width}: testimoni card width ${t.cardW}, expected ${wantCard.toFixed(1)}`)
  if (Math.abs(t.aspect - 16 / 9) > 0.01) failures.push(`${width}: testimoni card aspect ${t.aspect}, expected 16/9`)
  if (t.full !== 3) failures.push(`${width}: expected exactly 3 full testimoni cards, got ${t.full}`)
  if (t.visibleCards !== 3) failures.push(`${width}: expected 3 visible testimoni cards at scroll 0, got ${t.visibleCards}`)
  if (t.partialPx > 0.5) failures.push(`${width}: partial testimoni card visible at scroll 0 (${t.partialPx}px)`)
  if (t.peek !== 0) failures.push(`${width}: testimoni peek ${t.peek}px (expected 0 on desktop)`)
  checkDesktopTst(`${width} @start`, tstSnap?.start)
  checkDesktopTst(`${width} @end`, tstSnap?.end)
  if (tstSnap) {
    if (Math.abs(tstSnap.start.sl) > 1) failures.push(`${width}: testimoni start scrollLeft ${tstSnap.start.sl}`)
    if (Math.abs(tstSnap.end.sl - tstSnap.end.max) > 1) failures.push(`${width}: testimoni end scrollLeft ${tstSnap.end.sl} != max ${tstSnap.end.max}`)
    const wantMax = 3 * (t.cardW + 20)
    if (Math.abs(tstSnap.end.max - wantMax) > 1) failures.push(`${width}: testimoni max scroll ${tstSnap.end.max} != 3 strides ${wantMax.toFixed(1)}`)
  }
  tstWideResults.push({ width, ...t, snap: tstSnap })
}

// Testimoni carousel (1280/1440/2000/2560 & 390): one-card strides (measured card + gap), indicator, disabled ends,
// keyboard, ARIA wiring. Desktop ≥1280: 3 full cards per view, 4 snap positions for 6 cards, last snap = max scroll.
// 1280: card 236px / stride 256px; ≥1440: card 289.33px / stride 309.33px. 390 keeps its mobile peek behaviour.
const waitScrollSettled = () => page.evaluate(() => new Promise(resolve => {
  const track = document.querySelector('#testimoni .tst-track')
  let last = track.scrollLeft, still = 0, n = 0
  const tick = () => {
    const cur = track.scrollLeft
    if (Math.abs(cur - last) < 0.5) still++; else { still = 0; last = cur }
    n++
    if (still >= 14 || n > 500) resolve(cur); else requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}))
const carouselState = () => page.evaluate(() => {
  const sec = document.querySelector('#testimoni')
  const track = sec.querySelector('.tst-track')
  const cards = [...track.children]
  const rects = cards.map(c => c.getBoundingClientRect())
  const tr = track.getBoundingClientRect()
  const vis = rects.map(r => Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)))
  const fullIdx = rects.map((r, i) => (r.left >= tr.left - 0.5 && r.right <= tr.right + 0.5 ? i : -1)).filter(i => i >= 0)
  return {
    sl: track.scrollLeft,
    max: track.scrollWidth - track.clientWidth,
    stride: rects.length > 1 ? rects[1].left - rects[0].left : 0,
    pos: sec.querySelector('.tst-pos').textContent.replace(/\s+/g, ' ').trim(),
    prevDisabled: sec.querySelector('[aria-label="Testimoni sebelumnya"]').disabled,
    nextDisabled: sec.querySelector('[aria-label="Testimoni berikutnya"]').disabled,
    fits: sec.querySelector('.tst-layout').classList.contains('fits'),
    controlsVisible: getComputedStyle(sec.querySelector('.tst-controls')).display !== 'none',
    cardCount: cards.length,
    cardW: rects[0]?.width ?? 0,
    gap: parseFloat(getComputedStyle(track).columnGap) || 0,
    visibleCount: vis.filter(v => v > 0.5).length,
    fullCount: fullIdx.length,
    partialPx: +rects.reduce((s, r, i) => s + (fullIdx.includes(i) ? 0 : vis[i]), 0).toFixed(2),
    leftGap: fullIdx.length ? +(rects[fullIdx[0]].left - tr.left).toFixed(2) : null,
    rightGap: fullIdx.length ? +(tr.right - rects[fullIdx[fullIdx.length - 1]].right).toFixed(2) : null,
  }
})
const carouselResults = []
for (const [width, height, expectDeltaMin] of [[1280, 800, 20], [1440, 900, 28], [2000, 1000, 28], [2560, 1300, 28], [390, 844, 226]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#testimoni .tst-card')
  await page.locator('#testimoni').scrollIntoViewIfNeeded()
  await page.waitForTimeout(150)
  await waitScrollSettled()
  const issues = []
  const prev = page.locator('#testimoni [aria-label="Testimoni sebelumnya"]')
  const next = page.locator('#testimoni [aria-label="Testimoni berikutnya"]')
  const pad = n => String(n).padStart(2, '0')
  // Desktop ≥1280: every snap state shows exactly 3 full cards, 0px of any other card (both edges checked).
  const checkSnapState = (label, s) => {
    if (width < 1280) return
    if (s.fullCount !== 3) issues.push(`${label}: ${s.fullCount} full cards (expected 3)`)
    if (s.visibleCount !== 3) issues.push(`${label}: ${s.visibleCount} visible cards (expected 3, no partial)`)
    if (s.partialPx > 0.5) issues.push(`${label}: partial card visible (${s.partialPx}px)`)
    if (Math.abs(s.leftGap - 8) > 1) issues.push(`${label}: first card inset ${s.leftGap}px (expected 8)`)
    if (Math.abs(s.rightGap) > 1) issues.push(`${label}: right gap ${s.rightGap}px (expected 0)`)
  }
  let st = await carouselState()
  const total = st.cardCount
  // Stride must follow the actual (possibly fluid) card width, never a hardcoded desktop value.
  const expectStride = st.cardW + st.gap
  if (Math.abs(st.stride - expectStride) > 0.5) issues.push(`stride ${st.stride.toFixed(2)} != measured card ${st.cardW.toFixed(2)} + gap ${st.gap} = ${expectStride.toFixed(2)}`)
  const expPos = sl => `${pad(Math.min(total, Math.round(sl / st.stride) + 1))} / ${pad(total)}`
  if (st.fits || !st.controlsVisible) issues.push('controls hidden / .fits active with 6 placeholder cards')
  if (!st.prevDisabled) issues.push('prev not disabled at start')
  if (st.nextDisabled) issues.push('next disabled at start')
  if (st.pos !== `01 / ${pad(total)}`) issues.push(`initial indicator "${st.pos}"`)
  if (Math.abs(st.sl) > 1) issues.push(`initial scrollLeft ${st.sl}`)
  checkSnapState('initial', st)
  let nextClicks = 0
  while (!(await next.isDisabled()) && nextClicks < 12) {
    const before = st
    await next.click()
    await waitScrollSettled()
    st = await carouselState()
    nextClicks++
    const wantDelta = Math.min(expectStride, before.max - before.sl)
    const delta = st.sl - before.sl
    if (Math.abs(delta - wantDelta) > 1) issues.push(`next#${nextClicks}: moved ${delta.toFixed(1)}px, expected ${wantDelta.toFixed(1)}px`)
    if (st.pos !== expPos(st.sl)) issues.push(`next#${nextClicks}: indicator "${st.pos}", expected "${expPos(st.sl)}"`)
    if (nextClicks === 1 && st.pos === before.pos) issues.push('indicator text did not update after first next click')
    checkSnapState(`next#${nextClicks}`, st)
  }
  if (Math.abs(st.sl - st.max) > 1) issues.push(`end scrollLeft ${st.sl} != max ${st.max}`)
  if (!(await next.isDisabled())) issues.push('next never disabled at the end')
  if (nextClicks < 2) issues.push(`only ${nextClicks} next clicks`)
  if (width >= 1280) {
    if (nextClicks !== 3) issues.push(`${nextClicks} next clicks to reach the end (expected 3 for 6 cards / 3 per view)`)
    if (st.pos !== `04 / ${pad(total)}`) issues.push(`end indicator "${st.pos}" (expected "04 / ${pad(total)}")`)
    if (Math.abs(st.max - 3 * expectStride) > 1) issues.push(`max scroll ${st.max.toFixed(1)} != 3 strides ${(3 * expectStride).toFixed(1)}`)
  }
  let prevClicks = 0
  while (!(await prev.isDisabled()) && prevClicks < 12) {
    const before = st
    await prev.click()
    await waitScrollSettled()
    st = await carouselState()
    prevClicks++
    // Mirror of the button logic: previous stride boundary, clamped at 0 (first prev from a clamped end moves less).
    const wantDelta = before.sl - Math.max(0, Math.floor((before.sl - 2) / expectStride) * expectStride)
    const delta = before.sl - st.sl
    if (Math.abs(delta - wantDelta) > 1) issues.push(`prev#${prevClicks}: moved ${delta.toFixed(1)}px, expected ${wantDelta.toFixed(1)}px`)
    if (st.pos !== expPos(st.sl)) issues.push(`prev#${prevClicks}: indicator "${st.pos}", expected "${expPos(st.sl)}"`)
    checkSnapState(`prev#${prevClicks}`, st)
  }
  if (!(await prev.isDisabled())) issues.push('prev never disabled after returning to start')
  if (Math.abs(st.sl) > 1) issues.push(`back at start scrollLeft ${st.sl}`)
  if (st.pos !== `01 / ${pad(total)}`) issues.push(`indicator after returning to start "${st.pos}"`)
  if (nextClicks !== prevClicks) issues.push(`next clicks ${nextClicks} != prev clicks ${prevClicks}`)
  // Arrow keys on the focused track.
  await page.locator('#testimoni .tst-track').focus()
  await page.keyboard.press('ArrowRight'); await waitScrollSettled()
  const kr = await carouselState()
  if (Math.abs(kr.sl - expectStride) > 1) issues.push(`ArrowRight moved to ${kr.sl}, expected ${expectStride}`)
  checkSnapState('ArrowRight', kr)
  await page.keyboard.press('ArrowLeft'); await waitScrollSettled()
  const kl = await carouselState()
  if (Math.abs(kl.sl) > 1) issues.push(`ArrowLeft returned to ${kl.sl}, expected 0`)
  checkSnapState('ArrowLeft', kl)
  // ARIA wiring.
  const aria = await page.evaluate(() => {
    const sec = document.querySelector('#testimoni')
    const track = sec.querySelector('#tst-track')
    const prevBtn = sec.querySelector('[aria-label="Testimoni sebelumnya"]')
    const nextBtn = sec.querySelector('[aria-label="Testimoni berikutnya"]')
    const cards = [...sec.querySelectorAll('.tst-card')]
    return {
      trackExists: !!track,
      prevControls: prevBtn?.getAttribute('aria-controls'),
      nextControls: nextBtn?.getAttribute('aria-controls'),
      prevLabel: prevBtn?.getAttribute('aria-label'),
      nextLabel: nextBtn?.getAttribute('aria-label'),
      trackTab: track?.tabIndex,
      labels: cards.map(c => c.getAttribute('aria-label')),
      igLink: sec.querySelector('.tst-ig')?.getAttribute('href'),
      playButtons: sec.querySelectorAll('.tst-play').length,
    }
  })
  if (!aria.trackExists) issues.push('track #tst-track missing')
  if (aria.prevControls !== 'tst-track' || aria.nextControls !== 'tst-track') issues.push('prev/next aria-controls not wired to tst-track')
  if (aria.prevLabel !== 'Testimoni sebelumnya' || aria.nextLabel !== 'Testimoni berikutnya') issues.push('prev/next aria-label mismatch')
  if (aria.trackTab !== 0) issues.push('track not keyboard focusable')
  aria.labels.forEach((l, i) => { if (!l || !l.startsWith(`${i + 1} dari ${total}: `)) issues.push(`card ${i + 1} aria-label "${l}"`) })
  if (aria.igLink !== 'https://www.instagram.com/diamengundang/') issues.push(`"Lihat di Instagram" href "${aria.igLink}" (want brand profile https://www.instagram.com/diamengundang/)`)
  if (aria.playButtons !== 0) issues.push('placeholder cards expose play buttons')
  if (st.max - expectDeltaMin < 0) issues.push('scroll range smaller than expected')
  carouselResults.push({ width, nextClicks, prevClicks, cardW: +st.cardW.toFixed(2), gap: st.gap, stride: +st.stride.toFixed(2), expectStride: +expectStride.toFixed(2), max: Math.round(st.max), expectMinLastDelta: expectDeltaMin, issues })
  for (const issue of issues) failures.push(`testimoni carousel ${width}: ${issue}`)
}

// Instagram URL normalizer unit checks (pure module served by Vite; no network).
const normalizerResults = await page.evaluate(async () => {
  const { normalizeInstagramUrl } = await import('/src/lib/instagram.ts')
  const cases = [
    ['https://www.instagram.com/reel/ABC_123-xyz/?igsh=abc', 'https://www.instagram.com/reel/ABC_123-xyz/'],
    ['https://instagram.com/p/Post1/', 'https://www.instagram.com/p/Post1/'],
    ['http://www.instagram.com/reels/Reel2', 'https://www.instagram.com/reel/Reel2/'],
    ['https://www.instagram.com/tv/Tv3/?utm_source=x#frag', 'https://www.instagram.com/tv/Tv3/'],
    ['https://www.instagram.com/reel/ABC123', 'https://www.instagram.com/reel/ABC123/'],
    ['  https://www.instagram.com/p/Trimmed9/  ', 'https://www.instagram.com/p/Trimmed9/'],
    ['https://evil.com/reel/abc/', null],
    ['https://www.instagram.com.evil.com/reel/abc/', null],
    ['https://www.instagram.com@evil.com/reel/abc/', null],
    ['javascript:alert(1)', null],
    ['https://www.instagram.com/namaartis/', null],
    ['https://www.instagram.com/reel/', null],
    ['https://www.instagram.com/reel/abc/extra/', null],
    ['', null],
    [undefined, null],
  ]
  return cases.map(([input, want]) => ({ input: input ?? null, want, got: normalizeInstagramUrl(input) }))
})
const normalizerFailed = normalizerResults.filter(c => c.got !== c.want)
for (const c of normalizerFailed) failures.push(`normalizeInstagramUrl(${JSON.stringify(c.input)}) = ${JSON.stringify(c.got)}, expected ${JSON.stringify(c.want)}`)
if (instagramRequests.length) failures.push(`Instagram requested before any play click: ${instagramRequests.join(', ')}`)

// Hub motion checks (desktop 1440): 8 dots on their own connector paths, one visible at any time.
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await settle()
const hubMotion = await page.evaluate(async () => {
  const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve()))
  const issues = []
  const dots = [...document.querySelectorAll('.hub-dot')]
  const paths = [...document.querySelectorAll('.hub-lines path')]
  const stage = document.querySelector('.hub-stage')
  const card = document.querySelector('.hub-card').getBoundingClientRect()
  const designW = parseFloat(stage.style.width)
  const scale = card.width / designW
  const origin = stage.getBoundingClientRect()
  const dotAnims = dots.map(dot => dot.getAnimations().find(a => a.animationName === 'hub-travel'))
  if (dots.length !== 8) issues.push(`expected 8 dots, got ${dots.length}`)
  if (paths.length !== 4) issues.push(`expected 4 connector paths, got ${paths.length}`)
  if (dotAnims.some(a => !a)) issues.push('dot travel animation missing')
  if (issues.length) return { issues, checked: 0 }
  // Freeze the travel animation on every dot to the same global time T (ms).
  const freeze = async T => {
    for (const a of dotAnims) a.currentTime = T
    await frame()
  }
  let checked = 0
  let maxErr = 0
  let maxDistErr = 0
  // Two frozen mid-flight samples per dot: 40% and 85% of its 1.6s travel window (0-20% of the 8s cycle).
  for (const frac of [0.4, 0.85]) {
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      const delay = dotAnims[i].effect.getTiming().delay
      const T = delay + frac * 1600
      await freeze(T)
      const cs = getComputedStyle(dot)
      const opacity = parseFloat(cs.opacity)
      const r = dot.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const path = paths[Number(dot.dataset.path)]
      const len = path.getTotalLength()
      const od = cs.offsetDistance
      const dist = od.endsWith('%') ? (parseFloat(od) / 100) * len : parseFloat(od)
      const point = path.getPointAtLength(dist)
      const ex = origin.left + point.x * scale
      const ey = origin.top + point.y * scale
      const err = Math.hypot(cx - ex, cy - ey)
      const distErr = Math.abs(dist - len * frac)
      maxErr = Math.max(maxErr, err)
      maxDistErr = Math.max(maxDistErr, distErr)
      if (opacity < 0.9) issues.push(`dot ${i} at ${Math.round(frac * 1600)}ms: opacity ${opacity.toFixed(2)} (expected visible)`)
      if (err > 1) issues.push(`dot ${i} at ${Math.round(frac * 1600)}ms: ${err.toFixed(2)}px off its path`)
      if (distErr > 1.5) issues.push(`dot ${i} at ${Math.round(frac * 1600)}ms: offset-distance ${dist.toFixed(1)} != ${(len * frac).toFixed(1)}`)
      checked++
    }
  }
  // Over 8s..16s sampled every 0.5s, at least one dot must be visible.
  let minVisible = Infinity
  for (let T = 8000; T <= 16000; T += 500) {
    await freeze(T)
    const visible = dots.filter(dot => parseFloat(getComputedStyle(dot).opacity) > 0.05).length
    minVisible = Math.min(minVisible, visible)
    if (visible < 1) issues.push(`no visible dot at t=${T}ms`)
  }
  // Off-window sample: every dot is hidden at the end of its window (23% of the 8s cycle = 1840ms after start).
  for (let i = 0; i < dots.length; i++) {
    const delay = dotAnims[i].effect.getTiming().delay
    await freeze(delay + 2400)
    const opacity = parseFloat(getComputedStyle(dots[i]).opacity)
    if (opacity > 0.02) issues.push(`dot ${i}: still visible 2.4s after start (opacity ${opacity.toFixed(2)})`)
  }
  // Pill flash: TL lights on arrival (1.6s), TR on departure (start of its 1s window).
  const pillAnim = sel => document.querySelector(sel).getAnimations().find(a => a.animationName.startsWith('hub-flash'))
  const statusAnim = sel => document.querySelector(sel + ' .hub-status').getAnimations().find(a => a.animationName.startsWith('hub-dot-'))
  if (!pillAnim('.hub-pill-tl') || !pillAnim('.hub-pill-tr') || !pillAnim('.hub-pill-bl') || !statusAnim('.hub-pill-tl') || !statusAnim('.hub-pill-tr')) issues.push('pill/status flash animation missing')
  else {
    // TL lit on arrival (1.6s into its 4s cycle), TR lit on departure (1s delay + 0.1s), BL idle mid-cycle (2s delay + 1.6s).
    pillAnim('.hub-pill-tl').currentTime = 1600; pillAnim('.hub-pill-tr').currentTime = 1100; pillAnim('.hub-pill-bl').currentTime = 3600
    statusAnim('.hub-pill-tl').currentTime = 1600; statusAnim('.hub-pill-tr').currentTime = 1100; statusAnim('.hub-pill-bl').currentTime = 3600
    await frame()
    const lit = getComputedStyle(document.querySelector('.hub-pill-tl')).borderTopColor
    const litDot = getComputedStyle(document.querySelector('.hub-pill-tl .hub-status')).backgroundColor
    const depart = getComputedStyle(document.querySelector('.hub-pill-tr')).borderTopColor
    const idle = getComputedStyle(document.querySelector('.hub-pill-bl')).borderTopColor
    if (lit !== 'rgb(0, 94, 255)') issues.push(`TL pill not lit on arrival (${lit})`)
    if (litDot !== 'rgb(0, 94, 255)') issues.push(`TL status dot not lit on arrival (${litDot})`)
    if (depart !== 'rgb(0, 94, 255)') issues.push(`TR pill not lit on departure (${depart})`)
    if (idle !== 'rgb(229, 231, 235)') issues.push(`BL pill idle border ${idle} (expected #E5E7EB)`)
  }
  return { issues, checked, maxErr: +maxErr.toFixed(3), maxDistErr: +maxDistErr.toFixed(3), minVisible }
})
for (const issue of hubMotion.issues) failures.push(`hub motion: ${issue}`)

// Interaction checks (mobile viewport).
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(URL)
await page.getByRole('button', { name: 'Menu', exact: true }).click()
await page.getByRole('button', { name: 'Produk & Layanan' }).click()
await page.keyboard.press('Escape')
await page.keyboard.press('Escape')
if (await page.getByRole('button', { name: 'Menu', exact: true }).getAttribute('aria-expanded') !== 'false') failures.push('Menu remained open')
if (await page.evaluate(() => document.activeElement?.getAttribute('aria-label')) !== 'Menu') failures.push('Focus not restored to menu toggle')
await page.getByRole('link', { name: 'Konsultasi Sekarang', exact: true }).click()
if (!page.url().endsWith('#form-lead')) failures.push('Lead anchor failed')
await page.getByRole('link', { name: 'Lihat Koleksi Tema' }).click()
await page.getByRole('heading', { name: 'Undangan Digital' }).waitFor()
await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
await page.getByRole('button', { name: 'Menu', exact: true }).click()
await page.getByRole('button', { name: 'Produk & Layanan' }).click()
// Scope to the header: the footer also links to /bukutamu (and /tema).
await page.locator('.site-header').getByRole('link', { name: 'Bukutamu Digital', exact: true }).click()
// The /bukutamu hero h1 (id bkh-title); headings elsewhere also mention "bukutamu digital", so match by id, not name.
await page.locator('h1#bkh-title').waitFor()

// Desktop hover dropdown.
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.getByRole('button', { name: 'Produk & Layanan' }).hover()
if (!await page.locator('.site-header').getByRole('link', { name: 'Undangan Digital', exact: true }).isVisible()) failures.push('Hover dropdown did not open')

// Activity ticker (desktop): content, duplicate hidden from AT, clipped track, hover pause.
const ticker = await page.evaluate(() => {
  const el = document.querySelector('.ticker')
  if (!el) return { present: false }
  const lists = el.querySelectorAll('.ticker-list')
  const viewport = el.querySelector('.ticker-viewport')
  return {
    present: true,
    items: lists[0]?.querySelectorAll('.ticker-item').length ?? 0,
    dupHidden: lists.length === 2 && lists[1].getAttribute('aria-hidden') === 'true' && lists[0].getAttribute('aria-hidden') === null,
    clipped: getComputedStyle(viewport).overflowX !== 'visible',
    animated: getComputedStyle(el.querySelector('.ticker-track')).animationName !== 'none',
  }
})
if (!ticker.present) failures.push('Ticker missing')
else {
  if (ticker.items < 3) failures.push(`Ticker has ${ticker.items} items`)
  if (!ticker.dupHidden) failures.push('Ticker duplicate list not aria-hidden')
  if (!ticker.clipped) failures.push('Ticker viewport not clipped')
  if (!ticker.animated) failures.push('Ticker not animated')
  await page.locator('.ticker').hover()
  if (await page.locator('.ticker-track').evaluate(el => getComputedStyle(el).animationPlayState) !== 'paused') failures.push('Ticker does not pause on hover')
}

// ---------- Katalog tema (landing #katalog + /tema) ----------
// Stub both placeholder hosts so checkout/demo navigation never leaves to the network.
const CHECKOUT_HOST = /^https:\/\/app\.diamengundang\.id\//
const DEMO_HOST = /^https:\/\/diamengundang\.id\//
const stubHost = (pattern, title) => page.route(pattern, route => route.fulfill({ status: 200, contentType: 'text/html', body: `<!doctype html><title>${title}</title><p>stub</p>` }))
await stubHost(CHECKOUT_HOST, 'stub checkout')
await stubHost(DEMO_HOST, 'stub demo')
// Capture analytics calls (GA4/Pixel are not loaded in the app; these stubs stand in for them).
await page.addInitScript(() => {
  window.__events = []
  window.gtag = (cmd, name, params) => window.__events.push({ via: 'gtag', cmd, name, params })
  window.fbq = (cmd, name, params) => window.__events.push({ via: 'fbq', cmd, name, params })
})
const katalog = { units: null, widths: [], tabs: null, more: {}, modal: null, dusty: null, cancel: null, flow: null, tema: null, rm: null }

// Unit checks: URL sanitiser, price fallback rule, placeholder data (pure modules served by Vite).
const katalogUnits = await page.evaluate(async () => {
  const { sanitizeHttpUrl } = await import('/src/lib/url.ts')
  const { getThemes, getThemePricing, formatRupiah } = await import('/src/data/themes.ts')
  const urlCases = [
    ['https://app.diamengundang.id/checkout/garden-001/?coupon=DISKON50', 'https://app.diamengundang.id/checkout/garden-001/?coupon=DISKON50'],
    ['http://example.com/x', 'http://example.com/x'],
    ['  https://example.com/y  ', 'https://example.com/y'],
    ['javascript:alert(1)', null], ['data:text/html,hi', null], ['/relative/path', null], ['//evil.example', null], ['', null], [undefined, null], ['not a url', null],
  ]
  const urlBad = urlCases.filter(([input, want]) => sanitizeHttpUrl(input) !== want).map(([input, want]) => `${JSON.stringify(input)} => ${JSON.stringify(sanitizeHttpUrl(input))} (want ${JSON.stringify(want)})`)
  const priceCases = [
    [{ normalPrice: 249000, discountPrice: 149000 }, { price: 149000, compareAtPrice: 249000, discountPercent: 40, savings: 100000 }],
    [{ normalPrice: 249000, discountPrice: 249000 }, { price: 249000, discountPercent: 0, savings: 0 }],
    [{ normalPrice: 249000, discountPrice: 300000 }, { price: 249000, discountPercent: 0, savings: 0 }],
    [{ normalPrice: 249000 }, { price: 249000, discountPercent: 0, savings: 0 }],
    [{ normalPrice: 249000, discountPrice: 0 }, { price: 249000, discountPercent: 0, savings: 0 }],
  ]
  const priceBad = []
  for (const [input, want] of priceCases) {
    const got = getThemePricing(input)
    if (got.price !== want.price || got.compareAtPrice !== want.compareAtPrice || got.discountPercent !== want.discountPercent || got.savings !== want.savings) priceBad.push(`${JSON.stringify(input)} => ${JSON.stringify(got)}`)
  }
  const themes = await getThemes()
  const counts = { Aesthetic: 0, Platinum: 0, Exclusive: 0 }
  for (const t of themes) counts[t.category]++
  const sorted = themes.every((t, i) => i === 0 || themes[i - 1].order <= t.order)
  const dusty = themes.find(t => t.name === 'Dusty Rose')
  const shape = themes.every(t => t.id && t.name && t.normalPrice > 0 && t.description && Array.isArray(t.features) && t.features.length > 0 && t.checkoutUrl && typeof t.bestSeller === 'boolean')
  // Category rule (PRD §6.5): Aesthetic has no photos (no gallery/love-story features, no photo claims in description);
  // the 25-photo gallery is required on every Platinum/Exclusive theme.
  const aestheticPhotoBad = themes.filter(t => t.category === 'Aesthetic' && (t.features.some(f => /galeri|love story|foto/i.test(f)) || /foto|galeri|photo/i.test(t.description))).map(t => t.name)
  const paidNoGallery = themes.filter(t => t.category !== 'Aesthetic' && !t.features.includes('Galeri hingga 25 foto')).map(t => t.name)
  return { urlBad, priceBad, urlChecked: urlCases.length, priceChecked: priceCases.length, total: themes.length, counts, sorted, shape, rupiah: formatRupiah(149000), dustyNoDemo: !dusty.demoUrl, uniqueIds: new Set(themes.map(t => t.id)).size, bestSellers: themes.filter(t => t.bestSeller).length, aestheticPhotoBad, paidNoGallery }
})
katalog.units = katalogUnits
if (katalogUnits.urlBad.length) failures.push(`katalog: sanitizeHttpUrl mismatches: ${katalogUnits.urlBad.join('; ')}`)
if (katalogUnits.priceBad.length) failures.push(`katalog: getThemePricing fallback rule broken: ${katalogUnits.priceBad.join('; ')}`)
if (katalogUnits.rupiah !== 'Rp 149.000') failures.push(`katalog: formatRupiah(149000) = ${katalogUnits.rupiah}`)
if (katalogUnits.total !== 26 || katalogUnits.uniqueIds !== 26) failures.push(`katalog: expected 26 unique themes, got ${katalogUnits.total}/${katalogUnits.uniqueIds}`)
if (katalogUnits.counts.Aesthetic !== 12 || katalogUnits.counts.Platinum !== 9 || katalogUnits.counts.Exclusive !== 5) failures.push(`katalog: category counts ${JSON.stringify(katalogUnits.counts)}`)
if (!katalogUnits.sorted) failures.push('katalog: getThemes() not sorted by order')
if (!katalogUnits.shape) failures.push('katalog: theme record missing required PRD §6.5 fields')
if (!katalogUnits.dustyNoDemo) failures.push('katalog: Dusty Rose should have no demoUrl fixture')
if (katalogUnits.bestSellers !== 7) failures.push(`katalog: expected 7 best sellers, got ${katalogUnits.bestSellers}`)
if (katalogUnits.aestheticPhotoBad.length) failures.push(`katalog: Aesthetic themes must not list photo/gallery/love features or photo copy: ${katalogUnits.aestheticPhotoBad.join(', ')}`)
if (katalogUnits.paidNoGallery.length) failures.push(`katalog: Platinum/Exclusive themes missing 25-photo gallery: ${katalogUnits.paidNoGallery.join(', ')}`)

// Landing grid at 9 widths: column counts, batch sizes, no overflow, no clipped card/tab/cover text, 3:4 covers.
const catalogWidths = []
for (const [width, height, cols, initial] of [[1920, 1080, 4, 8], [1600, 900, 4, 8], [1440, 900, 4, 8], [1280, 800, 4, 8], [1024, 768, 3, 6], [900, 800, 3, 6], [768, 1024, 3, 6], [390, 844, 2, 6], [320, 640, 2, 6]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#katalog .kcard')
  await page.waitForTimeout(80)
  const r = await page.evaluate(() => {
    const root = document.querySelector('#katalog')
    const grid = root.querySelector('.kgrid')
    const tabs = root.querySelector('.ktabs')
    const cards = [...grid.querySelectorAll('.kcard')]
    const container = root.querySelector('.container').getBoundingClientRect()
    const colCount = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length
    const gridIssues = []
    const perRow = new Map()
    for (const c of cards) {
      const cr = c.getBoundingClientRect()
      perRow.set(Math.round(cr.top), (perRow.get(Math.round(cr.top)) || 0) + 1)
      if (cr.left < container.left - 1 || cr.right > container.right + 1) gridIssues.push(`${c.dataset.themeId} outside container`)
      if (cr.left < -1 || cr.right > window.innerWidth + 1) gridIssues.push(`${c.dataset.themeId} outside viewport`)
      for (const sel of ['.kcard-name', '.kcard-now', '.kcard-was', '.kcard-off', '.kcard-prices', '.kcard-info']) {
        for (const el of c.querySelectorAll(sel)) {
          const er = el.getBoundingClientRect()
          if (er.right > cr.right + 1 || er.left < cr.left - 1) gridIssues.push(`${c.dataset.themeId} ${sel} overflows card by ${(er.right - cr.right).toFixed(1)}px`)
          if (el.scrollWidth > el.clientWidth + 1) gridIssues.push(`${c.dataset.themeId} ${sel} clipped ${el.scrollWidth}>${el.clientWidth}`)
        }
      }
      const coverEl = c.querySelector('.kcard-cover')
      const cover = coverEl.getBoundingClientRect()
      const ratio = cover.width / cover.height
      if (Math.abs(ratio - 10 / 13) > 0.01) gridIssues.push(`${c.dataset.themeId} cover ratio ${ratio.toFixed(3)}`)
      if (getComputedStyle(coverEl).containerType !== 'inline-size') gridIssues.push(`${c.dataset.themeId} cover not a query container`)
      const kc = c.querySelector('.kcover')
      if (kc) {
        for (const sel of ['.kc-kicker', '.kc-names', '.kc-date', '.kc-cta']) {
          const el = kc.querySelector(sel)
          if (!el) continue
          const er = el.getBoundingClientRect()
          if (er.left < cover.left - 1 || er.right > cover.right + 1 || er.top < cover.top - 1 || er.bottom > cover.bottom + 1) gridIssues.push(`${c.dataset.themeId} ${sel} outside cover`)
        }
      }
    }
    const rowCounts = [...perRow.entries()].sort((a, b) => a[0] - b[0]).map(([, n]) => n)
    const tabsR = tabs.getBoundingClientRect()
    const tabIssues = []
    if (tabsR.left < container.left - 1 || tabsR.right > container.right + 1) tabIssues.push(`tabs [${tabsR.left.toFixed(1)}, ${tabsR.right.toFixed(1)}] outside container [${container.left.toFixed(1)}, ${container.right.toFixed(1)}]`)
    if (tabs.scrollWidth > tabs.clientWidth + 1) tabIssues.push(`tabs overflow ${tabs.scrollWidth}>${tabs.clientWidth}`)
    for (const tab of root.querySelectorAll('.ktab')) {
      const label = tab.textContent.trim()
      const tr = tab.getBoundingClientRect()
      if (tab.scrollWidth > tab.clientWidth + 1) tabIssues.push(`tab "${label}" clipped ${tab.scrollWidth}>${tab.clientWidth}`)
      if (tr.left < tabsR.left - 1 || tr.right > tabsR.right + 1) tabIssues.push(`tab "${label}" outside tab bar`)
      if (tr.right > window.innerWidth - 1) tabIssues.push(`tab "${label}" past viewport right`)
      if (tr.height < 40) tabIssues.push(`tab "${label}" height ${tr.height}`)
    }
    const more = root.querySelector('.kmore')
    return {
      colCount, cards: cards.length, rowCounts, gridIssues, tabIssues,
      docOverflow: document.documentElement.scrollWidth - window.innerWidth,
      status: root.querySelector('.kstatus')?.textContent ?? '',
      moreVisible: !!more && !more.hidden && more.getBoundingClientRect().height > 0,
      h2: root.querySelector('.ksec h2, .khead h2')?.textContent ?? '',
      counts: [...root.querySelectorAll('.ktab-count')].map(e => e.textContent),
      allHref: root.querySelector('.k-all')?.getAttribute('href') ?? null,
      allVisible: !!root.querySelector('.k-all') && root.querySelector('.k-all').getBoundingClientRect().width > 0,
      badges: root.querySelectorAll('.kbadge').length,
      sectionId: root.id,
    }
  })
  const issues = [...r.gridIssues, ...r.tabIssues]
  if (r.colCount !== cols) issues.push(`grid columns ${r.colCount} (expected ${cols})`)
  if (r.cards !== initial) issues.push(`initial cards ${r.cards} (expected ${initial})`)
  if (r.rowCounts.slice(0, -1).some(n => n !== cols) || r.rowCounts[r.rowCounts.length - 1] > cols) issues.push(`row counts [${r.rowCounts.join(',')}] vs ${cols} columns`)
  if (r.docOverflow > 1) issues.push(`page horizontal overflow ${r.docOverflow}px`)
  if (r.status !== `Menampilkan ${initial} dari 12 tema`) issues.push(`status "${r.status}"`)
  if (!r.moreVisible) issues.push('Muat lebih banyak not visible')
  if (r.h2 !== 'Pilih tema undanganmu.') issues.push(`heading "${r.h2}"`)
  if (r.counts.join(',') !== '12,9,5') issues.push(`tab counts ${r.counts.join(',')}`)
  if (r.allHref !== '/tema' || !r.allVisible) issues.push(`"Lihat semua tema" link missing (href=${r.allHref})`)
  if (r.badges < 1) issues.push('no Best Seller badge in first batch')
  if (r.sectionId !== 'katalog') issues.push(`section id "${r.sectionId}"`)
  for (const i of issues) failures.push(`katalog ${width}px: ${i}`)
  catalogWidths.push({ width, cols: r.colCount, cards: r.cards, rows: r.rowCounts, docOverflow: r.docOverflow, issues })
}
katalog.widths = catalogWidths

// Tabs: keyboard roving focus (ArrowRight/ArrowLeft/Home/End), indicator, counts/status, leaving animation.
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(80)
const tabProbe = async () => page.evaluate(() => {
  const root = document.querySelector('#katalog')
  const tabs = [...root.querySelectorAll('.ktab')]
  const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true')
  const panel = root.querySelector('.kpanel')
  return {
    selected: sel?.textContent.trim().split(/\s+/)[0],
    focusIsSelected: document.activeElement === sel,
    tabIndexes: tabs.map(t => t.tabIndex).join(','),
    panelLabelled: panel.getAttribute('aria-labelledby') === sel?.id,
    indicator: getComputedStyle(root.querySelector('.ktab-ind')).transform,
    cards: [...root.querySelectorAll('.kcard')].map(c => c.dataset.themeId),
    status: root.querySelector('.kstatus')?.textContent ?? '',
    moreHidden: root.querySelector('.kmore')?.hidden,
    leaving: root.querySelector('.kgrid').classList.contains('is-leaving'),
    entering: root.querySelectorAll('.kcard.is-in').length,
  }
})
await page.locator('#katalog .ktab').first().focus()
const t0Tab = await tabProbe()
if (!t0Tab.focusIsSelected || t0Tab.tabIndexes !== '0,-1,-1' || !t0Tab.panelLabelled) failures.push(`katalog tabs: initial state wrong (${JSON.stringify(t0Tab)})`)
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(60)
const t1Leaving = await tabProbe()
if (!t1Leaving.leaving) failures.push('katalog tabs: no .is-leaving fade-out during tab switch')
await page.waitForTimeout(180)
await settle()
const t1 = await tabProbe()
if (t1.selected !== 'Platinum' || !t1.focusIsSelected || t1.tabIndexes !== '-1,0,-1' || !t1.panelLabelled) failures.push(`katalog tabs: ArrowRight wrong (${JSON.stringify(t1)})`)
if (t1.cards.length !== 8 || t1.status !== 'Menampilkan 8 dari 9 tema') failures.push(`katalog tabs: Platinum shows ${t1.cards.length} / "${t1.status}"`)
if (t1.cards.some(id => !id.startsWith('platinum-'))) failures.push('katalog tabs: Platinum grid contains other categories')
if (t1.indicator === 'none' || t1.indicator === t0Tab.indicator) failures.push(`katalog tabs: indicator did not move (${t0Tab.indicator} -> ${t1.indicator})`)
if (t1.entering !== 8) failures.push(`katalog tabs: expected 8 staggered entrance cards, got ${t1.entering}`)
await page.keyboard.press('End')
await page.waitForTimeout(520)
await settle()
const t2 = await tabProbe()
if (t2.selected !== 'Exclusive' || !t2.focusIsSelected || t2.cards.length !== 5 || t2.status !== 'Menampilkan 5 dari 5 tema' || t2.moreHidden !== true) failures.push(`katalog tabs: End/Exclusive wrong (${JSON.stringify(t2)})`)
if (t2.cards.some(id => !id.startsWith('exclusive-'))) failures.push('katalog tabs: Exclusive grid contains other categories')
await page.keyboard.press('Home')
await page.waitForTimeout(520)
await settle()
const t3 = await tabProbe()
if (t3.selected !== 'Aesthetic' || !t3.focusIsSelected || t3.cards.length !== 8 || t3.status !== 'Menampilkan 8 dari 12 tema') failures.push(`katalog tabs: Home/Aesthetic wrong (${JSON.stringify(t3)})`)
await page.keyboard.press('ArrowLeft')
await page.waitForTimeout(520)
await settle()
const t4 = await tabProbe()
if (t4.selected !== 'Exclusive' || !t4.focusIsSelected) failures.push(`katalog tabs: ArrowLeft wrap wrong (${JSON.stringify(t4)})`)
// Pointer click + leaving class observed through a MutationObserver.
await page.keyboard.press('Home')
await page.waitForTimeout(520)
await settle()
const leavingPromise = page.evaluate(() => new Promise(resolve => {
  const grid = document.querySelector('#katalog .kgrid')
  const mo = new MutationObserver(() => { if (grid.classList.contains('is-leaving')) { mo.disconnect(); resolve(true) } })
  mo.observe(grid, { attributes: true, attributeFilter: ['class'] })
  setTimeout(() => { mo.disconnect(); resolve(false) }, 500)
}))
await page.locator('#katalog .ktab', { hasText: 'Platinum' }).click()
const leavingPointer = await leavingPromise
if (!leavingPointer) failures.push('katalog tabs: pointer tab switch did not apply .is-leaving')
await page.waitForTimeout(200)
await settle()
const t5 = await tabProbe()
if (t5.selected !== 'Platinum' || t5.cards.length !== 8) failures.push(`katalog tabs: pointer click wrong (${JSON.stringify(t5)})`)
katalog.tabs = { arrowRight: t1.status, end: t2.status, home: t3.status, wrap: t4.status, pointer: t5.status, indicator: t1.indicator, leavingFade: t1Leaving.leaving && leavingPointer }

// Load more: desktop 8->12 (+4, spinner 450ms, focus first new card when button hides), tablet 6->9->12 (+3, focus stays on button), mobile 6->10 (+4), breakpoint resize resets batch.
const moreProbe = () => page.evaluate(() => {
  const root = document.querySelector('#katalog')
  const more = root.querySelector('.kmore')
  const cards = [...root.querySelectorAll('.kcard')]
  const ae = document.activeElement
  return {
    cards: cards.length, status: root.querySelector('.kstatus')?.textContent ?? '',
    moreHidden: more.hidden, moreDisabled: more.disabled, moreBusy: more.getAttribute('aria-busy'), moreText: more.textContent.trim(),
    spinner: !!more.querySelector('.k-spin'), spinAnim: more.querySelector('.k-spin') ? getComputedStyle(more.querySelector('.k-spin')).animationName : null,
    focusCard: ae?.classList.contains('kcard') ? ae.dataset.themeId : null, focusMore: ae === more,
    entering: cards.filter(c => c.classList.contains('is-in')).map(c => c.dataset.themeId),
  }
})
await page.locator('#katalog .ktab', { hasText: 'Aesthetic' }).click()
await page.waitForTimeout(200)
await settle()
const pb = await moreProbe()
await page.locator('#katalog .kmore').click()
await page.waitForTimeout(80)
const pm = await moreProbe()
if (!pm.moreDisabled || pm.moreBusy !== 'true' || !pm.moreText.includes('Memuat') || !pm.spinner || pm.spinAnim !== 'k-spin') failures.push(`katalog more(desktop): loading state wrong (${JSON.stringify(pm)})`)
await page.waitForTimeout(480)
await settle()
const pa = await moreProbe()
if (pa.cards !== 12 || pa.status !== 'Menampilkan 12 dari 12 tema' || !pa.moreHidden) failures.push(`katalog more(desktop): after load wrong (${JSON.stringify(pa)})`)
if (pa.entering.length !== 4) failures.push(`katalog more(desktop): expected 4 new cards animated, got ${pa.entering.length}`)
if (pa.focusCard !== 'aesthetic-olive-note') failures.push(`katalog more(desktop): focus should move to first new card (aesthetic-olive-note), got ${pa.focusCard}`)
katalog.more.desktop = { before: pb.status, loading: pm.moreText, after: pa.status, entering: pa.entering, focus: pa.focusCard }

await page.setViewportSize({ width: 900, height: 800 })
await page.goto(URL)
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(80)
const tb0 = await moreProbe()
await page.locator('#katalog .kmore').click()
await page.waitForTimeout(560)
await settle()
const tb1 = await moreProbe()
if (tb0.cards !== 6 || tb1.cards !== 9 || tb1.status !== 'Menampilkan 9 dari 12 tema' || tb1.moreHidden || !tb1.focusMore) failures.push(`katalog more(tablet step 1): wrong (${JSON.stringify({ tb0, tb1 })})`)
if (tb1.entering.length !== 3) failures.push(`katalog more(tablet): expected +3 cards, got ${tb1.entering.length}`)
await page.locator('#katalog .kmore').click()
await page.waitForTimeout(560)
await settle()
const tb2 = await moreProbe()
if (tb2.cards !== 12 || tb2.status !== 'Menampilkan 12 dari 12 tema' || !tb2.moreHidden || tb2.focusCard !== 'aesthetic-cloud-nine') failures.push(`katalog more(tablet step 2): wrong (${JSON.stringify(tb2)})`)
katalog.more.tablet = { s0: tb0.status, s1: tb1.status, s2: tb2.status, focus1: tb1.focusMore ? 'more' : tb1.focusCard, focus2: tb2.focusCard }

await page.setViewportSize({ width: 390, height: 844 })
await page.goto(URL)
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(80)
const mo0 = await moreProbe()
await page.locator('#katalog .kmore').click()
await page.waitForTimeout(560)
await settle()
const mo1 = await moreProbe()
if (mo0.cards !== 6 || mo1.cards !== 10 || mo1.status !== 'Menampilkan 10 dari 12 tema' || mo1.moreHidden) failures.push(`katalog more(mobile): wrong (${JSON.stringify({ mo0, mo1 })})`)
if (mo1.entering.length !== 4) failures.push(`katalog more(mobile): expected +4 cards, got ${mo1.entering.length}`)
// Resize across the desktop breakpoint -> batch resets to the first desktop batch (8).
await page.setViewportSize({ width: 1440, height: 900 })
await page.waitForTimeout(160)
const resizeProbe = await page.evaluate(() => ({ cards: document.querySelectorAll('#katalog .kcard').length, cols: getComputedStyle(document.querySelector('#katalog .kgrid')).gridTemplateColumns.split(' ').filter(Boolean).length, status: document.querySelector('#katalog .kstatus')?.textContent }))
if (resizeProbe.cards !== 8 || resizeProbe.cols !== 4 || resizeProbe.status !== 'Menampilkan 8 dari 12 tema') failures.push(`katalog resize: batch not reset on breakpoint change (${JSON.stringify(resizeProbe)})`)
katalog.more.mobile = { before: mo0.status, after: mo1.status, entering: mo1.entering, resizeReset: resizeProbe }

// Modal: native dialog, two columns, content, scroll lock, X/Esc/backdrop close, focus return to opener.
await page.goto(URL)
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(80)
const garden = '#katalog .kcard[data-theme-id="aesthetic-garden-001"]'
const openGarden = async () => { await page.locator(garden).click(); await page.waitForSelector('dialog.kmodal[open]'); await page.waitForTimeout(320) }
const modalState = () => page.evaluate(() => {
  const d = document.querySelector('dialog.kmodal')
  const q = s => d.querySelector(s)
  const r = d.getBoundingClientRect()
  if (!d.open) return { open: false, htmlOverflow: getComputedStyle(document.documentElement).overflow, bodyOverflow: getComputedStyle(document.body).overflow, active: document.activeElement?.dataset?.themeId ?? document.activeElement?.className ?? '' }
  const demo = q('.km-demo')
  return {
    open: true, sheet: d.classList.contains('is-sheet'), width: +r.width.toFixed(1), height: +r.height.toFixed(1), left: +r.left.toFixed(1), bottom: +r.bottom.toFixed(1), cols: getComputedStyle(d).gridTemplateColumns,
    role: d.getAttribute('role') || 'dialog', labelled: document.getElementById(d.getAttribute('aria-labelledby'))?.textContent ?? null,
    coverDisplay: q('.km-cover') ? getComputedStyle(q('.km-cover')).display : null,
    name: q('.km-name')?.textContent ?? null, eyebrow: q('.km-eyebrow')?.textContent ?? null,
    now: q('.km-now')?.textContent ?? null, off: q('.km-off')?.textContent ?? null, was: q('.km-was')?.textContent ?? null, save: q('.km-save')?.textContent ?? null,
    feats: d.querySelectorAll('.km-feats li').length, featsHeading: q('.km-feats h4')?.textContent ?? null, desc: q('.km-desc')?.textContent?.length ?? 0,
    note: q('.km-note')?.textContent ?? null,
    demo: demo ? { href: demo.getAttribute('href'), target: demo.getAttribute('target'), rel: demo.getAttribute('rel'), text: demo.textContent.trim(), visible: demo.getBoundingClientRect().width > 0 } : null,
    checkout: q('.km-checkout') ? { href: q('.km-checkout').getAttribute('href'), target: q('.km-checkout').getAttribute('target'), text: q('.km-checkout').textContent.trim() } : null,
    focusClass: document.activeElement?.className ?? '',
    htmlOverflow: getComputedStyle(document.documentElement).overflow, bodyOverflow: getComputedStyle(document.body).overflow,
    docOverflow: document.documentElement.scrollWidth - window.innerWidth,
  }
})
await openGarden()
const m1 = await modalState()
katalog.modal = m1
if (!m1.open || m1.sheet) failures.push(`katalog modal: should be open desktop dialog (${JSON.stringify(m1)})`)
if (Math.abs(m1.width - 980) > 1) failures.push(`katalog modal: width ${m1.width} (expected 980)`)
if (!m1.cols.startsWith('400px ')) failures.push(`katalog modal: desktop grid columns "${m1.cols}" (expected 400px + rest)`)
if (m1.coverDisplay !== 'grid') failures.push(`katalog modal: cover column display ${m1.coverDisplay}`)
if (m1.labelled !== 'Garden 001' || m1.name !== 'Garden 001') failures.push(`katalog modal: title/label "${m1.labelled}"/"${m1.name}"`)
if (m1.eyebrow !== 'Kategori · AestheticBest Seller') failures.push(`katalog modal: eyebrow "${m1.eyebrow}"`)
if (m1.now !== 'Rp 149.000' || m1.off !== '-40%' || m1.was !== 'Rp 249.000' || m1.save !== 'Hemat Rp 100.000') failures.push(`katalog modal: price block wrong (${m1.now} ${m1.off} ${m1.was} ${m1.save})`)
if (m1.feats !== 3 || m1.featsHeading !== 'Fitur yang didapat') failures.push(`katalog modal: features ${m1.feats}/${m1.featsHeading}`)
if (!m1.demo || m1.demo.href !== 'https://diamengundang.id/demo/garden-001' || m1.demo.target !== '_blank' || !/noopener/.test(m1.demo.rel) || !/noreferrer/.test(m1.demo.rel) || !m1.demo.visible) failures.push(`katalog modal: demo link wrong (${JSON.stringify(m1.demo)})`)
if (!m1.checkout || m1.checkout.href !== 'https://app.diamengundang.id/checkout/garden-001/?coupon=DISKON50' || m1.checkout.target !== null) failures.push(`katalog modal: checkout link wrong (${JSON.stringify(m1.checkout)})`)
if (m1.note !== 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk; demo di tab baru.') failures.push(`katalog modal: note "${m1.note}"`)
if (m1.focusClass !== 'km-close') failures.push(`katalog modal: initial focus "${m1.focusClass}" (expected close button)`)
if (m1.htmlOverflow !== 'hidden' || m1.bodyOverflow !== 'hidden') failures.push(`katalog modal: scroll not locked (${m1.htmlOverflow}/${m1.bodyOverflow})`)
if (m1.docOverflow > 1) failures.push(`katalog modal: layout jump, doc overflow ${m1.docOverflow}px`)
await page.screenshot({ path: 'verification/katalog-modal-1440.png' })
await page.locator('.km-close').click()
await page.waitForTimeout(360)
const mClosed = await modalState()
if (mClosed.open) failures.push('katalog modal: X did not close dialog')
if (mClosed.active !== 'aesthetic-garden-001') failures.push(`katalog modal: focus not returned to opener after X (${mClosed.active})`)
if (mClosed.htmlOverflow === 'hidden' || mClosed.bodyOverflow === 'hidden') failures.push('katalog modal: scroll lock not released after close')
// Esc closes + returns focus.
await page.locator('#katalog .kcard[data-theme-id="aesthetic-serene"]').click()
await page.waitForSelector('dialog.kmodal[open]')
await page.waitForTimeout(300)
await page.keyboard.press('Escape')
await page.waitForTimeout(360)
const mEsc = await modalState()
if (mEsc.open || mEsc.active !== 'aesthetic-serene') failures.push(`katalog modal: Esc close/focus wrong (${JSON.stringify(mEsc)})`)
// Backdrop click closes.
await openGarden()
await page.mouse.click(24, 300)
await page.waitForTimeout(360)
const mBackdrop = await modalState()
if (mBackdrop.open || mBackdrop.active !== 'aesthetic-garden-001') failures.push(`katalog modal: backdrop close wrong (${JSON.stringify(mBackdrop)})`)
// Theme without demoUrl: demo button hidden, note without demo clause, checkout still present.
await page.locator('#katalog .kcard[data-theme-id="aesthetic-dusty-rose"]').click()
await page.waitForSelector('dialog.kmodal[open]')
await page.waitForTimeout(300)
const dusty = await modalState()
katalog.dusty = { demo: dusty.demo, note: dusty.note, checkout: dusty.checkout?.href }
if (dusty.demo !== null) failures.push(`katalog modal: Dusty Rose demo button should be hidden (${JSON.stringify(dusty.demo)})`)
if (dusty.note !== 'Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk.') failures.push(`katalog modal: no-demo note "${dusty.note}"`)
if (!dusty.checkout) failures.push('katalog modal: Dusty Rose checkout missing')
await page.keyboard.press('Escape')
await page.waitForTimeout(360)

// Demo click: opens new tab (stub), tracks demo_click via gtag + fbq, overlay stays hidden, main page stays.
const eventsOf = name => page.evaluate(n => (window.__events || []).filter(e => e.name === n), name)
const checkoutClicks = async () => (await eventsOf('checkout_click')).filter(e => e.via === 'gtag')
await openGarden()
const demoPopupP = page.context().waitForEvent('page', { timeout: 5000 })
await page.locator('.km-demo').click()
const demoPopup = await demoPopupP
await demoPopup.waitForLoadState('domcontentloaded').catch(() => {})
const demoPopupUrl = demoPopup.url()
await demoPopup.close()
await page.waitForTimeout(150)
const demoEvents = await eventsOf('demo_click')
const demoAfter = await page.evaluate(() => ({ overlayHidden: document.querySelector('.km-play').hidden, url: location.href }))
const demoGtag = demoEvents.find(e => e.via === 'gtag')
const demoFbq = demoEvents.find(e => e.via === 'fbq')
if (!demoPopupUrl.startsWith('https://diamengundang.id/demo/garden-001')) failures.push(`katalog demo: popup url ${demoPopupUrl}`)
if (demoEvents.length !== 2 || !demoGtag || !demoFbq) failures.push(`katalog demo: expected demo_click via gtag + fbq, got ${JSON.stringify(demoEvents)}`)
else {
  const p = demoGtag.params
  if (p.theme_id !== 'aesthetic-garden-001' || p.theme_name !== 'Garden 001' || p.category !== 'Aesthetic' || p.value !== 149000 || p.currency !== 'IDR') failures.push(`katalog demo: params wrong ${JSON.stringify(p)}`)
  if (demoGtag.cmd !== 'event' || demoFbq.cmd !== 'trackCustom') failures.push(`katalog demo: command wrong ${demoGtag.cmd}/${demoFbq.cmd}`)
}
if (!demoAfter.overlayHidden || demoAfter.url !== URL + '/') failures.push(`katalog demo: main page changed (${JSON.stringify(demoAfter)})`)
katalog.demo = { popupUrl: demoPopupUrl, events: demoEvents.length, params: demoGtag?.params ?? null }

// Cancel paths during checkout playback: Esc / X / pageshow(persisted) cancel the animation AND the pending navigation.
const playState = () => page.evaluate(() => {
  const d = document.querySelector('dialog.kmodal')
  const p = d.querySelector('.km-play')
  return {
    dialogOpen: d.open, overlayHidden: p.hidden, done: p.classList.contains('is-done'),
    cartOpacity: +getComputedStyle(p.querySelector('.kp-cart')).opacity,
    roadAnim: getComputedStyle(p, '::after').animationName, speedAnim: getComputedStyle(p.querySelector('.kp-cart'), '::before').animationName,
    roadBg: getComputedStyle(p, '::after').backgroundImage.slice(0, 40),
  }
})
const cancelLog = {}
// (a) Esc while playing.
let ev0 = (await checkoutClicks()).length
await page.locator('.km-checkout').click()
await page.waitForTimeout(450)
const playMid = await playState()
const ckMid = await checkoutClicks()
if (playMid.overlayHidden || !playMid.dialogOpen) failures.push(`katalog checkout: overlay not shown while playing (${JSON.stringify(playMid)})`)
if (!/kp-road/.test(playMid.roadAnim)) failures.push(`katalog checkout: dashed road animation missing (${playMid.roadAnim})`)
if (!/kp-speed/.test(playMid.speedAnim)) failures.push(`katalog checkout: speed lines animation missing (${playMid.speedAnim})`)
if (ckMid.length !== ev0 + 1) failures.push(`katalog checkout: expected 1 checkout_click before animation, got ${ckMid.length - ev0}`)
await page.keyboard.press('Escape')
await page.waitForTimeout(160)
const ckEsc = await playState()
if (!ckEsc.dialogOpen || !ckEsc.overlayHidden) failures.push(`katalog checkout: Esc did not cancel playback, dialog must stay open (${JSON.stringify(ckEsc)})`)
await page.waitForTimeout(3300)
const ckEscAfter = await page.evaluate(() => ({ url: location.href, dialogOpen: document.querySelector('dialog.kmodal').open }))
if (ckEscAfter.url !== URL + '/' || (await checkoutClicks()).length !== ev0 + 1) failures.push(`katalog checkout: Esc did not cancel navigation (${JSON.stringify(ckEscAfter)})`)
cancelLog.esc = { overlayHidden: ckEsc.overlayHidden, dialogOpen: ckEsc.dialogOpen, navCancelled: ckEscAfter.url === URL + '/' }
// (b) X while playing.
await page.locator('.km-checkout').click()
await page.waitForTimeout(350)
await page.locator('.km-close').click()
await page.waitForTimeout(160)
const ckX = await playState()
if (!ckX.dialogOpen || !ckX.overlayHidden) failures.push(`katalog checkout: X did not cancel playback (${JSON.stringify(ckX)})`)
await page.waitForTimeout(3300)
if ((await page.evaluate(() => location.href)) !== URL + '/' || (await checkoutClicks()).length !== ev0 + 2) failures.push('katalog checkout: X did not cancel navigation')
cancelLog.x = { overlayHidden: ckX.overlayHidden, dialogOpen: ckX.dialogOpen }
// (c) pageshow persisted (back/forward cache restore) resets playback.
await page.locator('.km-checkout').click()
await page.waitForTimeout(400)
await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
await page.waitForTimeout(160)
const ckPageShow = await playState()
if (!ckPageShow.dialogOpen || !ckPageShow.overlayHidden || ckPageShow.done) failures.push(`katalog checkout: pageshow(persisted) did not reset playback (${JSON.stringify(ckPageShow)})`)
await page.waitForTimeout(3300)
if ((await page.evaluate(() => location.href)) !== URL + '/' || (await checkoutClicks()).length !== ev0 + 3) failures.push('katalog checkout: pageshow reset did not cancel navigation')
cancelLog.pageshow = { overlayHidden: ckPageShow.overlayHidden, dialogOpen: ckPageShow.dialogOpen }
katalog.cancel = cancelLog

// Modifier click (Ctrl) is untouched: browser opens new tab, no checkout_click, no in-modal animation, main page stays.
const modifierPopupP = page.context().waitForEvent('page', { timeout: 5000 })
await page.locator('.km-checkout').click({ modifiers: ['Control'] })
let modifierPopup = null
try { modifierPopup = await modifierPopupP } catch { /* reported below */ }
await page.waitForTimeout(250)
const modState = await page.evaluate(() => ({ url: location.href, overlayHidden: document.querySelector('.km-play').hidden }))
if (!modifierPopup) failures.push('katalog checkout: Ctrl+click did not open a new tab (modifier click swallowed)')
else { await modifierPopup.waitForLoadState('domcontentloaded').catch(() => {}); await modifierPopup.close() }
if (modState.url !== URL + '/' || !modState.overlayHidden || (await checkoutClicks()).length !== ev0 + 3) failures.push(`katalog checkout: Ctrl+click was hijacked (${JSON.stringify(modState)})`)
katalog.modifier = { popupOpened: !!modifierPopup, overlayHidden: modState.overlayHidden }

// Full sequence: double click -> one checkout_click, no popup, "Thank You" phase, one same-tab navigation at 2.6-2.7s (2.2-3.0 window).
const box = await page.locator('.km-checkout').boundingBox()
const pagesBefore = page.context().pages().length
const evBeforeFlow = (await checkoutClicks()).length
const tNav = Date.now()
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
await page.waitForTimeout(Math.max(0, 520 - (Date.now() - tNav)))
const flowMid = await page.evaluate(() => {
  const p = document.querySelector('.km-play')
  const cart = p.querySelector('.kp-cart')
  const bag = p.querySelector('.kp-bag')
  return {
    hidden: p.hidden,
    bg: getComputedStyle(p).backgroundImage,
    cart: [cart.offsetWidth, cart.offsetHeight], bag: [bag.offsetWidth, bag.offsetHeight],
    scene: (() => { const s = p.querySelector('.kp-scene').getBoundingClientRect(); return [Math.round(s.width), Math.round(s.height)] })(),
    anchors: p.querySelectorAll('a, button').length,
    text: p.textContent,
    fallbackInBody: document.body.innerText.includes('Lanjut ke checkout'),
    roadBg: getComputedStyle(p, '::after').backgroundImage.slice(0, 60),
    roadAnim: getComputedStyle(p, '::after').animationName,
    speedAnim: getComputedStyle(p.querySelector('.kp-cart'), '::before').animationName,
    gridBg: getComputedStyle(p, '::before').backgroundImage.slice(0, 80),
    cartOpacity: +getComputedStyle(p.querySelector('.kp-cart')).opacity,
  }
})
const flowAll = await eventsOf('checkout_click')
const flowEvents = flowAll.filter(e => e.via === 'gtag')
const flowFbqEvents = flowAll.filter(e => e.via === 'fbq')
await page.waitForTimeout(Math.max(0, 2150 - (Date.now() - tNav)))
const flowThanks = await page.evaluate(() => {
  const p = document.querySelector('.km-play')
  const t = p.querySelector('.kp-thanks')
  return { done: p.classList.contains('is-done'), thanksOpacity: +getComputedStyle(t).opacity, thanksAnim: getComputedStyle(t).animationName, strong: t.querySelector('strong').textContent, sub: p.querySelector('.kp-sub').textContent, cartOpacity: +getComputedStyle(p.querySelector('.kp-cart')).opacity }
})
await page.waitForURL(CHECKOUT_HOST, { timeout: 5000 })
const navMs = Date.now() - tNav
const navPages = page.context().pages().length
const navUrl = page.url()
if (flowMid.hidden) failures.push('katalog checkout: overlay hidden at 520ms')
if (!/linear-gradient/.test(flowMid.bg)) failures.push(`katalog checkout: overlay gradient missing (${flowMid.bg})`)
if (flowMid.cart[0] !== 88 || flowMid.bag[0] !== 52 || flowMid.scene[1] !== 280) failures.push(`katalog checkout: scene sizes wrong ${JSON.stringify(flowMid)}`)
if (flowMid.anchors !== 0 || flowMid.fallbackInBody || /Lanjut ke checkout/i.test(flowMid.text)) failures.push('katalog checkout: fallback link or interactive element inside overlay')
if (!/repeating-linear-gradient/.test(flowMid.roadBg) || !/kp-road/.test(flowMid.roadAnim)) failures.push(`katalog checkout: dashed road missing (${flowMid.roadBg} / ${flowMid.roadAnim})`)
if (!/kp-speed/.test(flowMid.speedAnim)) failures.push('katalog checkout: speed lines missing')
if (flowMid.cartOpacity < 0.3) failures.push(`katalog checkout: cart not visible at 520ms (opacity ${flowMid.cartOpacity})`)
if (flowEvents.length !== evBeforeFlow + 1 || flowFbqEvents.length !== evBeforeFlow + 1) failures.push(`katalog checkout: double click fired ${flowEvents.length - evBeforeFlow} checkout_click (expected 1)`)
if (!flowThanks.done || flowThanks.thanksOpacity < 0.95 || flowThanks.strong !== 'Thank You') failures.push(`katalog checkout: Thank You phase wrong (${JSON.stringify(flowThanks)})`)
if (!/Mengarahkan ke halaman checkout/.test(flowThanks.sub)) failures.push(`katalog checkout: sub copy "${flowThanks.sub}"`)
if (navPages !== pagesBefore) failures.push(`katalog checkout: unexpected popup (${navPages - pagesBefore})`)
if (navMs < 2200 || navMs > 3000) failures.push(`katalog checkout: same-tab navigation at ${navMs}ms (expected 2200-3000)`)
if (!navUrl.startsWith('https://app.diamengundang.id/checkout/garden-001/?coupon=DISKON50')) failures.push(`katalog checkout: navigated to ${navUrl}`)
const flowGtag = flowEvents[flowEvents.length - 1]
katalog.flow = { mid: { cart: flowMid.cart, bag: flowMid.bag, scene: flowMid.scene, bg: flowMid.bg.slice(0, 70), road: flowMid.roadAnim, speed: flowMid.speedAnim }, thanks: flowThanks, navMs, navUrl, checkoutClicks: flowEvents.length - evBeforeFlow, popups: navPages - pagesBefore, gtagParams: flowGtag?.params ?? null }
if (!flowGtag || flowGtag.via !== 'gtag' || flowGtag.cmd !== 'event') failures.push('katalog checkout: checkout_click gtag call missing')
else {
  const p = flowGtag.params
  const f = flowFbqEvents[flowFbqEvents.length - 1]
  if (!f || f.cmd !== 'trackCustom' || JSON.stringify(f.params) !== JSON.stringify(p)) failures.push(`katalog checkout: checkout_click fbq call wrong ${JSON.stringify(f)}`)
  if (p.theme_id !== 'aesthetic-garden-001' || p.theme_name !== 'Garden 001' || p.category !== 'Aesthetic' || p.value !== 149000 || p.currency !== 'IDR') failures.push(`katalog checkout: checkout_click params wrong ${JSON.stringify(p)}`)
}

// Back to the app: catalog usable again (close modal if the browser restored it open).
await page.goBack()
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(200)
let backState = null
for (let i = 0; i < 4; i++) {
  backState = await page.evaluate(() => ({ open: !!document.querySelector('dialog.kmodal')?.open, overlayHidden: document.querySelector('.km-play')?.hidden ?? true, onLanding: location.pathname === '/' && !!document.querySelector('#katalog .kcard') }))
  if (!backState.open) break
  await page.keyboard.press('Escape')
  await page.waitForTimeout(360)
}
if (!backState?.onLanding) failures.push(`katalog checkout: goBack did not restore catalog (${JSON.stringify(backState)})`)
katalog.flow.goBack = backState

// /tema: page variant (h1, honest lead, back link, no "Lihat semua tema", heading levels, same catalog).
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL + '/tema')
await page.waitForSelector('.katalog-root .kcard')
await page.waitForTimeout(80)
const tema = await page.evaluate(() => {
  const h1s = [...document.querySelectorAll('h1')]
  const root = document.querySelector('.katalog-root')
  return {
    h1Count: h1s.length, h1: h1s[0]?.textContent ?? '', lead: document.querySelector('.tema-intro .lead-text')?.textContent ?? '',
    back: document.querySelector('.tema-back')?.getAttribute('href') ?? null, backText: document.querySelector('.tema-back')?.textContent.trim() ?? '',
    allLink: root.querySelectorAll('.k-all').length, catalogHeading: root.querySelector('.khead h2')?.textContent ?? '',
    sectionId: root.id, pageClass: root.classList.contains('ksec-page'), cards: root.querySelectorAll('.kcard').length,
    cardsPerRow: [...new Set([...root.querySelectorAll('.kcard')].map(c => Math.round(c.getBoundingClientRect().top)))].length,
    docOverflow: document.documentElement.scrollWidth - window.innerWidth,
  }
})
katalog.tema = tema
if (tema.h1Count !== 1 || tema.h1 !== 'Undangan Digital') failures.push(`katalog /tema: h1 wrong (${JSON.stringify(tema)})`)
if (!/contoh/i.test(tema.lead) || tema.lead.length < 30) failures.push(`katalog /tema: lead missing/not honest (${tema.lead})`)
if (tema.back !== '/' || !/Kembali ke beranda/.test(tema.backText)) failures.push(`katalog /tema: back link wrong (${tema.back} "${tema.backText}")`)
if (tema.allLink !== 0) failures.push('katalog /tema: "Lihat semua tema" link must be omitted on page variant')
if (tema.catalogHeading !== 'Pilih tema undanganmu.' || tema.sectionId !== '' || !tema.pageClass) failures.push(`katalog /tema: page variant wrong (${JSON.stringify(tema)})`)
if (tema.cards !== 8 || tema.docOverflow > 1) failures.push(`katalog /tema: cards ${tema.cards}, overflow ${tema.docOverflow}`)
await page.screenshot({ path: 'verification/katalog-tema-1440.png' })

// Leave the page on the landing URL for the existing decoration/reduced-motion checks that follow.
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.goto(URL)

// Accessibility of decorations and reduced motion.
if (await page.locator('.floating-feature').evaluateAll(els => els.some(el => !el.closest('[aria-hidden="true"]') || getComputedStyle(el).pointerEvents !== 'none'))) failures.push('Floating feature not decorative')
if (await page.locator('.hub-slot').evaluate(el => el.getAttribute('aria-hidden') !== 'true' || getComputedStyle(el).pointerEvents !== 'none')) failures.push('Hub diagram not decorative')
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(URL)
await page.waitForSelector('#testimoni .tst-card')
if (await page.locator('.floating-feature').first().evaluate(el => getComputedStyle(el).animationName) !== 'none') failures.push('Reduced motion ignored')
// (a) entrance content must be visible (final opacity) immediately under reduced motion.
const hidden = await page.evaluate(() => {
  const sel = ['.hero h1 .hero-line-inner', '.hero-actions', '.hero-description', '.hub-slot', '.floating-feature']
  const out = []
  for (const s of sel) {
    for (const el of document.querySelectorAll(s)) {
      if (getComputedStyle(el).display === 'none') continue
      const o = parseFloat(getComputedStyle(el).opacity)
      if (o < 0.05) out.push(`${s}:opacity=${getComputedStyle(el).opacity}`)
    }
  }
  return out
})
if (hidden.length) failures.push(`Reduced motion hides content: ${hidden.join(', ')}`)
// (b) hub diagram under reduced motion: dots hidden, no hub animation running, static diagram intact.
const hubReduced = await page.evaluate(async () => {
  await document.fonts.ready
  const dots = [...document.querySelectorAll('.hub-dot')]
  const slot = document.querySelector('.hub-slot')
  const animated = [...document.querySelectorAll('.hub-slot, .hub-slot *')].filter(el => getComputedStyle(el).animationName !== 'none').map(el => `${el.className}:${getComputedStyle(el).animationName}`)
  const hubAnims = document.getAnimations().filter(a => a.effect?.target && slot.contains(a.effect.target) && a.timeline === document.timeline).map(a => a.animationName || 'anim')
  const card = document.querySelector('.hub-card').getBoundingClientRect()
  const img = document.querySelector('.hub-phone')
  return {
    dots: dots.length,
    dotsHidden: dots.length === 8 && dots.every(d => getComputedStyle(d).display === 'none'),
    animated,
    hubAnims,
    card: card.width > 0 && card.height > 0,
    pills: document.querySelectorAll('.hub-pill').length,
    paths: document.querySelectorAll('.hub-lines path').length,
    breath: getComputedStyle(document.querySelector('.hub-breath')).opacity,
    imgLoaded: img.complete && img.naturalWidth > 0,
  }
})
if (!hubReduced.dotsHidden) failures.push('Reduced motion: hub dots not hidden')
if (hubReduced.animated.length) failures.push(`Reduced motion: hub animations running (${hubReduced.animated.join(', ')})`)
if (hubReduced.hubAnims.length) failures.push(`Reduced motion: hub animations active (${hubReduced.hubAnims.join(', ')})`)
if (!hubReduced.card || hubReduced.pills !== 4 || hubReduced.paths !== 4) failures.push('Reduced motion: static diagram incomplete')
if (hubReduced.breath !== '0') failures.push(`Reduced motion: breath glow visible (${hubReduced.breath})`)
if (!hubReduced.imgLoaded) failures.push('Reduced motion: hub photo not loaded')
if (await page.locator('.border-beam').evaluateAll(els => els.some(el => getComputedStyle(el).display !== 'none'))) failures.push('CTA border beam visible under reduced motion')
const tickerReduced = await page.evaluate(() => ({
  anim: getComputedStyle(document.querySelector('.ticker-track')).animationName,
  dup: getComputedStyle(document.querySelectorAll('.ticker-list')[1]).display,
  scrollable: getComputedStyle(document.querySelector('.ticker-viewport')).overflowX,
}))
if (tickerReduced.anim !== 'none') failures.push('Ticker animates under reduced motion')
if (tickerReduced.dup !== 'none') failures.push('Ticker duplicate visible under reduced motion')
if (tickerReduced.scrollable !== 'auto') failures.push('Ticker not manually scrollable under reduced motion')
const tstReduced = await page.evaluate(() => {
  const sec = document.querySelector('#testimoni')
  const track = sec?.querySelector('.tst-track')
  const bar = sec?.querySelector('.tst-prog i')
  return { scrollBehavior: track ? getComputedStyle(track).scrollBehavior : null, barTransition: bar ? getComputedStyle(bar).transitionDuration : null }
})
if (tstReduced.scrollBehavior !== 'auto') failures.push(`Reduced motion: testimoni track scroll-behavior is ${tstReduced.scrollBehavior} (expected auto)`)
if (tstReduced.barTransition !== '0s') failures.push(`Reduced motion: testimoni progress still transitions (${tstReduced.barTransition})`)
await page.keyboard.press('Tab')
if (await page.evaluate(() => document.activeElement?.textContent) !== 'Lewati navigasi') failures.push('Skip link not first')

// ---------- Katalog under reduced motion (still emulated; 1440x900; stub routes + analytics stub active) ----------
await page.goto(URL)
await page.waitForSelector('#katalog .kcard')
await page.waitForTimeout(80)
const rmProbe = () => page.evaluate(() => {
  const root = document.querySelector('#katalog')
  const cards = [...root.querySelectorAll('.kcard')]
  const more = root.querySelector('.kmore')
  return {
    cards: cards.length, status: root.querySelector('.kstatus')?.textContent ?? '',
    cardOpacity: Math.min(...cards.map(c => +getComputedStyle(c).opacity)),
    entering: cards.filter(c => c.classList.contains('is-in')).length,
    cardAnims: cards.filter(c => getComputedStyle(c).animationName !== 'none').length,
    leaving: root.querySelector('.kgrid').classList.contains('is-leaving'),
    moreHidden: more.hidden, moreDisabled: more.disabled, moreText: more.textContent.trim(), spinner: !!more.querySelector('.k-spin'),
    spinAnim: more.querySelector('.k-spin') ? getComputedStyle(more.querySelector('.k-spin')).animationName : 'none',
  }
})
const rm0 = await rmProbe()
if (rm0.cards !== 8 || rm0.cardOpacity < 0.99 || rm0.cardAnims !== 0) failures.push(`katalog reduced motion: initial cards not static/visible (${JSON.stringify(rm0)})`)
await page.locator('#katalog .ktab', { hasText: 'Platinum' }).click()
await page.waitForTimeout(50)
const rm1 = await rmProbe()
if (rm1.cards !== 8 || rm1.status !== 'Menampilkan 8 dari 9 tema' || rm1.leaving || rm1.entering !== 0 || rm1.cardOpacity < 0.99 || rm1.cardAnims !== 0) failures.push(`katalog reduced motion: tab switch not instant (${JSON.stringify(rm1)})`)
await page.locator('#katalog .kmore').click()
await page.waitForTimeout(60)
const rmLoad = await rmProbe()
if (!rmLoad.moreDisabled || !rmLoad.moreText.includes('Memuat') || rmLoad.spinAnim !== 'none') failures.push(`katalog reduced motion: loading state animates or missing (${JSON.stringify(rmLoad)})`)
await page.waitForTimeout(280)
const rm2 = await rmProbe()
if (rm2.cards !== 9 || rm2.status !== 'Menampilkan 9 dari 9 tema' || !rm2.moreHidden || rm2.entering !== 0 || rm2.cardAnims !== 0) failures.push(`katalog reduced motion: load more not instant at 250ms (${JSON.stringify(rm2)})`)
const aurora = '#katalog .kcard[data-theme-id="platinum-aurora"]'
await page.locator(aurora).click()
await page.waitForSelector('dialog.kmodal[open]')
await page.waitForTimeout(80)
const rmDialogAnims = await page.evaluate(() => {
  const d = document.querySelector('dialog.kmodal')
  return { open: d.open, closing: d.classList.contains('is-closing'), anim: getComputedStyle(d).animationName, backdrop: getComputedStyle(d, '::backdrop').animationName, focus: document.activeElement?.className }
})
if (!rmDialogAnims.open || rmDialogAnims.anim !== 'none' || rmDialogAnims.backdrop !== 'none' || rmDialogAnims.focus !== 'km-close') failures.push(`katalog reduced motion: dialog open not instant (${JSON.stringify(rmDialogAnims)})`)
await page.keyboard.press('Escape')
await page.waitForTimeout(80)
const rmClosed = await page.evaluate(() => ({ open: document.querySelector('dialog.kmodal').open, active: document.activeElement?.dataset?.themeId ?? '' }))
if (rmClosed.open || rmClosed.active !== 'platinum-aurora') failures.push(`katalog reduced motion: dialog close not instant/focus not returned (${JSON.stringify(rmClosed)})`)
// Checkout under reduced motion: static Thank You (no cart/bag/road), single nav ~0.6s.
await page.locator(aurora).click()
await page.waitForSelector('dialog.kmodal[open]')
await page.waitForTimeout(80)
await page.evaluate(() => { window.__events = [] })
const rmT0 = Date.now()
await page.locator('.km-checkout').click()
await page.waitForTimeout(160)
const rmPlay = await page.evaluate(() => {
  const p = document.querySelector('.km-play')
  const t = p.querySelector('.kp-thanks')
  return {
    hidden: p.hidden, isRM: p.classList.contains('is-rm'), cart: getComputedStyle(p.querySelector('.kp-cart')).display, bag: getComputedStyle(p.querySelector('.kp-bag')).display,
    thanksOpacity: +getComputedStyle(t).opacity, thanksAnim: getComputedStyle(t).animationName, thanksText: t.querySelector('strong').textContent, thanksSize: getComputedStyle(t.querySelector('strong')).fontSize,
    roadDisplay: getComputedStyle(p, '::after').display,
    animated: [p, ...p.querySelectorAll('*')].filter(el => getComputedStyle(el).animationName !== 'none').length,
    anchors: p.querySelectorAll('a, button').length, fallback: document.body.innerText.includes('Lanjut ke checkout'),
    clicks: (window.__events || []).filter(e => e.name === 'checkout_click').length, gtagClicks: (window.__events || []).filter(e => e.name === 'checkout_click' && e.via === 'gtag').length,
  }
})
await page.waitForURL(CHECKOUT_HOST, { timeout: 5000 })
const rmNavMs = Date.now() - rmT0
const rmNavUrl = page.url()
if (rmPlay.hidden || !rmPlay.isRM) failures.push(`katalog reduced motion: checkout overlay missing .is-rm (${JSON.stringify(rmPlay)})`)
if (rmPlay.cart !== 'none' || rmPlay.bag !== 'none' || rmPlay.thanksOpacity < 0.99 || rmPlay.thanksAnim !== 'none' || rmPlay.animated !== 0 || rmPlay.roadDisplay !== 'none') failures.push(`katalog reduced motion: overlay not static Thank You (${JSON.stringify(rmPlay)})`)
if (rmPlay.thanksText !== 'Thank You' || rmPlay.thanksSize !== '32px') failures.push(`katalog reduced motion: Thank You text/size wrong (${rmPlay.thanksText}/${rmPlay.thanksSize})`)
if (rmPlay.anchors !== 0 || rmPlay.fallback) failures.push('katalog reduced motion: overlay has fallback link or controls')
if (rmPlay.gtagClicks !== 1 || rmPlay.clicks !== 2) failures.push(`katalog reduced motion: checkout_click count ${rmPlay.clicks}`)
if (rmNavMs < 400 || rmNavMs > 1600) failures.push(`katalog reduced motion: checkout navigation at ${rmNavMs}ms (expected ~600)`)
if (!rmNavUrl.startsWith('https://app.diamengundang.id/checkout/aurora/')) failures.push(`katalog reduced motion: navigated to ${rmNavUrl}`)
katalog.rm = { initial: rm0.status, tab: rm1.status, loadMore: rm2.status, dialog: rmDialogAnims, play: rmPlay, navMs: rmNavMs, navUrl: rmNavUrl }

// ---------- Fitur Undangan Website (approved Varian A; visual source wireframes/fitur) ----------
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.goto(URL)
const fitur = { units: null, widths: [], motion: null, offscreen: null, hidden: null, reduced: null, fallback: null }

// Pure modules: planner has no holes for counts 1..12, approved 10-feature layout, countdown helper, icon fallback.
const fiturUnits = await page.evaluate(async () => {
  const { planBento } = await import('/src/components/features-bento.ts')
  const { getFeatures } = await import('/src/data/features.ts')
  const { getCountdownTarget, countdownParts, formatCountdownLabel } = await import('/src/lib/countdown.ts')
  const { resolveFeatureIcon } = await import('/src/components/feature-icons.ts')
  const KEYS = ['rsvp', 'countdown', 'qr', 'maps', 'musik', 'galeri', 'love', 'gift', 'dresscode', 'wa', 'live', 'bukutamu', 'misteri']
  const mk = n => Array.from({ length: n }, (_, i) => ({ id: `f${i}`, featureKey: KEYS[i % KEYS.length], icon: 'heart', title: `Fitur ${i + 1}`, description: 'Deskripsi', order: i + 1 }))
  // Simulate CSS grid auto-placement (flow row, sparse) on the 12-column bento; count uncovered cells.
  const holes = placements => {
    const occ = new Set()
    let cr = 0, cc = 0
    for (const p of placements) {
      const fits = (r, c) => {
        if (c + p.span > 12) return false
        for (let y = r; y < r + p.rows; y++) for (let x = c; x < c + p.span; x++) if (occ.has(`${y},${x}`)) return false
        return true
      }
      while (!fits(cr, cc)) { cc++; if (cc + p.span > 12) { cc = 0; cr++ } }
      for (let y = cr; y < cr + p.rows; y++) for (let x = cc; x < cc + p.span; x++) occ.add(`${y},${x}`)
      cc += p.span
      if (cc >= 12) { cr++; cc = 0 }
    }
    let maxRow = 0
    for (const k of occ) maxRow = Math.max(maxRow, +k.split(',')[0] + 1)
    let missing = 0
    for (let y = 0; y < maxRow; y++) for (let x = 0; x < 12; x++) if (!occ.has(`${y},${x}`)) missing++
    return missing
  }
  const perCount = []
  for (let n = 1; n <= 12; n++) {
    const p = planBento(mk(n))
    const large = p.filter(x => x.large)
    perCount.push({
      n, placed: p.length, unique: new Set(p.map(x => x.feature.id)).size, large: large.length,
      largeMini: large.every(x => x.mini !== null), smallNoMini: p.filter(x => !x.large).every(x => x.mini === null),
      spans: p.every(x => x.span >= 1 && x.span <= 12 && (x.rows === 1 || x.rows === 2)),
      holes: holes(p),
    })
  }
  const ten = planBento(mk(10))
  const features = await getFeatures()
  const now = new Date('2026-12-21T03:00:00Z')
  const target = getCountdownTarget(now)
  const parts = countdownParts(target, now)
  const liveTarget = getCountdownTarget()
  const liveParts = countdownParts(liveTarget)
  const fallback = resolveFeatureIcon('tidak-ada')
  return {
    perCount,
    ten: { orders: ten.map(x => x.feature.order), layout: ten.map(x => `${x.large ? 'L' : 'S'}:${x.span}x${x.rows}:${x.cls || '-'}`), lastOdd: ten.map(x => x.lastOdd), largeKeys: ten.filter(x => x.large).map(x => x.feature.featureKey) },
    features: { count: features.length, orders: features.map(f => f.order), titles: features.map(f => f.title), miniKeys: features.filter(f => ['rsvp', 'countdown', 'qr'].includes(f.featureKey)).map(f => f.featureKey) },
    countdown: { iso: target.toISOString(), label: formatCountdownLabel(target), parts, liveMs: liveTarget.getTime() - Date.now(), livePositive: liveParts[0] * 86400 + liveParts[1] * 3600 + liveParts[2] * 60 + liveParts[3] },
    iconFallback: fallback === resolveFeatureIcon('') && fallback !== resolveFeatureIcon('heart'),
  }
})
fitur.units = fiturUnits
for (const c of fiturUnits.perCount) {
  if (c.placed !== c.n || c.unique !== c.n) failures.push(`fitur planner: count ${c.n} placed ${c.placed}/${c.unique}`)
  if (c.holes !== 0) failures.push(`fitur planner: count ${c.n} leaves ${c.holes} grid holes`)
  if (c.large !== Math.min(3, c.n) || !c.largeMini || !c.smallNoMini || !c.spans) failures.push(`fitur planner: count ${c.n} roles wrong ${JSON.stringify(c)}`)
}
const tenLayout = ['L:7x2:-', 'L:5x2:-', 'L:6x2:-', 'S:3x1:-', 'S:3x1:-', 'S:3x1:-', 'S:3x1:-', 'S:4x1:-', 'S:4x1:-', 'S:4x1:-']
if (JSON.stringify(fiturUnits.ten.layout) !== JSON.stringify(tenLayout) || fiturUnits.ten.largeKeys.join(',') !== 'rsvp,countdown,qr' || !fiturUnits.ten.lastOdd[9] || fiturUnits.ten.lastOdd.slice(0, 9).some(Boolean)) failures.push(`fitur planner: 10-feature layout wrong ${JSON.stringify(fiturUnits.ten)}`)
const tenTitles = ['RSVP & Ucapan', 'Countdown Timer', 'QR Check-in', 'Google Maps', 'Musik', 'Photo Gallery', 'Love Story', 'Wedding Gift', 'Dresscode', 'Kirim via WhatsApp']
if (fiturUnits.features.count !== 10 || JSON.stringify(fiturUnits.features.titles) !== JSON.stringify(tenTitles) || fiturUnits.features.orders.some((o, i) => o !== i + 1) || fiturUnits.features.miniKeys.join(',') !== 'rsvp,countdown,qr') failures.push(`fitur data: 10 features/order/keys wrong ${JSON.stringify(fiturUnits.features)}`)
const cdU = fiturUnits.countdown
if (cdU.iso !== '2027-04-24T02:00:00.000Z' || cdU.label !== 'Sabtu, 24 April 2027 · 09.00 WIB' || cdU.parts.join(',') !== '123,23,0,0') failures.push(`fitur countdown helper: derived target/label wrong ${JSON.stringify(cdU)}`)
if (!(cdU.liveMs > 0) || !(cdU.livePositive > 0)) failures.push(`fitur countdown helper: live target not in the future (${cdU.liveMs}ms, ${cdU.livePositive}s)`)
if (!fiturUnits.iconFallback) failures.push('fitur icons: unknown icon name does not fall back to neutral icon')

// 9 widths: section after catalog and before FAQ, 10 features, no overflow/clipping/spill, no grid holes, alternation kept.
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#fitur .fit-tile')
  await page.evaluate(() => document.querySelector('#fitur').scrollIntoView({ block: 'start' }))
  await page.waitForFunction(() => document.querySelector('#fitur')?.classList.contains('is-in'), null, { timeout: 3000 }).catch(() => {})
  await page.waitForTimeout(1100)
  const r = await page.evaluate(() => {
    const root = document.querySelector('#fitur')
    const katalog = document.querySelector('#katalog'), bukutamu = document.querySelector('#bukutamu'), ulasan = document.querySelector('#ulasan'), faq = document.querySelector('#faq'), lead = document.querySelector('#form-lead')
    const bento = root.querySelector('.fit-bento')
    const tiles = [...root.querySelectorAll('.fit-tile')]
    const minis = [...root.querySelectorAll('.mini')]
    const issues = []
    const rect = el => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height } }
    const inside = (a, b, tol = 1.5) => a.l >= b.l - tol && a.r <= b.r + tol && a.t >= b.t - tol && a.b <= b.b + tol
    const precedes = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))
    const bg = el => getComputedStyle(el).backgroundColor
    const orderOk = precedes(katalog, root) && precedes(root, bukutamu) && precedes(bukutamu, ulasan) && precedes(ulasan, faq) && precedes(faq, lead)
    if (!orderOk) issues.push('section order (catalog > fitur > bukutamu > ulasan > faq > form-lead)')
    const bgs = [bg(katalog), bg(root), bg(bukutamu), bg(ulasan), bg(faq), bg(lead)]
    const alternates = bgs[0] === 'rgb(255, 255, 255)' && bgs[1] === 'rgb(248, 250, 252)' && bgs[2] === 'rgb(255, 255, 255)' && bgs[3] === 'rgb(248, 250, 252)' && bgs[4] === 'rgb(255, 255, 255)' && bgs[5] === 'rgb(248, 250, 252)'
    if (!alternates) issues.push(`band alternation broken ${bgs.join(' | ')}`)
    const h2 = root.querySelector('h2')
    const large = tiles.filter(t => t.dataset.large === 'true'), small = tiles.filter(t => t.dataset.large !== 'true')
    if (tiles.length !== 10 || large.length !== 3 || small.length !== 7) issues.push(`tiles ${tiles.length} (large ${large.length}, small ${small.length})`)
    if (root.querySelector('.fit-eyebrow')?.textContent !== 'Fitur') issues.push('eyebrow')
    if (h2?.textContent !== 'Semua yang tamu butuhkan, dalam satu tautan.') issues.push('h2 copy')
    if (!root.querySelector('.fit-lead')?.textContent.startsWith('Kirim undangan lewat WhatsApp')) issues.push('lead copy')
    if (tiles.some(t => !t.closest('ul.fit-bento[role="list"]') || !t.querySelector('h3')?.textContent.trim() || !t.querySelector('p')?.textContent.trim())) issues.push('tile list/h3/p')
    if (large.map(t => t.dataset.key).join(',') !== 'rsvp,countdown,qr') issues.push(`large tile keys ${large.map(t => t.dataset.key).join(',')}`)
    if (large.some(t => t.querySelectorAll('.mini').length !== 1) || small.some(t => t.querySelector('.mini'))) issues.push('mini-UI placement')
    if (minis.length !== 3 || minis.some(m => m.getAttribute('aria-hidden') !== 'true')) issues.push('mini-UI aria-hidden')
    if (root.querySelectorAll('a, button, input, select, textarea, [tabindex]').length !== 0) issues.push('focusable decoration')
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (docOverflow > 1) issues.push(`doc overflow ${docOverflow}px`)
    if (root.scrollWidth > root.clientWidth + 1) issues.push(`section overflow ${root.scrollWidth - root.clientWidth}px`)
    const cs = getComputedStyle(bento)
    const cols = cs.gridTemplateColumns.split(' ').length
    const expectCols = window.innerWidth >= 768 ? 12 : 2
    if (cols !== expectCols) issues.push(`bento columns ${cols} (want ${expectCols})`)
    const bentoRect = rect(bento)
    for (const t of tiles) {
      const tb = rect(t)
      if (tb.l < bentoRect.l - 1 || tb.r > bentoRect.r + 1 || tb.t < bentoRect.t - 1 || tb.b > bentoRect.b + 1) issues.push(`tile outside bento: ${t.dataset.featureId}`)
    }
    // No holes/overlaps: inflate every tile by half the column/row gap (clipped to the bento box) so
    // adjacent tracks meet at the gap center; the bento area must then be covered exactly once.
    const colGap = parseFloat(cs.columnGap) || 0, rowGap = parseFloat(cs.rowGap) || 0
    const inflated = tiles.map(t => rect(t)).map(b => ({
      l: Math.max(bentoRect.l, b.l - colGap / 2), r: Math.min(bentoRect.r, b.r + colGap / 2),
      t: Math.max(bentoRect.t, b.t - rowGap / 2), b: Math.min(bentoRect.b, b.b + rowGap / 2),
    }))
    const xs = [...new Set([bentoRect.l, bentoRect.r, ...inflated.flatMap(b => [b.l, b.r])])].sort((a, b) => a - b)
    const ys = [...new Set([bentoRect.t, bentoRect.b, ...inflated.flatMap(b => [b.t, b.b])])].sort((a, b) => a - b)
    let holes = 0, overlaps = 0, holeAt = '', overlapAt = ''
    for (let i = 0; i < xs.length - 1; i++) {
      if (xs[i + 1] - xs[i] < 1) continue
      for (let j = 0; j < ys.length - 1; j++) {
        if (ys[j + 1] - ys[j] < 1) continue
        const mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2
        let cover = 0
        for (const b of inflated) if (mx > b.l && mx < b.r && my > b.t && my < b.b) cover++
        if (cover === 0) { holes++; holeAt ||= `x=${Math.round(mx)},y=${Math.round(my)}` }
        else if (cover > 1) { overlaps++; overlapAt ||= `x=${Math.round(mx)},y=${Math.round(my)}` }
      }
    }
    if (holes) issues.push(`grid holes: ${holes} cells (first at ${holeAt})`)
    if (overlaps) issues.push(`grid overlaps: ${overlaps} cells (first at ${overlapAt})`)
    // No clipped tile text and no mini-UI spilling out of its tile.
    for (const t of tiles) {
      const tb = rect(t)
      const id = t.dataset.featureId
      if (t.scrollHeight > t.clientHeight + 1) issues.push(`${id}: tile content overflows (${t.scrollHeight}>${t.clientHeight})`)
      for (const el of t.querySelectorAll('h3, p, .fit-ico, .mini, .mr-head, .mr-view, .qs-scan, .qs-title, .qs-note, .qs-stack, .qs-guest, .qs-wait, .cd-grid, .cd-date, .cd-cell')) {
        if (el.closest('.mr-view') && !el.classList.contains('mr-view')) continue
        const eb = rect(el)
        if (eb.w < 0.5 || eb.h < 0.5) continue
        if (!inside(eb, tb)) issues.push(`${id}: ${el.className || el.tagName} outside tile`)
        if (el.scrollWidth > el.clientWidth + 1) issues.push(`${id}: ${el.className || el.tagName} horizontal overflow (${el.scrollWidth}>${el.clientWidth})`)
      }
      for (const el of t.querySelectorAll('.mr-view .mr-txt b, .mr-view .mr-txt i, .mr-view .mr-chip, .mr-head *')) {
        const eb = rect(el)
        if (eb.w < 0.5 || eb.h < 0.5) continue
        if (el.scrollWidth > el.clientWidth + 1) issues.push(`${id}: ${el.className || el.tagName} text overflow (${el.scrollWidth}>${el.clientWidth})`)
        if (el.closest('.mr-view')) {
          const view = rect(el.closest('.mr-view'))
          if (eb.l < view.l - 1 || eb.r > view.r + 1) issues.push(`${id}: ${el.className || el.tagName} outside mr-view`)
        }
      }
      for (const mini of t.querySelectorAll('.mini')) {
        const mb = rect(mini)
        if (!inside(mb, tb)) issues.push(`${id}: ${mini.dataset.mini} mini-UI spills out of tile`)
        if (mini.scrollWidth > mini.clientWidth + 1) issues.push(`${id}: ${mini.dataset.mini} mini-UI horizontal spill (${mini.scrollWidth}>${mini.clientWidth})`)
        if (mini.scrollHeight > mini.clientHeight + 1) issues.push(`${id}: ${mini.dataset.mini} mini-UI vertical spill (${mini.scrollHeight}>${mini.clientHeight})`)
      }
    }
    return { tiles: tiles.length, large: large.length, cols, docOverflow, orderOk, alternates, issues }
  })
  fitur.widths.push({ width, ...r })
  if (r.issues.length) failures.push(`fitur ${width}: ${r.issues.join('; ')}`)
}

// Motion at 1440: QR name swaps, RSVP counter ignores "Berhalangan", countdown ticks and stays > 0,
// mutations stay inside mini-UIs (no per-second re-render of the section).
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#fitur .fit-tile')
await page.evaluate(() => document.querySelector('#fitur').scrollIntoView({ block: 'center' }))
await page.waitForFunction(() => document.querySelector('#fitur')?.classList.contains('is-live'), null, { timeout: 3000 })
const motionStart = Date.now()
await page.evaluate(() => {
  window.__fitMut = []
  const root = document.querySelector('#fitur')
  window.__fitObs = new MutationObserver(list => {
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement
      const mini = el?.closest('.mini')
      window.__fitMut.push(mini ? mini.dataset.mini : `OUTSIDE:${m.target.nodeName}`)
    }
  })
  window.__fitObs.observe(root, { subtree: true, childList: true, characterData: true, attributes: true })
})
const fitSamples = []
const fitNames = new Set()
while (Date.now() - motionStart < 11400) {
  const s = await page.evaluate(() => {
    const root = document.querySelector('#fitur')
    const cd = root.querySelector('[data-mini="countdown"]'), rsvp = root.querySelector('[data-mini="rsvp"]'), qr = root.querySelector('[data-mini="qr"]')
    const num = k => +(cd?.querySelector(`[data-cd="${k}"]`)?.textContent || 0)
    return {
      step: +(rsvp?.dataset.step || 0), count: +(rsvp?.querySelector('[data-count]')?.textContent || 0),
      name: qr?.querySelector('[data-name]')?.textContent || '', time: qr?.querySelector('[data-time]')?.textContent || '',
      cd: [num('d'), num('h'), num('m'), num('s')], target: +(cd?.dataset.target || 0), label: cd?.querySelector('.cd-date')?.textContent || '',
    }
  })
  if (s.name) fitNames.add(s.name)
  fitSamples.push({ t: Date.now() - motionStart, ...s })
  await page.waitForTimeout(250)
}
const fitMuts = await page.evaluate(() => { window.__fitObs.disconnect(); return window.__fitMut })
const fitQrNames = [...fitNames]
const fitQrAllowed = ['Rani Wijaya', 'Bagas Pratama', 'Sinta Dewi']
if (fitQrNames.length < 2 || fitQrNames.some(n => !fitQrAllowed.includes(n)) || fitSamples.some(s => !s.name || !s.time)) failures.push(`fitur motion: QR guest loop did not cycle names (${fitQrNames.join(', ')})`)
const fitStepExpect = { 0: 128, 1: 128, 2: 129 }
const fitBadRsvp = fitSamples.filter(s => fitStepExpect[s.step] !== s.count)
const fitStepsSeen = [...new Set(fitSamples.map(s => s.step))].sort()
const fitRsvpTransitions = []
for (let i = 1; i < fitSamples.length; i++) {
  const a = fitSamples[i - 1], b = fitSamples[i]
  if (a.step !== b.step) fitRsvpTransitions.push(`${a.step}->${b.step}:${a.count}->${b.count}`)
}
const fitBerh = fitRsvpTransitions.filter(t => t.startsWith('0->1:'))
if (fitStepsSeen.join(',') !== '0,1,2' || fitBadRsvp.length) failures.push(`fitur motion: RSVP step/count wrong (${JSON.stringify(fitBadRsvp.slice(0, 3))})`)
if (!fitBerh.length || fitBerh.some(t => !t.endsWith(':128->128'))) failures.push(`fitur motion: RSVP counter rose for Berhalangan (${fitBerh.join(', ') || 'transition not seen'})`)
if (!fitRsvpTransitions.some(t => t.startsWith('1->2:128->129'))) failures.push(`fitur motion: RSVP counter did not rise for attending guest (${fitRsvpTransitions.join(', ')})`)
const fitCdTotals = fitSamples.map(s => s.cd[0] * 86400 + s.cd[1] * 3600 + s.cd[2] * 60 + s.cd[3])
const fitCdSecs = [...new Set(fitSamples.map(s => s.cd[3]))]
const fitTarget = fitSamples[0].target
const fitLabel = fitSamples[0].label
const fitWib = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(fitTarget))
const part = type => fitWib.find(p => p.type === type)?.value
const fitLabelOk = fitLabel === `${part('weekday')}, ${part('day')} ${part('month')} ${part('year')} · 09.00 WIB` && part('weekday') === 'Sabtu' && part('hour') === '09' && part('minute') === '00'
if (fitCdSecs.length < 2) failures.push(`fitur motion: countdown seconds did not tick (${fitCdSecs.join(',')})`)
if (fitCdTotals.some(v => !(v > 0))) failures.push('fitur motion: countdown reached zero')
if (!(fitTarget > Date.now()) || !fitLabelOk) failures.push(`fitur motion: countdown target/label not a future Saturday 09.00 WIB (${fitTarget}, "${fitLabel}")`)
const fitMutCounts = {}
for (const m of fitMuts) fitMutCounts[m] = (fitMutCounts[m] || 0) + 1
if (fitMuts.some(m => m.startsWith('OUTSIDE'))) failures.push(`fitur motion: section/tiles re-rendered outside mini-UIs (${fitMuts.filter(m => m.startsWith('OUTSIDE')).slice(0, 5).join(', ')})`)
if (!(fitMutCounts.countdown > 0)) failures.push('fitur motion: countdown did not update in its mini-UI')
fitur.motion = { samples: fitSamples.length, qrNames: fitQrNames, rsvpSteps: fitStepsSeen, rsvpTransitions: fitRsvpTransitions.slice(0, 8), countdownSeconds: fitCdSecs.length, targetISO: new Date(fitTarget).toISOString(), label: fitLabel, mutations: fitMutCounts }

// Loops pause off-screen: class, computed play-state, and frozen countdown/RSVP/QR values.
const fitPaused1 = await page.evaluate(() => {
  const root = document.querySelector('#fitur')
  return {
    live: root.classList.contains('is-live'),
    play: [...root.querySelectorAll('.qs-sweep, .qs-code, .qs-ok, .qs-guest, .qs-wait')].map(el => getComputedStyle(el).animationPlayState),
    sec: root.querySelector('[data-cd="s"]')?.textContent, step: root.querySelector('[data-mini="rsvp"]')?.dataset.step,
    guest: root.querySelector('[data-mini="qr"]')?.dataset.guest,
  }
})
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForFunction(() => !document.querySelector('#fitur')?.classList.contains('is-live'), null, { timeout: 2000 }).catch(() => {})
const fitOff1 = await page.evaluate(() => {
  const root = document.querySelector('#fitur')
  return {
    live: root.classList.contains('is-live'),
    play: [...root.querySelectorAll('.qs-sweep, .qs-code, .qs-ok, .qs-guest, .qs-wait')].map(el => getComputedStyle(el).animationPlayState),
    sec: root.querySelector('[data-cd="s"]')?.textContent, step: root.querySelector('[data-mini="rsvp"]')?.dataset.step,
    guest: root.querySelector('[data-mini="qr"]')?.dataset.guest,
  }
})
await page.waitForTimeout(1700)
const fitOff2 = await page.evaluate(() => {
  const root = document.querySelector('#fitur')
  return { live: root.classList.contains('is-live'), sec: root.querySelector('[data-cd="s"]')?.textContent, step: root.querySelector('[data-mini="rsvp"]')?.dataset.step, guest: root.querySelector('[data-mini="qr"]')?.dataset.guest }
})
if (fitOff1.live || fitOff1.play.some(p => p !== 'paused')) failures.push(`fitur offscreen: loops not paused (${JSON.stringify(fitOff1)})`)
if (fitOff1.sec !== fitOff2.sec || fitOff1.step !== fitOff2.step || fitOff1.guest !== fitOff2.guest) failures.push(`fitur offscreen: loops still advanced (${JSON.stringify(fitOff1)} -> ${JSON.stringify(fitOff2)})`)
await page.evaluate(() => document.querySelector('#fitur').scrollIntoView({ block: 'center' }))
await page.waitForFunction(() => document.querySelector('#fitur')?.classList.contains('is-live'), null, { timeout: 2000 }).catch(() => {})
await page.waitForTimeout(1400)
const fitOn = await page.evaluate(() => {
  const root = document.querySelector('#fitur')
  return { live: root.classList.contains('is-live'), play: getComputedStyle(root.querySelector('.qs-guest')).animationPlayState, sec: root.querySelector('[data-cd="s"]')?.textContent }
})
if (!fitOn.live || fitOn.play !== 'running' || fitOn.sec === fitOff2.sec) failures.push(`fitur offscreen: loops did not resume on return (${JSON.stringify(fitOn)} vs ${fitOff2.sec})`)
fitur.offscreen = { before: fitPaused1, off1: fitOff1, off2: fitOff2, resumed: fitOn }

// Document hidden pauses the loops too (simulated visibilitychange).
const fitHidden = await page.evaluate(async () => {
  const root = document.querySelector('#fitur')
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  const read = () => ({
    live: root.classList.contains('is-live'),
    play: getComputedStyle(root.querySelector('.qs-guest')).animationPlayState,
    sec: root.querySelector('[data-cd="s"]')?.textContent,
  })
  const before = read()
  const desc = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden')
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
  document.dispatchEvent(new Event('visibilitychange'))
  await wait(150); await frame()
  const during = read()
  await wait(1500)
  const during2 = read()
  delete document.hidden
  if (desc) Object.defineProperty(Document.prototype, 'hidden', desc)
  document.dispatchEvent(new Event('visibilitychange'))
  await wait(150); await frame()
  const after = read()
  return { before, during, during2, after }
})
if (fitHidden.during.live || fitHidden.during.play !== 'paused' || fitHidden.during.sec !== fitHidden.during2.sec) failures.push(`fitur hidden: loops not paused while document hidden (${JSON.stringify(fitHidden)})`)
if (!fitHidden.after.live || fitHidden.after.play !== 'running') failures.push(`fitur hidden: loops did not resume when visible (${JSON.stringify(fitHidden.after)})`)
fitur.hidden = fitHidden

// Reduced motion: 0 animations in the section, static final states (RSVP step 2 / count 129, QR Rani Wijaya recorded, static countdown > 0).
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(URL)
await page.waitForSelector('#fitur .fit-tile')
await page.evaluate(() => document.querySelector('#fitur').scrollIntoView({ block: 'center' }))
await page.waitForTimeout(500)
const fitReduced = await page.evaluate(() => {
  const root = document.querySelector('#fitur')
  const tiles = [...root.querySelectorAll('.fit-tile')]
  const rsvp = root.querySelector('[data-mini="rsvp"]'), cd = root.querySelector('[data-mini="countdown"]'), qr = root.querySelector('[data-mini="qr"]')
  const track = rsvp.querySelector('.mr-track'), view = rsvp.querySelector('.mr-view'), row = rsvp.querySelector('.mr-row')
  const tr = track.getBoundingClientRect(), vr = view.getBoundingClientRect()
  const num = k => +(cd.querySelector(`[data-cd="${k}"]`)?.textContent || 0)
  const rows = [...rsvp.querySelectorAll('.mr-row')]
  const dewi = rows[3]?.getBoundingClientRect()
  const anims = root.getAnimations({ subtree: true })
  return {
    cls: root.className,
    tileOpacity: Math.min(...tiles.map(t => +getComputedStyle(t).opacity)),
    tileTransforms: [...new Set(tiles.map(t => getComputedStyle(t).transform))],
    tileAnims: [...new Set(tiles.map(t => getComputedStyle(t).animationName))],
    animCount: anims.length, running: anims.filter(a => a.playState === 'running').length,
    animated: [root, ...root.querySelectorAll('*')].filter(el => getComputedStyle(el).animationName !== 'none').map(el => `${el.className || el.tagName}:${getComputedStyle(el).animationName}`).slice(0, 6),
    trackTransition: getComputedStyle(track).transitionDuration,
    step: rsvp.dataset.step, count: rsvp.querySelector('[data-count]')?.textContent,
    rowShift: Math.round((tr.top - vr.top) / row.getBoundingClientRect().height), rowH: Math.round(row.getBoundingClientRect().height), viewH: Math.round(vr.height),
    dewiInView: !!dewi && dewi.top >= vr.top - 1 && dewi.bottom <= vr.bottom + 1,
    qr: {
      name: qr.querySelector('[data-name]')?.textContent, time: qr.querySelector('[data-time]')?.textContent, ini: qr.querySelector('[data-ini]')?.textContent,
      guestOpacity: +getComputedStyle(qr.querySelector('.qs-guest')).opacity, waitOpacity: +getComputedStyle(qr.querySelector('.qs-wait')).opacity,
      okOpacity: +getComputedStyle(qr.querySelector('.qs-ok')).opacity, codeOpacity: +getComputedStyle(qr.querySelector('.qs-code')).opacity,
      sweepOpacity: +getComputedStyle(qr.querySelector('.qs-sweep')).opacity, dataGuest: qr.dataset.guest,
    },
    cd: { d: num('d'), h: num('h'), m: num('m'), s: num('s'), total: num('d') * 86400 + num('h') * 3600 + num('m') * 60 + num('s') },
  }
})
const fitRmSec1 = await page.evaluate(() => document.querySelector('[data-mini="countdown"] [data-cd="s"]')?.textContent)
await page.waitForTimeout(1400)
const fitRmSec2 = await page.evaluate(() => document.querySelector('[data-mini="countdown"] [data-cd="s"]')?.textContent)
if (fitReduced.animCount !== 0 || fitReduced.running !== 0 || fitReduced.animated.length || fitReduced.tileAnims.some(a => a !== 'none')) failures.push(`fitur reduced motion: animations still present (${JSON.stringify({ count: fitReduced.animCount, running: fitReduced.running, animated: fitReduced.animated, tileAnims: fitReduced.tileAnims })})`)
if (fitReduced.tileOpacity < 0.99 || fitReduced.tileTransforms.some(t => t !== 'none') || fitReduced.trackTransition !== '0s' || fitReduced.cls.includes('is-live')) failures.push(`fitur reduced motion: tiles/transition not static (${JSON.stringify({ opacity: fitReduced.tileOpacity, transforms: fitReduced.tileTransforms, transition: fitReduced.trackTransition, cls: fitReduced.cls })})`)
if (fitReduced.step !== '2' || fitReduced.count !== '129' || Math.abs(fitReduced.rowShift) !== 2 || !fitReduced.dewiInView) failures.push(`fitur reduced motion: RSVP final state wrong (${JSON.stringify({ step: fitReduced.step, count: fitReduced.count, shift: fitReduced.rowShift, dewi: fitReduced.dewiInView })})`)
const q = fitReduced.qr
if (q.name !== 'Rani Wijaya' || q.time !== '09.12' || q.ini !== 'RW' || q.dataGuest !== '0' || q.guestOpacity < 0.99 || q.waitOpacity > 0.01 || q.okOpacity < 0.99 || Math.abs(q.codeOpacity - 0.22) > 0.02 || q.sweepOpacity > 0.01) failures.push(`fitur reduced motion: QR not in recorded-guest state (${JSON.stringify(q)})`)
if (!(fitReduced.cd.total > 0) || fitRmSec1 !== fitRmSec2) failures.push(`fitur reduced motion: countdown not static/positive (${JSON.stringify(fitReduced.cd)}, ${fitRmSec1} -> ${fitRmSec2})`)
fitur.reduced = fitReduced

// IntersectionObserver unavailable: section content stays visible and loops run (page visible).
const noIoPage = await browser.newPage()
await noIoPage.addInitScript(POPUP_OFF)
noIoPage.on('pageerror', error => errors.push(`fitur no-io: ${error.message}`))
await noIoPage.setViewportSize({ width: 1440, height: 900 })
await noIoPage.addInitScript(() => {
  try { delete window.IntersectionObserver } catch { /* fall through */ }
  if (typeof window.IntersectionObserver === 'function') Object.defineProperty(window, 'IntersectionObserver', { value: undefined, configurable: true })
})
await noIoPage.goto(URL)
await noIoPage.waitForSelector('#fitur .fit-tile')
await noIoPage.waitForTimeout(1500)
const fitFb1 = await noIoPage.evaluate(() => {
  const root = document.querySelector('#fitur')
  return { hasIO: typeof window.IntersectionObserver === 'function', cls: root.className, opacity: Math.min(...[...root.querySelectorAll('.fit-tile')].map(t => +getComputedStyle(t).opacity)), sec: document.querySelector('[data-mini="countdown"] [data-cd="s"]')?.textContent }
})
await noIoPage.waitForTimeout(1400)
const fitFb2 = await noIoPage.evaluate(() => ({ opacity: Math.min(...[...document.querySelectorAll('#fitur .fit-tile')].map(t => +getComputedStyle(t).opacity)), sec: document.querySelector('[data-mini="countdown"] [data-cd="s"]')?.textContent, play: getComputedStyle(document.querySelector('#fitur .qs-guest')).animationPlayState }))
await noIoPage.close()
if (fitFb1.hasIO || !fitFb1.cls.includes('is-in') || !fitFb1.cls.includes('is-live') || fitFb1.opacity < 0.99 || fitFb2.opacity < 0.99) failures.push(`fitur no-IO fallback: content not visible (${JSON.stringify({ fb1: fitFb1, fb2: fitFb2 })})`)
if (fitFb1.sec === fitFb2.sec || fitFb2.play !== 'running') failures.push(`fitur no-IO fallback: loops not running (${JSON.stringify({ s1: fitFb1.sec, s2: fitFb2.sec, play: fitFb2.play })})`)
fitur.fallback = { fb1: fitFb1, fb2: fitFb2 }
await page.emulateMedia({ reducedMotion: 'no-preference' })

// ---------- Bukutamu Digital (approved addition; visual source wireframes/bukutamu) ----------
const bukutamu = { widths: [], structure: null, keyboard: null, autoplay: null, pause: null, hidden: null, mobileChips: null, reduced: null, fallback: null }
const btTitles = ['Dashboard', 'QR Code Check-in', 'Selfie Check-in', 'Layar Sapa', 'Souvenir Management', 'Laporan Export', 'Doorprize', 'WhatsApp Official', 'Table Management', 'Portal Usher']
const btKeys = ['dashboard', 'qr', 'selfie', 'layar', 'souvenir', 'laporan', 'doorprize', 'wa', 'table', 'usher']
const btDevices = ['laptop', 'phone', 'phone', 'tv', 'laptop', 'laptop', 'laptop', 'phone', 'laptop', 'phone']
const btRead = () => page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const tabs = [...root.querySelectorAll('.bt-tab')]
  return {
    idx: tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'),
    p: parseFloat(root.style.getPropertyValue('--p') || '0'),
    running: root.classList.contains('is-running'),
    demo: root.querySelector('.bt-viewport .demo')?.dataset.demo || '',
    demos: root.querySelectorAll('.bt-viewport .demo').length,
  }
})
// Scroll so the section top sits at viewport y=top; leaves room above it to park the pointer outside the section.
const btScrollTo = (top = 160) => page.evaluate(top => {
  const r = document.querySelector('#bukutamu').getBoundingClientRect()
  window.scrollTo(0, Math.max(0, window.scrollY + r.top - top))
}, top)
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#bukutamu .bt-tab')

// Structure, semantics, copy, CTAs, bands.
const btStruct = await page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const tabs = [...root.querySelectorAll('.bt-tab')]
  const tablist = root.querySelector('[role="tablist"]')
  const panel = root.querySelector('[role="tabpanel"]')
  const vp = root.querySelector('.bt-viewport')
  const active = tabs.find(t => t.getAttribute('aria-selected') === 'true')
  const prev = root.previousElementSibling, next = root.nextElementSibling
  const bg = el => el ? getComputedStyle(el).backgroundColor : ''
  return {
    tag: root.tagName, id: root.id, label: root.getAttribute('aria-labelledby'),
    prevId: prev?.id, nextId: next?.id, bg: bg(root), prevBg: bg(prev), nextBg: bg(next), nextCls: next?.className || '',
    eyebrow: root.querySelector('.bt-eyebrow')?.textContent, h2: root.querySelector('h2')?.textContent, lead: root.querySelector('.bt-lead')?.textContent,
    cta1: { text: root.querySelector('.bt-btn-primary')?.textContent, href: root.querySelector('.bt-btn-primary')?.getAttribute('href') },
    cta2: { text: root.querySelector('.bt-btn-ghost')?.textContent, href: root.querySelector('.bt-btn-ghost')?.getAttribute('href') },
    tablistRole: tablist?.getAttribute('role'), tablistLabel: tablist?.getAttribute('aria-label'),
    tabs: tabs.map(t => ({ role: t.getAttribute('role'), sel: t.getAttribute('aria-selected'), ti: t.getAttribute('tabindex'), controls: t.getAttribute('aria-controls'), title: t.querySelector('.bt-tit')?.textContent, id: t.id })),
    panel: { role: panel?.getAttribute('role'), id: panel?.id, labelledby: panel?.getAttribute('aria-labelledby'), ti: panel?.getAttribute('tabindex') },
    activeId: active?.id,
    vpAria: vp?.getAttribute('aria-hidden'),
    vpFocusable: vp ? vp.querySelectorAll('a, button, input, select, textarea, [tabindex]').length : -1,
    demos: vp?.querySelectorAll('.demo').length, demo: vp?.querySelector('.demo')?.dataset.demo, device: vp?.querySelector('.demo-wrap')?.dataset.device,
    cap: { eye: root.querySelector('.bt-cap-eye')?.textContent, title: root.querySelector('.bt-cap-title')?.textContent, desc: root.querySelector('.bt-cap-desc')?.textContent, step: root.querySelector('.bt-step')?.textContent, avail: root.querySelector('.bt-avail')?.textContent },
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }
})
{
  const s = btStruct, bad = []
  if (s.tag !== 'SECTION' || s.id !== 'bukutamu' || s.label !== 'bukutamu-title') bad.push('section id/label')
  if (s.prevId !== 'fitur' || s.nextId !== 'ulasan') bad.push(`neighbours ${s.prevId}/${s.nextId}`)
  if (s.bg !== 'rgb(255, 255, 255)' || s.prevBg !== 'rgb(248, 250, 252)' || s.nextBg !== 'rgb(248, 250, 252)') bad.push(`bands ${s.prevBg} | ${s.bg} | ${s.nextBg}`)
  if (s.eyebrow !== 'Bukutamu Digital' || s.h2 !== 'Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.' || !s.lead?.startsWith('Sepuluh fitur untuk menyambut tamu')) bad.push('header copy')
  if (!s.cta1?.text?.startsWith('Lihat paket Bukutamu') || s.cta1?.href !== '/bukutamu') bad.push(`CTA1 ${JSON.stringify(s.cta1)}`)
  if (s.cta2?.text !== 'Konsultasi' || s.cta2?.href !== '/#form-lead') bad.push(`CTA2 ${JSON.stringify(s.cta2)}`)
  if (s.tablistRole !== 'tablist' || s.tablistLabel !== 'Fitur Bukutamu Digital') bad.push('tablist role/label')
  if (s.tabs.length !== 10 || s.tabs.some((t, i) => t.role !== 'tab' || t.title !== btTitles[i] || t.id !== `bt-tab-${btKeys[i]}` || t.controls !== s.panel.id || t.sel !== (i === 0 ? 'true' : 'false') || t.ti !== (i === 0 ? '0' : '-1'))) bad.push('tabs semantics')
  if (s.panel.role !== 'tabpanel' || !s.panel.id || s.panel.labelledby !== s.activeId || s.panel.ti !== '0') bad.push('panel semantics')
  if (s.vpAria !== 'true' || s.vpFocusable !== 0) bad.push('demo viewport not decorative')
  if (s.demos !== 1 || s.demo !== 'dashboard' || s.device !== 'laptop') bad.push(`initial demo ${s.demo}/${s.device}/${s.demos}`)
  if (s.cap.eye !== '01 · Operasional' || s.cap.title !== 'Dashboard' || !s.cap.desc || s.cap.step !== '01 / 10' || s.cap.avail !== 'Tersedia') bad.push(`caption ${JSON.stringify(s.cap)}`)
  if (s.docOverflow > 1) bad.push(`doc overflow ${s.docOverflow}px`)
  if (bad.length) failures.push(`bukutamu structure: ${bad.join('; ')}`)
  bukutamu.structure = { ...s, tabs: s.tabs.length }
}

// Keyboard: roving tabindex, arrow keys, Home/End, selection + focus follow, panel + demo update.
await page.locator('#bukutamu .bt-tab').first().focus()
const btKb = [{ step: 'start', ...(await btRead()) }]
for (const [key, expect] of [['ArrowDown', 1], ['ArrowRight', 2], ['End', 9], ['Home', 0], ['ArrowUp', 9], ['ArrowLeft', 8]]) {
  await page.keyboard.press(key)
  await page.waitForTimeout(60)
  const cur = await page.evaluate(() => {
    const root = document.querySelector('#bukutamu')
    const tabs = [...root.querySelectorAll('.bt-tab')]
    const panel = root.querySelector('[role="tabpanel"]')
    return {
      idx: tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), focused: tabs.indexOf(document.activeElement),
      sel: tabs.map(t => t.getAttribute('aria-selected')).join(','), ti: tabs.map(t => t.getAttribute('tabindex')).join(','),
      lab: panel.getAttribute('aria-labelledby'), tid: tabs[tabs.indexOf(document.activeElement)]?.id,
      demo: root.querySelector('.bt-viewport .demo')?.dataset.demo, demos: root.querySelectorAll('.bt-viewport .demo').length,
      capTitle: root.querySelector('.bt-cap-title')?.textContent, eye: root.querySelector('.bt-cap-eye')?.textContent, step: root.querySelector('.bt-step')?.textContent,
    }
  })
  btKb.push({ key, expect, ...cur })
  const wantSel = Array.from({ length: 10 }, (_, i) => i === expect ? 'true' : 'false').join(',')
  const wantTi = Array.from({ length: 10 }, (_, i) => i === expect ? '0' : '-1').join(',')
  if (cur.idx !== expect || cur.focused !== expect) failures.push(`bukutamu keyboard: ${key} → idx ${cur.idx}, focus ${cur.focused} (want ${expect})`)
  if (cur.sel !== wantSel || cur.ti !== wantTi || cur.lab !== cur.tid || cur.demo !== btKeys[expect] || cur.demos !== 1 || cur.capTitle !== btTitles[expect] || cur.step !== `${String(expect + 1).padStart(2, '0')} / 10` || !cur.eye?.startsWith(`${String(expect + 1).padStart(2, '0')} · `)) failures.push(`bukutamu keyboard: ${key} state wrong ${JSON.stringify(cur)}`)
}
bukutamu.keyboard = btKb

// Click selects immediately; pointer over the section pauses autoplay.
await page.locator('#bukutamu .bt-tab').nth(4).click()
await page.waitForTimeout(120)
const btClick = await page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  return {
    idx: [...root.querySelectorAll('.bt-tab')].findIndex(t => t.getAttribute('aria-selected') === 'true'),
    demo: root.querySelector('.bt-viewport .demo')?.dataset.demo, demos: root.querySelectorAll('.bt-viewport .demo').length,
    p: parseFloat(root.style.getPropertyValue('--p') || '0'), running: root.classList.contains('is-running'),
    title: root.querySelector('.bt-cap-title')?.textContent, eye: root.querySelector('.bt-cap-eye')?.textContent, step: root.querySelector('.bt-step')?.textContent,
    prog: [...root.querySelectorAll('.bt-tab')].map(t => +getComputedStyle(t.querySelector('.bt-prog')).opacity),
  }
})
if (btClick.idx !== 4 || btClick.demo !== 'souvenir' || btClick.demos !== 1 || Math.abs(btClick.p) > 0.001 || btClick.title !== 'Souvenir Management' || btClick.eye !== '05 · Operasional' || btClick.step !== '05 / 10') failures.push(`bukutamu click: tab click did not select immediately ${JSON.stringify(btClick)}`)
if (btClick.prog.filter(o => o > 0.5).length !== 1 || btClick.prog[4] < 0.99) failures.push(`bukutamu click: progress indicator not only on active tab ${btClick.prog.join(',')}`)
if (btClick.running) failures.push('bukutamu click: autoplay not paused while pointer is over section')

// Autoplay advance (~6s) + progress bar + only active demo mounted/animating.
await page.locator('#bukutamu .bt-tab').nth(0).click()
await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
await btScrollTo(160)
await page.mouse.move(720, 60)
await page.waitForFunction(() => document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 2500 })
const btT0 = Date.now()
await page.waitForTimeout(1500)
const btMid = await page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const bar = root.querySelector('.bt-tab.is-active .bt-prog i')
  const m = new DOMMatrixReadOnly(getComputedStyle(bar).transform)
  const vp = root.querySelector('.bt-viewport')
  const anim = [...vp.querySelectorAll('.demo, .demo *')].filter(el => getComputedStyle(el).animationName !== 'none')
  return {
    p: parseFloat(root.style.getPropertyValue('--p') || '0'), scale: m.a, running: root.classList.contains('is-running'),
    anims: anim.length, states: [...new Set(anim.map(el => getComputedStyle(el).animationPlayState))],
    progOpacity: [...root.querySelectorAll('.bt-prog')].map(p => +getComputedStyle(p).opacity),
    demos: root.querySelectorAll('.bt-viewport .demo').length, demo: root.querySelector('.bt-viewport .demo')?.dataset.demo,
  }
})
if (!btMid.running || btMid.p < 0.12 || btMid.p > 0.45) failures.push(`bukutamu autoplay: progress not advancing at 1.5s ${JSON.stringify(btMid)}`)
if (Math.abs(btMid.scale - btMid.p) > 0.05) failures.push(`bukutamu autoplay: progress bar scale ${btMid.scale} != --p ${btMid.p}`)
if (!btMid.anims || btMid.states.some(s => s !== 'running')) failures.push(`bukutamu autoplay: active demo animations not running ${JSON.stringify({ anims: btMid.anims, states: btMid.states })}`)
if (btMid.progOpacity.filter(o => o > 0.5).length !== 1 || btMid.progOpacity[0] < 0.99) failures.push(`bukutamu autoplay: progress shown on wrong tabs ${btMid.progOpacity.join(',')}`)
if (btMid.demos !== 1 || btMid.demo !== 'dashboard') failures.push(`bukutamu autoplay: active demo not isolated (${btMid.demos} demos, ${btMid.demo})`)
await page.waitForFunction(() => document.querySelector('#bukutamu .bt-tab.is-active')?.dataset.idx === '1', null, { timeout: 8000 })
const btAdvanceMs = Date.now() - btT0
if (btAdvanceMs < 5400 || btAdvanceMs > 7200) failures.push(`bukutamu autoplay: advanced after ${btAdvanceMs}ms (expected ~6000)`)
const btAdv = await btRead()
if (btAdv.idx !== 1 || btAdv.demo !== 'qr' || btAdv.demos !== 1) failures.push(`bukutamu autoplay: wrong demo after advance ${JSON.stringify(btAdv)}`)
bukutamu.autoplay = { mid: btMid, advanceMs: btAdvanceMs, after: btAdv }

// Pause on hover, resume from remaining time (not from zero). Let the new turn progress first.
await page.waitForTimeout(1500)
await page.mouse.move(720, 480)
await page.waitForFunction(() => !document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1200 }).catch(() => {})
const btHoverRead = () => page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const anim = [...root.querySelectorAll('.bt-viewport .demo, .bt-viewport .demo *')].filter(el => getComputedStyle(el).animationName !== 'none')
  return { p: parseFloat(root.style.getPropertyValue('--p') || '0'), idx: [...root.querySelectorAll('.bt-tab')].findIndex(t => t.getAttribute('aria-selected') === 'true'), running: root.classList.contains('is-running'), states: [...new Set(anim.map(el => getComputedStyle(el).animationPlayState))] }
})
const btH0 = await btHoverRead()
await page.waitForTimeout(1100)
const btH1 = await btHoverRead()
if (btH0.running || btH1.running || btH1.idx !== btH0.idx || Math.abs(btH1.p - btH0.p) > 0.003) failures.push(`bukutamu hover: autoplay not paused/frozen ${JSON.stringify({ btH0, btH1 })}`)
if (btH0.states.length && btH0.states.some(s => s !== 'paused')) failures.push(`bukutamu hover: demo animations not paused ${btH0.states.join(',')}`)
await page.mouse.move(720, 60)
await page.waitForFunction(() => document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1500 })
const btResumeT = Date.now()
const btResumeP = await page.evaluate(() => parseFloat(document.querySelector('#bukutamu').style.getPropertyValue('--p') || '0'))
await page.waitForFunction(() => document.querySelector('#bukutamu .bt-tab.is-active')?.dataset.idx === '2', null, { timeout: 8000 })
const btRemainMs = Date.now() - btResumeT
const btRemainExpect = (1 - btResumeP) * 6000
if (btResumeP < 0.15) failures.push(`bukutamu hover resume: progress restarted from zero (p=${btResumeP})`)
if (btRemainMs < btRemainExpect - 900 || btRemainMs > btRemainExpect + 1100) failures.push(`bukutamu hover resume: advanced after ${btRemainMs}ms, expected ~${Math.round(btRemainExpect)}ms (remaining time, p=${btResumeP})`)
const btHover = { paused: btH0, frozen: btH1, resumeP: btResumeP, resumeMs: btRemainMs, expectedMs: Math.round(btRemainExpect) }

// Pause on focus inside; resume on blur.
await page.locator('#bukutamu .bt-tab').nth(2).focus()
await page.waitForFunction(() => !document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1200 }).catch(() => {})
const btF0 = await btRead()
await page.waitForTimeout(900)
const btF1 = await btRead()
if (btF0.running || btF1.running || btF1.idx !== btF0.idx || Math.abs(btF1.p - btF0.p) > 0.003) failures.push(`bukutamu focus: autoplay not paused/frozen ${JSON.stringify({ btF0, btF1 })}`)
await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
await page.waitForFunction(() => document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1500 })
await page.waitForTimeout(500)
const btF2 = await btRead()
if (!btF2.running || btF2.p <= btF1.p + 0.02) failures.push(`bukutamu focus: autoplay did not resume after blur ${JSON.stringify({ btF1, btF2 })}`)

// Pause off-screen; resume on return.
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForFunction(() => !document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1500 }).catch(() => {})
const btO0 = await btRead()
await page.waitForTimeout(1000)
const btO1 = await btRead()
if (btO0.running || btO1.running || btO1.idx !== btO0.idx || Math.abs(btO1.p - btO0.p) > 0.003) failures.push(`bukutamu offscreen: autoplay not paused/frozen ${JSON.stringify({ btO0, btO1 })}`)
await btScrollTo(160)
await page.waitForFunction(() => document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 1500 }).catch(() => {})
await page.waitForTimeout(600)
const btO2 = await btRead()
if (!btO2.running || btO2.p <= btO1.p + 0.03) failures.push(`bukutamu offscreen: autoplay did not resume on return ${JSON.stringify({ btO1, btO2 })}`)

// Pause while the document is hidden (simulated visibilitychange); resume when visible.
const btHidden = await page.evaluate(async () => {
  const root = document.querySelector('#bukutamu')
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  const read = () => ({ running: root.classList.contains('is-running'), p: parseFloat(root.style.getPropertyValue('--p') || '0'), idx: [...root.querySelectorAll('.bt-tab')].findIndex(t => t.getAttribute('aria-selected') === 'true') })
  const before = read()
  const desc = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden')
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
  document.dispatchEvent(new Event('visibilitychange'))
  await wait(120); await frame()
  const during = read()
  await wait(1000)
  const during2 = read()
  delete document.hidden
  if (desc) Object.defineProperty(Document.prototype, 'hidden', desc)
  document.dispatchEvent(new Event('visibilitychange'))
  await wait(120); await frame()
  const after = read()
  return { before, during, during2, after }
})
if (!btHidden.before.running || btHidden.during.running || btHidden.during2.running || btHidden.during2.idx !== btHidden.during.idx || Math.abs(btHidden.during2.p - btHidden.during.p) > 0.003) failures.push(`bukutamu hidden: autoplay not paused/frozen while document hidden ${JSON.stringify(btHidden)}`)
if (!btHidden.after.running) failures.push(`bukutamu hidden: autoplay did not resume when visible ${JSON.stringify(btHidden.after)}`)
bukutamu.pause = { hover: btHover, focus: { f0: btF0, f1: btF1, f2: btF2 }, offscreen: { o0: btO0, o1: btO1, o2: btO2 } }
bukutamu.hidden = btHidden

// Mobile C1: autoplay advance scrolls the active chip into view (390px).
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(URL)
await page.waitForSelector('#bukutamu .bt-tab')
await btScrollTo(160)
await page.waitForFunction(() => document.querySelector('#bukutamu')?.classList.contains('is-running'), null, { timeout: 2500 })
await page.waitForFunction(() => document.querySelector('#bukutamu .bt-tab.is-active')?.dataset.idx === '2', null, { timeout: 17500 })
await page.waitForTimeout(800)
const btChips = await page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const list = root.querySelector('.bt-tabs')
  const tab = list.querySelector('.bt-tab.is-active')
  const lr = list.getBoundingClientRect(), tr = tab.getBoundingClientRect()
  const cs = getComputedStyle(list)
  return {
    idx: +tab.dataset.idx, scrollLeft: list.scrollLeft, maxScroll: list.scrollWidth - list.clientWidth, dir: cs.flexDirection, overflowX: cs.overflowX,
    visible: tr.left >= lr.left - 1 && tr.right <= lr.right + 1, centered: Math.abs((tr.left + tr.right) / 2 - (lr.left + lr.right) / 2) <= 2,
    panelBelow: root.querySelector('.bt-panel').getBoundingClientRect().top >= lr.bottom - 1, running: root.classList.contains('is-running'),
  }
})
if (btChips.idx !== 2 || btChips.dir !== 'row' || btChips.overflowX !== 'auto' || btChips.maxScroll <= 0 || btChips.scrollLeft <= 0 || !btChips.visible || !btChips.centered || !btChips.panelBelow) failures.push(`bukutamu mobile C1: active chip not scrolled into view ${JSON.stringify(btChips)}`)
bukutamu.mobileChips = btChips

// 9 widths: order/bands, breakpoint layout, no overflow/clipped text, every demo fits its frame (all 10 cycled, reduced motion for stable geometry).
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#bukutamu .bt-tab')
  await page.evaluate(() => document.querySelector('#bukutamu').scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(120)
  const base = await page.evaluate(() => {
    const root = document.querySelector('#bukutamu')
    const tabs = [...root.querySelectorAll('.bt-tab')], list = root.querySelector('.bt-tabs'), panel = root.querySelector('.bt-panel')
    const cs = getComputedStyle(list)
    const lr = list.getBoundingClientRect(), pr = panel.getBoundingClientRect()
    const katalog = document.querySelector('#katalog'), fitur = document.querySelector('#fitur'), ulasan = document.querySelector('#ulasan'), faq = document.querySelector('#faq'), lead = document.querySelector('#form-lead')
    const bg = el => getComputedStyle(el).backgroundColor
    const precedes = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))
    return {
      dir: cs.flexDirection, overflowX: cs.overflowX, panelBelow: pr.top >= lr.bottom - 1, panelRight: pr.left >= lr.right - 1,
      h2: root.querySelector('h2')?.textContent, eyebrow: root.querySelector('.bt-eyebrow')?.textContent,
      cta1: root.querySelector('.bt-btn-primary')?.getAttribute('href'), cta2: root.querySelector('.bt-btn-ghost')?.getAttribute('href'),
      order: precedes(katalog, fitur) && precedes(fitur, root) && precedes(root, ulasan) && precedes(ulasan, faq) && precedes(faq, lead),
      bgs: [bg(katalog), bg(fitur), bg(root), bg(ulasan), bg(faq), bg(lead)],
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      secOverflow: root.scrollWidth - root.clientWidth, tabs: tabs.length,
    }
  })
  const issues = []
  if (base.tabs !== 10) issues.push(`tabs ${base.tabs}`)
  if (base.h2 !== 'Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.' || base.eyebrow !== 'Bukutamu Digital') issues.push('header copy')
  if (base.cta1 !== '/bukutamu' || base.cta2 !== '/#form-lead') issues.push(`CTA hrefs ${base.cta1} ${base.cta2}`)
  if (!base.order) issues.push('section order (katalog > fitur > bukutamu > ulasan > faq > form-lead)')
  if (base.bgs.join('|') !== 'rgb(255, 255, 255)|rgb(248, 250, 252)|rgb(255, 255, 255)|rgb(248, 250, 252)|rgb(255, 255, 255)|rgb(248, 250, 252)') issues.push(`bands ${base.bgs.join(' | ')}`)
  if (base.docOverflow > 1) issues.push(`doc overflow ${base.docOverflow}px`)
  if (base.secOverflow > 1) issues.push(`section overflow ${base.secOverflow}px`)
  if (width < 768) {
    if (base.dir !== 'row' || base.overflowX !== 'auto' || !base.panelBelow) issues.push(`C1 mobile layout wrong (dir ${base.dir}, overflowX ${base.overflowX}, panelBelow ${base.panelBelow})`)
  } else if (base.dir !== 'column' || !base.panelRight) issues.push(`desktop/tablet layout wrong (dir ${base.dir}, panelRight ${base.panelRight})`)
  const demoResults = []
  for (let i = 0; i < 10; i++) {
    await page.locator('#bukutamu .bt-tab').nth(i).click()
    await page.waitForTimeout(70)
    const r = await page.evaluate(({ i, titles, keys, devices }) => {
      const root = document.querySelector('#bukutamu')
      const tabs = [...root.querySelectorAll('.bt-tab')], panel = root.querySelector('.bt-panel'), cap = root.querySelector('.bt-cap'), card = root.querySelector('.bt-card')
      const vp = root.querySelector('.bt-viewport'), wrap = vp.querySelector('.demo-wrap'), dev = vp.querySelector('.dev'), scr = vp.querySelector('.dev-scr, .dev-pscr'), demo = vp.querySelector('.demo')
      const issues = []
      const R = el => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height } }
      const active = tabs.find(t => t.getAttribute('aria-selected') === 'true')
      if (tabs.indexOf(active) !== i) issues.push(`active tab ${tabs.indexOf(active)} != ${i}`)
      if (active?.querySelector('.bt-tit')?.textContent !== titles[i]) issues.push(`tab title ${active?.querySelector('.bt-tit')?.textContent}`)
      if (panel.getAttribute('aria-labelledby') !== active?.id) issues.push('panel aria-labelledby')
      const capTitle = root.querySelector('.bt-cap-title')?.textContent, capDesc = root.querySelector('.bt-cap-desc')?.textContent, step = root.querySelector('.bt-step')?.textContent
      if (capTitle !== titles[i] || step !== `${String(i + 1).padStart(2, '0')} / 10` || !capDesc) issues.push(`caption ${capTitle} / ${step}`)
      if (!wrap || !dev || !scr || !demo) { issues.push('demo frame missing'); return { i, issues } }
      const key = demo.dataset.demo
      if (key !== keys[i]) issues.push(`demo key ${key} != ${keys[i]}`)
      if (wrap.dataset.device !== devices[i] || !dev.classList.contains(`dev-${devices[i]}`)) issues.push(`device ${wrap.dataset.device}/${dev.className}`)
      if (vp.querySelectorAll('.demo').length !== 1) issues.push('multiple demos mounted')
      if (vp.getAttribute('aria-hidden') !== 'true' || vp.querySelectorAll('a, button, input, select, textarea, [tabindex]').length) issues.push('demo not decorative/aria-hidden')
      const vpr = R(vp), dr = R(dev), sr = R(scr), wr = R(cap), pr = R(panel)
      const fits = (a, b, tol = 1.25) => a.l >= b.l - tol && a.r <= b.r + tol && a.t >= b.t - tol && a.b <= b.b + tol
      if (!fits(dr, vpr)) issues.push(`device outside viewport (${Math.round(dr.w)}x${Math.round(dr.h)} vs ${Math.round(vpr.w)}x${Math.round(vpr.h)})`)
      if (!fits(wr, pr, 2)) issues.push('caption outside panel')
      if (!fits(R(card), R(root.querySelector('.container')), 2)) issues.push('card outside section content')
      if (card.scrollHeight > card.clientHeight + 2) issues.push(`card content overflows vertically (${card.scrollHeight}>${card.clientHeight})`)
      if (!fits(R(demo), sr, 1.5)) issues.push('demo outside screen')
      const over = []
      // Clipped by ANY overflow ancestor (e.g. an off-screen table card inside the horizontal scroller) = intentional scroll content, not spill.
      const isClipped = (r, el) => { let p = el.parentElement; while (p && p !== scr) { const cs = getComputedStyle(p); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const pr = R(p); if (r.l < pr.l - 1.25 || r.r > pr.r + 1.25 || r.t < pr.t - 1.25 || r.b > pr.b + 1.25) return true } p = p.parentElement } return false }
      const inRect = (r, b, tol = 1) => r.l >= b.l - tol && r.r <= b.r + tol && r.t >= b.t - tol && r.b <= b.b + tol
      const cls = el => el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className
      for (const el of demo.querySelectorAll('*')) {
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.02) continue
        const r = R(el)
        if (r.w < 0.5 || r.h < 0.5 || inRect(r, sr, 0.75)) continue
        if (isClipped(r, el)) continue
        over.push(`${el.tagName.toLowerCase()}.${cls(el) || ''}`)
      }
      // The table carousel's first visible card must fit its scroller vertically/horizontally at rest.
      const tcScroll = demo.querySelector('.tc-scroll'), tcFirst = demo.querySelector('.tc-card')
      if (tcScroll && tcFirst && !inRect(R(tcFirst), R(tcScroll), 1.5)) issues.push('first table card clipped by scroller')
      if (over.length) issues.push(`content escapes screen: ${over.slice(0, 5).join(', ')}${over.length > 5 ? ` +${over.length - 5}` : ''}`)
      const clipTxt = []
      for (const el of demo.querySelectorAll('b, i, em, span, p, li, td, th, strong, small, h3, div')) {
        if (el.children.length) continue
        const t = (el.textContent || '').trim()
        if (!t) continue
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.02) continue
        const r = R(el)
        if (r.w < 0.5 || r.h < 0.5) continue
        if (el.scrollWidth > el.clientWidth + 1) {
          if (cs.textOverflow === 'ellipsis' && el.matches('.ap-tt span, .tc-name, .rp-file b, .rp-table td, .ph-hl i')) continue
          clipTxt.push(`${el.tagName.toLowerCase()}.${cls(el) || ''}: "${t.slice(0, 22)}" ${el.scrollWidth}>${el.clientWidth}`)
        }
      }
      if (clipTxt.length) issues.push(`text overflow/clipped: ${clipTxt.slice(0, 5).join(' | ')}${clipTxt.length > 5 ? ` +${clipTxt.length - 5}` : ''}`)
      return { i, key, w: Math.round(dr.w), h: Math.round(dr.h), issues }
    }, { i, titles: btTitles, keys: btKeys, devices: btDevices })
    demoResults.push(r)
    if (r.issues.length) issues.push(`demo ${String(i + 1).padStart(2, '0')} (${r.key}): ${r.issues.join('; ')}`)
  }
  bukutamu.widths.push({ width, height, ...base, bgs: base.bgs.join(' | '), demos: demoResults, issues })
  if (issues.length) failures.push(`bukutamu ${width}: ${issues.join('; ')}`)
}

// Reduced motion: no autoplay, no running animations, static final frame for every demo (page already in RM at 390).
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#bukutamu .bt-tab')
await page.evaluate(() => document.querySelector('#bukutamu').scrollIntoView({ block: 'center' }))
await page.waitForTimeout(500)
const btRm0 = await page.evaluate(() => {
  const root = document.querySelector('#bukutamu')
  const anims = root.getAnimations({ subtree: true })
  const animated = [root, ...root.querySelectorAll('*')].filter(el => getComputedStyle(el).animationName !== 'none').map(el => `${el.className || el.tagName}:${getComputedStyle(el).animationName}`)
  const vp = root.querySelector('.bt-viewport')
  return {
    running: root.classList.contains('is-running'), p: parseFloat(root.style.getPropertyValue('--p') || '0'),
    animCount: anims.length, runningAnims: anims.filter(a => a.playState === 'running').length, animated: animated.slice(0, 5), animatedCount: animated.length,
    progDisplay: getComputedStyle(root.querySelector('.bt-prog')).display, counts: [...vp.querySelectorAll('[data-cnt]')].map(e => e.textContent),
  }
})
await page.waitForTimeout(1400)
const btRm1 = await btRead()
if (btRm0.running || btRm0.animCount !== 0 || btRm0.runningAnims !== 0 || btRm0.animatedCount !== 0 || btRm0.progDisplay !== 'none') failures.push(`bukutamu reduced motion: motion present ${JSON.stringify(btRm0)}`)
if (btRm1.idx !== 0 || btRm1.running || Math.abs(btRm1.p) > 0.001) failures.push(`bukutamu reduced motion: autoplay advanced ${JSON.stringify(btRm1)}`)
if (JSON.stringify(btRm0.counts) !== JSON.stringify(['96', '32', '84'])) failures.push(`bukutamu reduced motion: dashboard counters not final (${btRm0.counts.join(',')})`)
const btRmStates = []
for (let i = 0; i < 10; i++) {
  await page.locator('#bukutamu .bt-tab').nth(i).click()
  await page.waitForTimeout(90)
  btRmStates.push(await page.evaluate(() => {
    const root = document.querySelector('#bukutamu')
    const vp = root.querySelector('.bt-viewport')
    const demo = vp.querySelector('.demo')
    const q = sel => demo.querySelector(sel)
    const op = sel => { const el = q(sel); return el ? +getComputedStyle(el).opacity : null }
    const txt = sel => q(sel)?.textContent ?? ''
    const vis = sel => { const el = q(sel); if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' }
    const base = { key: demo.dataset.demo, running: root.classList.contains('is-running'), anims: root.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }
    if (base.key === 'dashboard') return { ...base, vals: [...demo.querySelectorAll('.st-v')].map(e => e.textContent), bars: [...demo.querySelectorAll('.dsh-bars i')].every(e => +getComputedStyle(e).opacity > 0.99) }
    if (base.key === 'qr') return { ...base, ok: op('.qs-ok'), sweep: op('.qs-sweep'), note: op('.qs-note'), rows: [...demo.querySelectorAll('.qr-list li')].map(e => e.textContent.replace(/\s+/g, ' ').trim()) }
    if (base.key === 'selfie') return { ...base, flash: op('.sf-flash'), note: op('.sf-note'), newTh: op('.sf-new'), thumbs: demo.querySelectorAll('.sf-th').length }
    if (base.key === 'layar') return { ...base, tv1: op('.tv-1'), tv2: op('.tv-2'), tv3: op('.tv-3'), name: txt('.tv-line.tv-1') }
    if (base.key === 'souvenir') return { ...base, vals: [...demo.querySelectorAll('.st-v')].map(e => e.textContent), wait: op('.sv-st .chip-wait'), ok: op('.sv-st .chip-ok'), row: op('.sv-new') }
    if (base.key === 'laporan') return { ...base, f1: op('.rp-f1'), f2: op('.rp-f2'), files: demo.querySelectorAll('.rp-file').length }
    if (base.key === 'doorprize') return { ...base, name: txt('.dz-name'), win: q('.dz-card')?.classList.contains('is-win'), k1: vis('.dz-k1'), k2: vis('.dz-k2'), prize: op('.dz-win'), tick: op('.dz-tick') }
    if (base.key === 'wa') return { ...base, name: txt('.wa-name'), link: txt('.wa-link em'), bubble: op('.wa-bubble'), typing: op('.wa-typing'), sent: op('.wa-sent'), read: op('.wa-read'), head: txt('.wa-hx b'), sub: txt('.wa-hx i') }
    if (base.key === 'table') return { ...base, frac: txt('.tc-card .tc-frac'), pct: txt('.tc-card .tc-count em'), pill: txt('.tc-card .tc-pill'), cards: demo.querySelectorAll('.tc-card').length, newRow: op('.tc-new'), chk: op('.tc-chk'), bar: new DOMMatrixReadOnly(getComputedStyle(q('.tc-card.is-target .tc-bar i')).transform).a }
    return { ...base, btn: op('.us-btn'), done: op('.us-done'), help: op('.us-help'), seat: op('.us-seat'), wait: op('.us-wait'), recent: op('.us-recent'), recentRows: [...demo.querySelectorAll('.us-recent li')].map(e => [...e.querySelectorAll('span, i')].map(x => x.textContent.trim()).join(' ')), type: txt('.us-type') }
  }))
}
{
  const bad = []
  btRmStates.forEach((s, i) => {
    if (s.key !== btKeys[i] || s.running || s.anims !== 0) bad.push(`#${i + 1} ${s.key} running=${s.running} anims=${s.anims}`)
    if (s.key === 'dashboard' && (s.vals.join(',') !== '96,32,84' || !s.bars)) bad.push(`dashboard ${s.vals.join(',')} bars=${s.bars}`)
    if (s.key === 'qr' && !(s.ok > 0.99 && s.sweep < 0.01 && s.note > 0.99 && s.rows.length === 3 && s.rows[0].includes('Rani Wijaya') && s.rows[0].includes('Check-in 09.12 · Meja 7'))) bad.push(`qr ${JSON.stringify(s)}`)
    if (s.key === 'selfie' && !(s.flash < 0.01 && s.note > 0.99 && s.newTh > 0.99 && s.thumbs === 3)) bad.push(`selfie ${JSON.stringify(s)}`)
    if (s.key === 'layar' && !(s.tv1 > 0.99 && s.tv2 < 0.01 && s.tv3 < 0.01 && s.name === 'Rani Wijaya')) bad.push(`layar ${JSON.stringify(s)}`)
    if (s.key === 'souvenir' && !(s.vals.join(',') === '85,43' && s.wait < 0.01 && s.ok > 0.99 && s.row > 0.99)) bad.push(`souvenir ${JSON.stringify(s)}`)
    if (s.key === 'laporan' && !(s.f1 > 0.99 && s.f2 > 0.99 && s.files === 2)) bad.push(`laporan ${JSON.stringify(s)}`)
    if (s.key === 'doorprize' && !(s.name === 'Rani Wijaya' && s.win && !s.k1 && s.k2 && s.prize > 0.99 && s.tick > 0.5)) bad.push(`doorprize ${JSON.stringify(s)}`)
    if (s.key === 'wa' && !(s.name === 'Rani Wijaya' && s.link === 'diamengundang.id/sekar-bima/rani-wijaya' && s.bubble > 0.99 && s.typing < 0.01 && s.sent < 0.01 && s.read > 0.99 && s.head === 'Diamengundang Official' && s.sub === 'Akun resmi')) bad.push(`wa ${JSON.stringify(s)}`)
    if (s.key === 'table' && !(s.frac === '7/10' && s.pct === '70% terisi' && s.pill.replace(/\s+/g, ' ') === '6 check-in' && s.cards === 4 && s.newRow > 0.99 && s.chk > 0.99 && Math.abs(s.bar - 0.7) < 0.02)) bad.push(`table ${JSON.stringify(s)}`)
    if (s.key === 'usher' && !(s.btn < 0.01 && s.done > 0.99 && s.help < 0.01 && s.seat > 0.99 && s.wait < 0.01 && s.recent > 0.99 && s.recentRows.length === 3 && s.recentRows[0] === 'Bagas Pratama Meja 3 · 09.14' && s.recentRows[1] === 'Sinta Dewi Meja 12 · 09.17' && s.recentRows[2] === 'Fajar Nugroho Meja 3 · 09.21' && s.type === 'Rani Wijaya')) bad.push(`usher ${JSON.stringify(s)}`)
  })
  if (bad.length) failures.push(`bukutamu reduced motion: static final frames wrong: ${bad.join(' | ')}`)
  // Doorprize stays on the winner without JS shuffling under reduced motion.
  await page.locator('#bukutamu .bt-tab').nth(6).click()
  await page.waitForTimeout(900)
  const dzRm = await page.evaluate(() => { const d = document.querySelector('#bukutamu .dz-card'); return { name: d.querySelector('.dz-name').textContent, win: d.classList.contains('is-win') } })
  if (dzRm.name !== 'Rani Wijaya' || !dzRm.win) failures.push(`bukutamu reduced motion: doorprize changed after wait ${JSON.stringify(dzRm)}`)
  bukutamu.reduced = { initial: btRm0, after: btRm1, states: btRmStates.map(s => ({ key: s.key, ok: !bad.some(b => b.includes(s.key)) })), dz: dzRm }
}

// IntersectionObserver unavailable: section content stays visible and autoplay runs (page visible).
const btNoIo = await browser.newPage()
await btNoIo.addInitScript(POPUP_OFF)
btNoIo.on('pageerror', error => errors.push(`bukutamu no-io: ${error.message}`))
await btNoIo.setViewportSize({ width: 1440, height: 900 })
await btNoIo.addInitScript(() => {
  try { delete window.IntersectionObserver } catch { /* fall through */ }
  if (typeof window.IntersectionObserver === 'function') Object.defineProperty(window, 'IntersectionObserver', { value: undefined, configurable: true })
})
await btNoIo.goto(URL)
await btNoIo.waitForSelector('#bukutamu .bt-tab')
await btNoIo.waitForTimeout(900)
const btFb1 = await btNoIo.evaluate(() => { const root = document.querySelector('#bukutamu'); return { hasIO: typeof window.IntersectionObserver === 'function', running: root.classList.contains('is-running'), p: parseFloat(root.style.getPropertyValue('--p') || '0') } })
await btNoIo.waitForTimeout(700)
const btFb2 = await btNoIo.evaluate(() => { const root = document.querySelector('#bukutamu'); return { running: root.classList.contains('is-running'), p: parseFloat(root.style.getPropertyValue('--p') || '0') } })
await btNoIo.close()
if (btFb1.hasIO || !btFb1.running || !btFb2.running || !(btFb2.p > btFb1.p + 0.05)) failures.push(`bukutamu no-IO fallback: autoplay not running ${JSON.stringify({ btFb1, btFb2 })}`)
bukutamu.fallback = { fb1: btFb1, fb2: btFb2 }
await page.emulateMedia({ reducedMotion: 'no-preference' })

// ---------- Ulasan Google (approved Varian A; visual source wireframes/ulasan, muted band after #bukutamu) ----------
const ULASAN_MAPS = 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8'
const ulasan = { structure: null, widths: [], sticky: [], clamp: {}, rm: null, fallback: null, googleRequests: [] }
googleRequests.length = 0
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#ulasan .ul-card')
await page.evaluate(() => document.fonts.ready)
// Avatars are lazy; bring the section into view so the (data-URI) profile images actually load before checking them.
await page.locator('#ulasan').scrollIntoViewIfNeeded()
await page.waitForFunction(() => [...document.querySelectorAll('#ulasan .ulc-av img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 5000 })
await page.waitForTimeout(160)

// Structure, semantics, copy, placeholder guards, stars, clamp and links at 1440.
const ulStruct = await page.evaluate(() => {
  const root = document.querySelector('#ulasan')
  const list = root.querySelector('.ul-wall'), sum = root.querySelector('.ul-sum')
  const cards = [...root.querySelectorAll('.ul-card')]
  const byName = n => cards.find(c => c.querySelector('.ulc-name')?.textContent === n)
  const linesOf = t => t ? Math.round((t.clientHeight / parseFloat(getComputedStyle(t).lineHeight)) * 100) / 100 : 0
  const starGroups = [...root.querySelectorAll('.ul-stars')].map(g => ({ label: g.getAttribute('aria-label'), role: g.getAttribute('role'), svgs: g.querySelectorAll('svg').length, on: g.querySelectorAll('.ul-star-on').length, clipped: g.querySelectorAll('.ul-star-on[clip-path]').length }))
  const links = [...root.querySelectorAll('a[href]')]
  const card = n => {
    const c = byName(n); if (!c) return null
    const t = c.querySelector('.ulc-text'), m = c.querySelector('.ulc-more')
    return { clamped: c.classList.contains('is-clamped'), hasMore: c.classList.contains('has-more'), moreDisplay: m ? getComputedStyle(m).display : '', moreHref: m?.getAttribute('href'), moreLabel: m?.getAttribute('aria-label'), lines: linesOf(t), sh: t?.scrollHeight, ch: t?.clientHeight }
  }
  const prev = root.previousElementSibling, next = root.nextElementSibling
  const bg = el => el ? getComputedStyle(el).backgroundColor : ''
  return {
    tag: root.tagName, id: root.id, labelledby: root.getAttribute('aria-labelledby'), h2id: root.querySelector('h2')?.id, h2count: root.querySelectorAll('h2').length,
    prevId: prev?.id, nextId: next?.id, prevBg: bg(prev), bg: bg(root), nextBg: bg(next), leadBg: bg(document.querySelector('#form-lead')),
    eyebrow: root.querySelector('.ul-eyebrow')?.textContent, h2: root.querySelector('h2')?.textContent, accent: root.querySelector('h2 .ul-accent')?.textContent, accentColor: getComputedStyle(root.querySelector('h2 .ul-accent')).color, lead: root.querySelector('.ul-lead')?.textContent,
    notice: root.querySelector('.ul-demo-note')?.textContent || '', chip: sum?.querySelector('.uls-count .ul-chip-ex')?.textContent || '', chipInSummary: !!sum?.querySelector('.ul-chip-ex'),
    verif: /terverifikasi/i.test(root.textContent || ''),
    cards: cards.length, listTag: list?.tagName, listRole: list?.getAttribute('role'), directLis: list ? [...list.children].every(el => el.tagName === 'LI') : false,
    names: cards.map(c => c.querySelector('h3')?.textContent), featName: list?.querySelector('li.is-feat .ulc-name')?.textContent, featBlockquote: !!list?.querySelector('li.is-feat blockquote'),
    starGroups,
    stars4: (() => { const g = byName('Bayu Laksmana')?.querySelector('.ul-stars'); return { label: g?.getAttribute('aria-label'), svgs: g?.querySelectorAll('svg').length || 0, full: g?.querySelectorAll('.ul-star-on:not([clip-path])').length || 0, gray: g ? g.querySelectorAll('.ul-star-bg').length : 0 } })(),
    allCardsSource: cards.every(c => c.querySelector('.ulc-src')?.textContent.replace(/^G/, '').trim() === 'Dari Google Maps'),
    links: links.length, ext: links.filter(a => a.target === '_blank').length, extBadRel: links.filter(a => a.target === '_blank' && !(/noopener/.test(a.rel) && /noreferrer/.test(a.rel))).length, extNoLabel: links.filter(a => !a.getAttribute('aria-label')).length, nonExt: links.filter(a => a.target !== '_blank').length,
    summaryMaps: sum?.querySelector('.ul-btn-primary')?.getAttribute('href'), summaryWrite: sum?.querySelector('.ul-btn-ghost')?.getAttribute('href'),
    bayu: card('Bayu Laksmana'), sinta: card('Sinta Maharani'), rani: card('Rani & Dimas'),
    imgs: [...root.querySelectorAll('.ulc-av img')].map(i => ({ lazy: i.getAttribute('loading'), rp: i.getAttribute('referrerpolicy'), w: i.getAttribute('width'), h: i.getAttribute('height'), ok: i.complete && i.naturalWidth > 0 })),
    initials: [...root.querySelectorAll('.ulc-av.is-ini')].map(a => a.textContent),
    sumH: sum.offsetHeight, wallH: list.offsetHeight, docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }
})
{
  const s = ulStruct, bad = []
  if (s.tag !== 'SECTION' || s.id !== 'ulasan' || s.labelledby !== 'ulasan-title' || s.h2id !== 'ulasan-title' || s.h2count !== 1) bad.push('section/label')
  if (s.prevId !== 'bukutamu' || s.nextId !== 'faq') bad.push(`neighbours ${s.prevId}/${s.nextId}`)
  if (s.prevBg !== 'rgb(255, 255, 255)' || s.bg !== 'rgb(248, 250, 252)' || s.nextBg !== 'rgb(255, 255, 255)' || s.leadBg !== 'rgb(248, 250, 252)') bad.push(`bands ${s.prevBg} | ${s.bg} | ${s.nextBg} | lead ${s.leadBg}`)
  if (s.eyebrow !== 'Ulasan Google' || s.h2 !== 'Cerita dari pasangan yang sudah memakai Diamengundang.' || s.accent !== 'Diamengundang.' || s.accentColor !== 'rgb(0, 94, 255)') bad.push('header copy/accent')
  if (!s.lead?.startsWith('Baca pengalaman pasangan yang mengirim undangan lewat Diamengundang')) bad.push('lead copy')
  if (!s.notice.includes('Contoh ulasan — nama, teks, dan angka adalah placeholder.')) bad.push(`placeholder notice "${s.notice}"`)
  if (s.chip !== 'Contoh' || !s.chipInSummary) bad.push(`Contoh chip "${s.chip}" inSum ${s.chipInSummary}`)
  if (s.verif) bad.push('contains "Terverifikasi"')
  if (s.cards !== 5 || s.listTag !== 'UL' || s.listRole !== 'list' || !s.directLis) bad.push(`list semantics cards ${s.cards}/${s.listTag}/${s.listRole}/${s.directLis}`)
  if (s.names.join('|') !== 'Rani & Dimas|Sinta Maharani|Fajar & Alya|Bayu Laksmana|Nadia & Reza') bad.push(`names ${s.names.join('|')}`)
  if (s.featName !== 'Rani & Dimas' || !s.featBlockquote) bad.push('featured = first review pull-quote')
  if (s.starGroups.length !== 6 || s.starGroups.some(g => g.role !== 'img' || g.svgs !== 5 || !/^Rating( contoh)? \d(,\d)? dari 5$/.test(g.label || ''))) bad.push(`stars ${JSON.stringify(s.starGroups)}`)
  if (s.starGroups[0].label !== 'Rating contoh 4,9 dari 5' || s.starGroups[0].on !== 5 || s.starGroups[0].clipped !== 1) bad.push(`summary stars ${JSON.stringify(s.starGroups[0])}`)
  if (s.stars4.label !== 'Rating 4 dari 5' || s.stars4.svgs !== 5 || s.stars4.full !== 4 || s.stars4.gray !== 5) bad.push(`4-star review ${JSON.stringify(s.stars4)}`)
  if (!s.allCardsSource) bad.push('card attribution')
  // 2 summary CTAs + 10 card links (more + read on each of 5 cards) + the mobile-only "Lihat semua" CTA (hidden above 768px).
  if (s.ext !== 13 || s.nonExt !== 0 || s.extBadRel !== 0 || s.extNoLabel !== 0) bad.push(`links ext ${s.ext}/${s.links} nonExt ${s.nonExt} badRel ${s.extBadRel} noLabel ${s.extNoLabel}`)
  if (s.summaryMaps !== ULASAN_MAPS || s.summaryWrite !== ULASAN_MAPS) bad.push(`summary hrefs ${s.summaryMaps} ${s.summaryWrite}`)
  if (!s.bayu?.hasMore || s.bayu.moreDisplay === 'none' || s.bayu.lines < 4.7 || s.bayu.lines > 5.3 || s.bayu.moreHref !== ULASAN_MAPS || !/^Baca ulasan lengkap Bayu Laksmana di Google Maps \(tab baru\)$/.test(s.bayu.moreLabel || '')) bad.push(`long clamp ${JSON.stringify(s.bayu)}`)
  if (s.sinta?.hasMore || s.rani?.hasMore) bad.push(`short reviews flagged ${JSON.stringify({ sinta: s.sinta?.hasMore, rani: s.rani?.hasMore })}`)
  if (s.imgs.length !== 3 || s.imgs.some(i => i.lazy !== 'lazy' || i.rp !== 'no-referrer' || !i.ok || !(i.w >= 42) || i.w !== i.h)) bad.push(`photos ${JSON.stringify(s.imgs)}`)
  if (s.initials.length !== 2 || s.initials.join(',') !== 'SM,BL') bad.push(`initials ${s.initials.join(',')}`)
  if (s.docOverflow > 1) bad.push(`doc overflow ${s.docOverflow}px`)
  if (bad.length) failures.push(`ulasan structure: ${bad.join('; ')}`)
  ulasan.structure = { ...s, starGroups: s.starGroups.length }
}

// 9 widths: order + bands, no overflow/clipped text, 3 cards + button on mobile, 5 cards otherwise, sticky >=900.
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#ulasan .ul-card')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(160)
  const r = await page.evaluate(() => {
    const root = document.querySelector('#ulasan'), wall = root.querySelector('.ul-wall'), sum = root.querySelector('.ul-sum')
    const cards = [...root.querySelectorAll('.ul-card')]
    const vis = cards.filter(c => c.getClientRects().length > 0)
    const issues = []
    const rect = el => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height } }
    const prev = root.previousElementSibling, next = root.nextElementSibling
    const bg = el => el ? getComputedStyle(el).backgroundColor : ''
    if (prev?.id !== 'bukutamu' || next?.id !== 'faq') issues.push(`neighbours ${prev?.id}/${next?.id}`)
    if (bg(prev) !== 'rgb(255, 255, 255)' || bg(root) !== 'rgb(248, 250, 252)' || bg(next) !== 'rgb(255, 255, 255)') issues.push(`bands ${bg(prev)} | ${bg(root)} | ${bg(next)}`)
    if (bg(document.querySelector('#form-lead')) !== 'rgb(248, 250, 252)') issues.push('form-lead band not muted')
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (docOverflow > 1) issues.push(`doc overflow ${docOverflow}px`)
    const secOverflow = root.scrollWidth - root.clientWidth
    if (secOverflow > 1) issues.push(`section overflow ${secOverflow}px`)
    const rootB = rect(root), wallB = rect(wall), sumB = rect(sum)
    const clampRows = []
    for (const c of vis) {
      const cb = rect(c), name = c.querySelector('.ulc-name')?.textContent || '?'
      if (cb.l < wallB.l - 1 || cb.r > wallB.r + 1) issues.push(`${name}: card outside wall column`)
      for (const el of c.querySelectorAll('.ulc-head, .ulc-av, .ulc-who, .ulc-name, .ulc-meta, .ulc-rate, .ul-stars, .ulc-text, .ulc-more, .ulc-foot, .ulc-src, .ulc-link, .ul-g')) {
        const eb = rect(el); if (eb.w < 0.5 || eb.h < 0.5) continue
        if (eb.l < cb.l - 1 || eb.r > cb.r + 1 || eb.t < cb.t - 1 || eb.b > cb.b + 1) issues.push(`${name}: ${el.className} spills out of card`)
        if (el.scrollWidth > el.clientWidth + 1) issues.push(`${name}: ${el.className} horizontal overflow (${el.scrollWidth}>${el.clientWidth})`)
      }
      const t = c.querySelector('.ulc-text'), m = c.querySelector('.ulc-more'), isFeat = c.classList.contains('is-feat')
      const lines = t ? Math.round((t.clientHeight / parseFloat(getComputedStyle(t).lineHeight)) * 100) / 100 : 0
      const hasMore = c.classList.contains('has-more'), linkShown = !!m && getComputedStyle(m).display !== 'none'
      clampRows.push({ name, feat: isFeat, clamped: c.classList.contains('is-clamped'), hasMore, linkShown, lines })
      if (hasMore) {
        if (!linkShown) issues.push(`${name}: has-more without visible link`)
        if (lines < 4.7 || lines > 5.3) issues.push(`${name}: clamped lines ${lines} (want ~5)`)
        if (m.getAttribute('href') !== 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8') issues.push(`${name}: more href`)
      } else if (t && t.scrollHeight > t.clientHeight + 1) issues.push(`${name}: clipped text without link (${t.scrollHeight}>${t.clientHeight})`)
    }
    let overlaps = 0
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = rect(vis[i]), b = rect(vis[j])
      if (a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1) overlaps++
    }
    if (overlaps) issues.push(`card overlaps ${overlaps}`)
    if (sumB.l < rootB.l - 1 || sumB.r > rootB.r + 1) issues.push('summary outside section')
    if (sum.scrollWidth > sum.clientWidth + 1) issues.push(`summary overflow ${sum.scrollWidth}>${sum.clientWidth}`)
    for (const el of sum.querySelectorAll('.uls-top, .uls-score, .uls-num, .uls-count, .uls-count b, .ul-chip-ex, .ul-btn, .ul-g')) {
      const eb = rect(el); if (eb.w < 0.5 || eb.h < 0.5) continue
      if (eb.l < sumB.l - 1 || eb.r > sumB.r + 1 || eb.t < sumB.t - 1 || eb.b > sumB.b + 1) issues.push(`summary child ${el.className} spills`)
      if (el.scrollWidth > el.clientWidth + 1) issues.push(`summary child ${el.className} overflow (${el.scrollWidth}>${el.clientWidth})`)
    }
    const more = root.querySelector('.ul-more-maps')
    const moreShown = !!more && more.getClientRects().length > 0 && getComputedStyle(more).display !== 'none'
    if (moreShown) {
      const mb = rect(more)
      if (mb.r > wallB.r + 1 || mb.l < wallB.l - 1) issues.push('mobile more button outside wall column')
      if (more.scrollWidth > more.clientWidth + 1) issues.push('mobile more button text overflow')
    }
    const mobile = window.innerWidth < 768
    const hidden = cards.filter(c => !c.getClientRects().length)
    if (mobile) {
      if (vis.length !== 3) issues.push(`mobile visible cards ${vis.length} (want 3)`)
      if (!moreShown) issues.push('mobile "Lihat semua" button missing')
      if (more && more.getAttribute('href') !== 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8') issues.push('mobile more href')
      if (cards.length !== 5 || hidden.length !== 2 || hidden.some(c => getComputedStyle(c.closest('li')).display !== 'none')) issues.push(`mobile hidden cards ${hidden.length}/${cards.length} not display:none`)
    } else {
      if (vis.length !== 5) issues.push(`visible cards ${vis.length} (want 5)`)
      if (moreShown) issues.push('mobile "Lihat semua" button visible above 768px')
    }
    const pos = getComputedStyle(sum).position
    if (window.innerWidth >= 900) {
      if (pos !== 'sticky') issues.push(`summary position ${pos} (want sticky)`)
      if (sumB.r > wallB.l + 1) issues.push('summary not in the left column')
    } else {
      if (pos === 'sticky') issues.push('summary sticky below 900px')
      if (sumB.b > wallB.t + 1) issues.push('summary not above the wall below 900px')
    }
    const cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length
    const wantCols = mobile ? 1 : 2
    if (cols !== wantCols) issues.push(`wall columns ${cols} (want ${wantCols})`)
    return { width: window.innerWidth, visible: vis.length, cols, pos, sumH: sum.offsetHeight, wallH: wall.offsetHeight, docOverflow, secOverflow, moreShown, clampRows, issues }
  })
  if (r.issues.length) failures.push(`ulasan @${width}: ${r.issues.join('; ')}`)
  if (width === 1440) {
    const bayu = r.clampRows.find(c => c.name === 'Bayu Laksmana'), sinta = r.clampRows.find(c => c.name === 'Sinta Maharani')
    if (!bayu?.hasMore || sinta?.hasMore) failures.push(`ulasan clamp @1440: ${JSON.stringify(r.clampRows)}`)
    ulasan.clamp.desktop = r.clampRows
  }
  if (width === 390) {
    const rani = r.clampRows.find(c => c.name === 'Rani & Dimas')
    if (!rani?.hasMore || rani.lines < 4.7 || rani.lines > 5.3 || r.clampRows.length !== 3) failures.push(`ulasan clamp @390: ${JSON.stringify(r.clampRows)}`)
    ulasan.clamp.mobile = r.clampRows
  }
  ulasan.widths.push({ ...r, clampRows: r.clampRows.length })
}

// Sticky summary geometry: pinned 24px below the sticky navbar, inside its column and the wall's bounds.
for (const [width, height] of [[1440, 900], [1280, 800], [1024, 768], [900, 800]]) {
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#ulasan .ul-card')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(160)
  const st = await page.evaluate(() => {
    const s = document.querySelector('#ulasan'), sum = s.querySelector('.ul-sum'), wall = s.querySelector('.ul-wall'), head = document.querySelector('.site-header')
    const top = window.scrollY + s.getBoundingClientRect().top
    window.scrollTo(0, top + 420)
    const sb = sum.getBoundingClientRect(), wb = wall.getBoundingClientRect(), hb = head.getBoundingClientRect()
    return { pos: getComputedStyle(sum).position, sumTop: Math.round(sb.top), sumBottom: Math.round(sb.bottom), wallBottom: Math.round(wb.bottom), navBottom: Math.round(hb.bottom), gapBelowNav: Math.round(sb.top - hb.bottom), insideCol: sb.right <= wb.left, insideWall: sb.bottom <= wb.bottom + 1, topPinned: Math.abs(sb.top - (hb.bottom + 24)) <= 1, wallStillScrolling: wb.top < 0 }
  })
  const bad = []
  if (st.pos !== 'sticky') bad.push(`position ${st.pos}`)
  if (!st.insideCol) bad.push('left column')
  if (!st.insideWall) bad.push(`escapes wall bottom ${st.sumBottom}>${st.wallBottom}`)
  if (st.gapBelowNav < 16) bad.push(`too close to navbar (gap ${st.gapBelowNav})`)
  if (!st.topPinned) bad.push(`not pinned below navbar (top ${st.sumTop}, nav ${st.navBottom})`)
  if (!st.wallStillScrolling) bad.push('wall not scrolling at probe point')
  if (bad.length) failures.push(`ulasan sticky @${width}: ${bad.join('; ')} ${JSON.stringify(st)}`)
  ulasan.sticky.push({ width, ...st })
}

// Reduced motion: no running animations / no transitions inside the section.
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#ulasan .ul-card')
await page.evaluate(() => document.querySelector('#ulasan').scrollIntoView({ block: 'center' }))
await page.waitForTimeout(300)
const ulRm = await page.evaluate(() => {
  const root = document.querySelector('#ulasan')
  const anims = root.getAnimations({ subtree: true })
  return { all: anims.length, running: anims.filter(a => a.playState === 'running').length, transition: getComputedStyle(root.querySelector('.ul-card')).transitionDuration, cards: root.querySelectorAll('.ul-card').length, visible: [...root.querySelectorAll('.ul-card')].filter(c => c.getClientRects().length > 0).length }
})
if (ulRm.all !== 0 || ulRm.running !== 0) failures.push(`ulasan reduced motion: running animations ${JSON.stringify(ulRm)}`)
ulasan.rm = ulRm

// Null/failed data fallback via the dev-only hook (/?ulasanFallback=1): compact heading + Maps button.
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(`${URL}/?ulasanFallback=1`)
await page.waitForSelector('#ulasan .ul-fallback')
await page.waitForTimeout(120)
const ulFb = await page.evaluate(() => {
  const root = document.querySelector('#ulasan'), a = root.querySelector('.ul-fallback a')
  const prev = root.previousElementSibling, next = root.nextElementSibling
  return {
    cards: root.querySelectorAll('.ul-card').length, sum: !!root.querySelector('.ul-sum'), notice: !!root.querySelector('.ul-demo-note'), chip: root.querySelectorAll('.ul-chip-ex').length, more: !!root.querySelector('.ul-more-maps'),
    h2: root.querySelector('h2')?.textContent, eyebrow: root.querySelector('.ul-eyebrow')?.textContent, btn: a?.textContent, href: a?.getAttribute('href'), target: a?.target, rel: a?.rel, label: a?.getAttribute('aria-label'),
    prev: prev?.id, next: next?.id, bg: getComputedStyle(root).backgroundColor, docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, h: root.offsetHeight,
  }
})
{
  const f = ulFb, bad = []
  if (f.cards !== 0 || f.sum || f.notice || f.chip !== 0 || f.more) bad.push(`fallback still shows data UI ${JSON.stringify({ cards: f.cards, sum: f.sum, notice: f.notice, chip: f.chip, more: f.more })}`)
  if (f.h2 !== 'Cerita dari pasangan yang sudah memakai Diamengundang.' || f.eyebrow !== 'Ulasan Google') bad.push('fallback heading')
  if (f.btn !== 'Lihat ulasan kami di Google Maps' || f.href !== ULASAN_MAPS || f.target !== '_blank' || !/noopener/.test(f.rel) || !/noreferrer/.test(f.rel) || !/tab baru/.test(f.label || '')) bad.push(`fallback button ${JSON.stringify({ btn: f.btn, href: f.href, target: f.target, rel: f.rel, label: f.label })}`)
  if (f.prev !== 'bukutamu' || f.next !== 'faq' || f.bg !== 'rgb(248, 250, 252)') bad.push(`fallback section ${f.prev}/${f.next}/${f.bg}`)
  if (f.docOverflow > 1) bad.push(`fallback doc overflow ${f.docOverflow}px`)
  if (bad.length) failures.push(`ulasan fallback: ${bad.join('; ')}`)
  ulasan.fallback = f
}
ulasan.googleRequests = [...googleRequests]
if (googleRequests.length) failures.push(`ulasan made Google requests on load: ${googleRequests.join(', ')}`)
await page.emulateMedia({ reducedMotion: 'no-preference' })

// ---------- FAQ (#faq, white band after #ulasan; approved seed copy) ----------
const FAQ_QA = [
  ['Berapa lama undangan selesai dibuat?', 'Setelah pembayaran berhasil, kamu bisa langsung membuat undangan sendiri. Cukup isi data mempelai dan detail acara, dan undangan siap dibagikan dalam 5–10 menit.'],
  ['Apa perbedaan kategori Aesthetic, Platinum, dan Exclusive?', 'Ketiganya dibedakan dari pemakaian foto dan animasi. Aesthetic tanpa foto mempelai, Platinum memakai foto tanpa animasi, dan Exclusive memakai foto sekaligus animasi.'],
  ['Apakah undangan bisa direvisi?', 'Bisa. Kamu bebas mengubah isi undangan sepuasnya, kapan saja, sampai hari acara.'],
  ['Apakah warna dan ornamen tema bisa diubah?', 'Warna, ornamen, dan elemen desain tema tidak bisa diubah sendiri. Kalau ingin tampilan yang berbeda, hubungi admin untuk memesan paket custom desain.'],
  ['Apakah tema bisa diganti setelah membeli?', 'Bisa, selama tema baru masih dalam kategori yang sama dengan tema yang kamu beli.'],
  ['Berapa lama undangan bisa diakses?', 'Undangan tetap aktif tanpa batas waktu selama layanan Diamengundang beroperasi.'],
  ['Metode pembayaran apa saja yang tersedia?', 'Pembayaran diproses melalui payment gateway, jadi tersedia banyak pilihan, termasuk QRIS. Semua metode yang bisa dipakai akan tampil di halaman pembayaran.'],
  ['Apakah ada batasan jumlah tamu dan foto?', 'Jumlah tamu undangan tidak dibatasi. Untuk kategori Platinum dan Exclusive, kamu bisa mengunggah hingga 25 foto, termasuk foto profil mempelai.'],
  ['Apa yang dibutuhkan untuk memakai Bukutamu Digital?', 'Cukup ponsel untuk memindai QR code tamu di lokasi acara. Kalau ingin lebih praktis, tersedia paket lengkap dengan petugas dan perangkat dari tim Diamengundang.'],
]
const faq = { structure: null, widths: [], sticky: [], interaction: null, rm: null, copy: null, jsonLdOffLanding: null }
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#faq .faq-item')
await page.evaluate(() => document.fonts.ready)
const faqSettled = () => page.waitForFunction(() => {
  const list = document.querySelector('#faq .faq-list')
  const items = [...document.querySelectorAll('#faq .faq-item')]
  return items.length === 9 && !!list?.classList.contains('is-enhanced') && items.every(item => {
    const panel = item.querySelector('.faq-panel'), cs = getComputedStyle(panel), h = panel.getBoundingClientRect().height
    return item.querySelector('.faq-trigger')?.getAttribute('aria-expanded') === 'true'
      ? h > 10 && cs.visibility === 'visible'
      : h < 0.5 && cs.visibility === 'hidden'
  })
}, null, { timeout: 8000 })
await faqSettled()

// Structure, semantics, typography, JSON-LD and copy at 1440.
const faqStruct = await page.evaluate(() => {
  const root = document.querySelector('#faq')
  const grid = root.querySelector('.faq-grid'), intro = root.querySelector('.faq-intro'), main = root.querySelector('.faq-main'), list = root.querySelector('.faq-list')
  const items = [...root.querySelectorAll('.faq-item')]
  const bg = el => el ? getComputedStyle(el).backgroundColor : ''
  const prev = root.previousElementSibling, next = root.nextElementSibling
  const lds = [...document.querySelectorAll('head script[type="application/ld+json"]')]
  const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').map(parseFloat)
  const maxTrans = sel => {
    const el = root.querySelector(sel); if (!el) return 0
    return Math.max(...getComputedStyle(el).transitionDuration.split(',').map(s => parseFloat(s) * (s.trim().endsWith('ms') ? 0.001 : 1)))
  }
  const info = items.map(item => {
    const btn = item.querySelector('.faq-trigger'), panel = item.querySelector('.faq-panel'), ans = item.querySelector('.faq-answer'), ico = item.querySelector('.faq-ico')
    const q = btn.querySelector('.faq-question')
    const ir = ico.getBoundingClientRect(), pr = panel.getBoundingClientRect(), br = btn.getBoundingClientRect()
    return {
      q: q?.textContent, a: ans?.textContent, tag: btn.tagName, parent: btn.parentElement.tagName, h3: !!btn.closest('h3'),
      id: btn.id, controls: btn.getAttribute('aria-controls'), panelId: panel.id, role: panel.getAttribute('role'), labelledby: panel.getAttribute('aria-labelledby'),
      expanded: btn.getAttribute('aria-expanded'), open: item.classList.contains('is-open'), h: Math.round(pr.height), vis: getComputedStyle(panel).visibility,
      inert: panel.hasAttribute('inert'), ariaHidden: panel.getAttribute('aria-hidden'),
      ico: [Math.round(ir.width), Math.round(ir.height), getComputedStyle(ico).borderRadius], btnH: Math.round(br.height),
      overflow: btn.scrollWidth > btn.clientWidth + 1 || btn.scrollHeight > btn.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1 || q.scrollHeight > q.clientHeight + 1,
    }
  })
  const link = root.querySelector('.faq-btn')
  const csGrid = getComputedStyle(grid)
  return {
    tag: root.tagName, id: root.id, labelledby: root.getAttribute('aria-labelledby'), titleId: root.querySelector('h2')?.id, h2count: root.querySelectorAll('h2').length,
    h2: root.querySelector('h2')?.textContent, eyebrow: root.querySelector('.faq-eyebrow')?.textContent, lead: root.querySelector('.faq-lead')?.textContent,
    prevId: prev?.id, nextId: next?.id, prevBg: bg(prev), bg: bg(root), nextBg: bg(next), leadBg: bg(next),
    link: { text: link?.textContent, href: link?.getAttribute('href'), tag: link?.tagName },
    items: info, h3count: root.querySelectorAll('h3').length, listTag: list?.tagName, listRole: list?.getAttribute('role'),
    directLis: [...list.children].every(el => el.tagName === 'LI'), enhanced: list.classList.contains('is-enhanced'),
    cols: csGrid.gridTemplateColumns.split(' ').length, ratio57: cols.length === 2 ? +(cols[0] / (cols[0] + cols[1])).toFixed(3) : null, gap: parseFloat(csGrid.columnGap), introPos: getComputedStyle(intro).position,
    triggerFs: getComputedStyle(root.querySelector('.faq-trigger')).fontSize, triggerFw: getComputedStyle(root.querySelector('.faq-trigger')).fontWeight,
    triggerColor: getComputedStyle(root.querySelector('.faq-trigger')).color, answerFs: getComputedStyle(root.querySelector('.faq-answer')).fontSize,
    answerColor: getComputedStyle(root.querySelector('.faq-answer')).color, answerLh: parseFloat(getComputedStyle(root.querySelector('.faq-answer')).lineHeight),
    trans: { trigger: maxTrans('.faq-trigger'), panel: maxTrans('.faq-panel'), icon: maxTrans('.faq-ico svg'), btn: maxTrans('.faq-btn') },
    panelProp: getComputedStyle(root.querySelector('.faq-panel')).transitionProperty,
    lds: lds.length, ldTexts: lds.map(s => s.textContent), docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    bodyText: document.body.textContent || '', fiturText: document.querySelector('#fitur')?.textContent || '',
    scrolls: intro.scrollWidth > intro.clientWidth + 1 || main.scrollWidth > main.clientWidth + 1,
  }
})
{
  const s = faqStruct, bad = []
  const qs = s.items.map(i => i.q), ans = s.items.map(i => i.a)
  const wantQ = FAQ_QA.map(x => x[0]), wantA = FAQ_QA.map(x => x[1])
  if (s.tag !== 'SECTION' || s.id !== 'faq' || s.labelledby !== 'faq-title' || s.titleId !== 'faq-title' || s.h2count !== 1) bad.push('section/label')
  if (s.prevId !== 'ulasan' || s.nextId !== 'form-lead') bad.push(`neighbours ${s.prevId}/${s.nextId}`)
  if (s.prevBg !== 'rgb(248, 250, 252)' || s.bg !== 'rgb(255, 255, 255)' || s.nextBg !== 'rgb(248, 250, 252)' || s.leadBg !== 'rgb(248, 250, 252)') bad.push(`bands ${s.prevBg} | ${s.bg} | ${s.nextBg} | lead ${s.leadBg}`)
  if (s.eyebrow !== 'FAQ' || s.h2 !== 'Pertanyaan yang sering diajukan.' || s.lead !== 'Belum menemukan jawabannya? Tim kami siap membantu.') bad.push('intro copy')
  if (s.link.tag !== 'A' || s.link.text !== 'Konsultasi' || s.link.href !== '/#form-lead') bad.push(`Konsultasi link ${JSON.stringify(s.link)}`)
  if (s.items.length !== 9 || s.h3count !== 9 || qs.join('|') !== wantQ.join('|')) bad.push(`questions ${s.items.length}/${s.h3count} ${qs.join('|')}`)
  if (ans.join('|') !== wantA.join('|')) bad.push('answers copy mismatch')
  if (s.listTag !== 'UL' || s.listRole !== 'list' || !s.directLis) bad.push(`list semantics ${s.listTag}/${s.listRole}/${s.directLis}`)
  for (let i = 0; i < s.items.length; i++) {
    const it = s.items[i], open = i === 0
    if (it.parent !== 'H3' || !it.h3 || it.tag !== 'BUTTON') bad.push(`item ${i}: not h3>button`)
    if (!it.id || it.controls !== it.panelId || it.labelledby !== it.id) bad.push(`item ${i}: aria wiring ${it.id}/${it.controls}/${it.panelId}/${it.labelledby}`)
    if (it.role !== 'region') bad.push(`item ${i}: role ${it.role}`)
    if (it.expanded !== String(open) || it.open !== open) bad.push(`item ${i}: default expanded ${it.expanded}`)
    if (it.vis !== (open ? 'visible' : 'hidden') || it.inert !== !open || it.ariaHidden !== (open ? null : 'true')) bad.push(`item ${i}: hidden state vis=${it.vis} inert=${it.inert} ariaHidden=${it.ariaHidden}`)
    if (open ? it.h < 40 : it.h !== 0) bad.push(`item ${i}: panel height ${it.h}`)
    if (it.ico[0] !== 32 || it.ico[1] !== 32 || it.ico[2] !== '50%') bad.push(`item ${i}: icon circle ${it.ico}`)
    if (it.btnH < 44 || it.overflow) bad.push(`item ${i}: trigger h=${it.btnH} overflow=${it.overflow}`)
  }
  if (s.cols !== 2 || Math.abs(s.ratio57 - 0.4167) > 0.005 || s.gap < 40 || s.introPos !== 'sticky') bad.push(`desktop layout cols=${s.cols} ratio=${s.ratio57} gap=${s.gap} pos=${s.introPos}`)
  if (s.triggerFs !== '18px' || s.triggerFw !== '600' || s.triggerColor !== 'rgb(17, 19, 24)') bad.push(`trigger type ${s.triggerFs}/${s.triggerFw}/${s.triggerColor}`)
  if (s.answerFs !== '16px' || s.answerColor !== 'rgb(71, 85, 105)' || !(s.answerLh / 16 >= 1.6)) bad.push(`answer type ${s.answerFs}/${s.answerColor}/${s.answerLh}`)
  if (!/grid-template-rows/.test(s.panelProp)) bad.push(`panel transition property ${s.panelProp}`)
  for (const [k, v] of Object.entries(s.trans)) if (!(v > 0 && v <= 0.25)) bad.push(`transition ${k} ${v}s (>250ms)`)
  if (s.docOverflow > 1 || s.scrolls) bad.push(`overflow doc=${s.docOverflow} scrolls=${s.scrolls}`)
  if (s.lds !== 1) bad.push(`JSON-LD scripts in head ${s.lds}`)
  else {
    let ld = null
    try { ld = JSON.parse(s.ldTexts[0]) } catch { bad.push('JSON-LD invalid JSON') }
    if (ld) {
      if (ld['@context'] !== 'https://schema.org' || ld['@type'] !== 'FAQPage' || !Array.isArray(ld.mainEntity) || ld.mainEntity.length !== 9) bad.push(`JSON-LD shape ${ld['@type']}/${ld.mainEntity?.length}`)
      else {
        const names = ld.mainEntity.map(e => e['@type'] === 'Question' ? e.name : ''), texts = ld.mainEntity.map(e => e.acceptedAnswer?.['@type'] === 'Answer' ? e.acceptedAnswer.text : '')
        if (names.join('|') !== wantQ.join('|') || texts.join('|') !== wantA.join('|')) bad.push('JSON-LD content differs from visible FAQ')
      }
    }
  }
  if (bad.length) failures.push(`faq structure: ${bad.join('; ')}`)
  faq.structure = { ...s, bodyText: undefined, ldTexts: s.ldTexts.length, fiturText: undefined }
}

// Copy fix: gallery limit 25 photos; no "tanpa batas" anywhere except the approved FAQ masa aktif answer.
{
  const s = faqStruct, bad = []
  const srcFeatures = await readFile('src/data/features.ts', 'utf8'), srcThemes = await readFile('src/data/themes.ts', 'utf8')
  const wantTile = 'Galeri hingga 25 foto untuk menampilkan momen berdua.'
  const wantItem = 'Galeri hingga 25 foto'
  if (!s.fiturText.includes('Photo Gallery') || !s.fiturText.includes(wantTile)) bad.push('fitur tile missing updated gallery description')
  if (!srcFeatures.includes(wantTile) || /tanpa batas/i.test(srcFeatures)) bad.push('src/data/features.ts gallery copy')
  if (!srcThemes.includes(`galeri: '${wantItem}'`) || /tanpa batas/i.test(srcThemes)) bad.push('src/data/themes.ts gallery copy')
  if (/galeri foto tanpa batas/i.test(s.bodyText)) bad.push('old "Galeri foto tanpa batas" still rendered')
  if (!s.bodyText.includes('Untuk kategori Platinum dan Exclusive, kamu bisa mengunggah hingga 25 foto, termasuk foto profil mempelai.')) bad.push('FAQ gallery answer missing Platinum/Exclusive scope')
  if (/Untuk galeri, kamu bisa mengunggah/.test(s.bodyText)) bad.push('old FAQ gallery answer still rendered')
  if (/galeri[^.]{0,60}tanpa batas|tanpa batas[^.]{0,60}(galeri|foto)/i.test(s.bodyText)) bad.push('gallery "tanpa batas" claim still rendered')
  const matches = [...s.bodyText.matchAll(/.{0,50}tanpa batas.{0,80}/g)].map(m => m[0])
  if (matches.length !== 1 || !/Undangan tetap aktif tanpa batas waktu selama layanan Diamengundang beroperasi\./.test(matches[0])) bad.push(`"tanpa batas" occurrences: ${JSON.stringify(matches)}`)
  if (bad.length) failures.push(`copy/gallery limit: ${bad.join('; ')}`)
  faq.copy = { fiturTileOk: s.fiturText.includes(wantTile), sourceOk: bad.length === 0, tanpaBatasCount: matches.length, tanpaBatasContext: matches }
}

// Interaction: click toggles + multiple open, keyboard Enter/Space, focus ring, height/visibility, aria state.
await page.goto(URL)
await page.waitForSelector('#faq .faq-item')
await page.evaluate(() => document.fonts.ready)
await faqSettled()
const faqItem = i => page.evaluate(index => {
  const item = document.querySelectorAll('#faq .faq-item')[index], btn = item.querySelector('.faq-trigger'), panel = item.querySelector('.faq-panel')
  return { expanded: btn.getAttribute('aria-expanded'), open: item.classList.contains('is-open'), h: Math.round(panel.getBoundingClientRect().height), vis: getComputedStyle(panel).visibility, inert: panel.hasAttribute('inert'), ariaHidden: panel.getAttribute('aria-hidden') }
}, i)
const faqOpenState = i => page.waitForFunction(index => {
  const item = document.querySelectorAll('#faq .faq-item')[index], panel = item.querySelector('.faq-panel'), cs = getComputedStyle(panel)
  return item.querySelector('.faq-trigger')?.getAttribute('aria-expanded') === 'true' && panel.getBoundingClientRect().height > 20 && cs.visibility === 'visible' && !panel.hasAttribute('inert') && panel.getAttribute('aria-hidden') === null
}, i, { timeout: 5000 })
const faqClosedState = i => page.waitForFunction(index => {
  const item = document.querySelectorAll('#faq .faq-item')[index], panel = item.querySelector('.faq-panel'), cs = getComputedStyle(panel)
  return item.querySelector('.faq-trigger')?.getAttribute('aria-expanded') === 'false' && panel.getBoundingClientRect().height < 0.5 && cs.visibility === 'hidden' && panel.hasAttribute('inert') && panel.getAttribute('aria-hidden') === 'true'
}, i, { timeout: 5000 })
const trigger = i => page.locator('#faq .faq-trigger').nth(i)
await trigger(1).click()
await faqOpenState(1)
const open1 = await faqItem(1), firstStillOpen = await faqItem(0)
await trigger(1).click()
await faqClosedState(1)
const closed1 = await faqItem(1)
await trigger(2).focus(); await page.keyboard.press('Enter'); await faqOpenState(2)
const open2Enter = await faqItem(2)
await page.keyboard.press('Tab')
const tabbedTo = await page.evaluate(() => document.activeElement?.id)
await page.keyboard.press('Space'); await faqOpenState(3)
const open3Space = await faqItem(3)
const focusRing = await page.evaluate(() => { const el = document.activeElement, cs = getComputedStyle(el); return { id: el.id, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, key: document.querySelectorAll('#faq .faq-trigger')[3].id } })
const openAfterKeys = await page.evaluate(() => [...document.querySelectorAll('#faq .faq-item')].map(i => i.querySelector('.faq-trigger').getAttribute('aria-expanded')))
// Konsultasi CTA: /#form-lead + trackLeadClick('faq')
await page.evaluate(() => { window.__faqEvents = []; window.gtag = (c, e, p) => window.__faqEvents.push([c, e, p]) })
await page.locator('#faq .faq-btn').click()
let hashOk = true
try { await page.waitForFunction(() => location.hash === '#form-lead' && document.activeElement?.id === 'form-lead', null, { timeout: 5000 }) } catch { hashOk = false }
const ctaClick = await page.evaluate(() => ({ hash: location.hash, path: location.pathname, events: window.__faqEvents || [], active: document.activeElement?.id }))
{
  const bad = []
  if (!firstStillOpen.open) bad.push('first item closed when opening second (multi-open broken)')
  if (!open1.open || open1.expanded !== 'true' || open1.vis !== 'visible' || open1.h < 20 || open1.inert || open1.ariaHidden !== null) bad.push(`click open ${JSON.stringify(open1)}`)
  if (closed1.open || closed1.expanded !== 'false' || closed1.vis !== 'hidden' || closed1.h !== 0 || !closed1.inert || closed1.ariaHidden !== 'true') bad.push(`click close ${JSON.stringify(closed1)}`)
  if (!open2Enter.open || open2Enter.vis !== 'visible' || open2Enter.h < 20) bad.push(`Enter toggle ${JSON.stringify(open2Enter)}`)
  if (!open3Space.open || open3Space.vis !== 'visible' || open3Space.h < 20) bad.push(`Space toggle ${JSON.stringify(open3Space)}`)
  if (openAfterKeys.map((x, i) => x === 'true' ? i : -1).filter(i => i >= 0).join(',') !== '0,2,3') bad.push(`multi-open after keys ${openAfterKeys.join(',')}`)
  if (tabbedTo !== focusRing.key) bad.push(`Tab from Q3 landed on ${tabbedTo} (want ${focusRing.key})`)
  if (focusRing.outlineStyle !== 'solid' || focusRing.outlineWidth !== '2px' || focusRing.outlineColor !== 'rgb(0, 94, 255)' || focusRing.id !== focusRing.key) bad.push(`focus ring ${JSON.stringify(focusRing)}`)
  if (!hashOk || ctaClick.hash !== '#form-lead' || ctaClick.path !== '/') bad.push(`Konsultasi navigation hash=${ctaClick.hash} path=${ctaClick.path}`)
  if (!ctaClick.events.some(e => e[1] === 'lead_cta_click' && e[2]?.source === 'faq')) bad.push(`trackLeadClick('faq') missing ${JSON.stringify(ctaClick.events)}`)
  if (ctaClick.active !== 'form-lead') bad.push(`form-lead not focused after CTA (${ctaClick.active})`)
  if (bad.length) failures.push(`faq interaction: ${bad.join('; ')}`)
  faq.interaction = { clickOpen: open1, clickClosed: closed1, enter: open2Enter, space: open3Space, openAfterKeys, focusRing, ctaClick }
}

// 9 widths: order/bands, 2 cols + sticky >=900 / stacked below, no overflow or clipped text; sticky probe on desktop.
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#faq .faq-item')
  await page.evaluate(() => document.fonts.ready)
  await faqSettled()
  const r = await page.evaluate(() => {
    const root = document.querySelector('#faq'), grid = root.querySelector('.faq-grid'), intro = root.querySelector('.faq-intro'), main = root.querySelector('.faq-main'), list = root.querySelector('.faq-list')
    const items = [...root.querySelectorAll('.faq-item')]
    const issues = []
    const rect = el => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height } }
    const bg = el => el ? getComputedStyle(el).backgroundColor : ''
    const precedes = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))
    const chain = ['#katalog', '#fitur', '#bukutamu', '#ulasan', '#faq', '#form-lead'].map(s => document.querySelector(s))
    if (!chain.every(Boolean) || chain.slice(1).some((el, i) => !precedes(chain[i], el))) issues.push('section order')
    const prev = root.previousElementSibling, next = root.nextElementSibling
    if (prev?.id !== 'ulasan' || next?.id !== 'form-lead') issues.push(`neighbours ${prev?.id}/${next?.id}`)
    if (bg(prev) !== 'rgb(248, 250, 252)' || bg(root) !== 'rgb(255, 255, 255)' || bg(next) !== 'rgb(248, 250, 252)') issues.push(`bands ${bg(prev)} | ${bg(root)} | ${bg(next)}`)
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (docOverflow > 1) issues.push(`doc overflow ${docOverflow}px`)
    const secOverflow = root.scrollWidth - root.clientWidth
    if (secOverflow > 1) issues.push(`section overflow ${secOverflow}px`)
    const rootB = rect(root), gridB = rect(grid), introB = rect(intro), mainB = rect(main), listB = rect(list)
    if (gridB.l < rootB.l - 1 || gridB.r > rootB.r + 1) issues.push('grid outside section')
    const cs = getComputedStyle(grid), cols = cs.gridTemplateColumns.split(' ').map(parseFloat)
    const desktop = window.innerWidth >= 900
    if (cols.length !== (desktop ? 2 : 1)) issues.push(`columns ${cols.length} want ${desktop ? 2 : 1}`)
    const pos = getComputedStyle(intro).position
    if (desktop) {
      if (pos !== 'sticky') issues.push(`intro position ${pos} want sticky`)
      if (Math.abs(introB.t - mainB.t) > 1) issues.push('intro/main not top aligned')
      if (introB.r > mainB.l + 1) issues.push('columns overlap')
      const ratio = cols[0] / (cols[0] + cols[1])
      if (Math.abs(ratio - 5 / 12) > 0.01) issues.push(`column ratio ${ratio.toFixed(3)} want ~0.4167`)
      if (parseFloat(cs.columnGap) < 40) issues.push(`column gap ${cs.columnGap}`)
    } else {
      if (pos === 'sticky') issues.push('intro sticky below 900px')
      if (introB.b > mainB.t + 1) issues.push('intro not stacked above the list')
    }
    const rows = []
    for (const item of items) {
      const btn = item.querySelector('.faq-trigger'), q = btn.querySelector('.faq-question'), ico = btn.querySelector('.faq-ico'), panel = item.querySelector('.faq-panel'), ans = item.querySelector('.faq-answer')
      const bb = rect(btn), ib = rect(ico), pr = rect(panel), pcs = getComputedStyle(panel), open = btn.getAttribute('aria-expanded') === 'true'
      if (bb.l < listB.l - 1 || bb.r > listB.r + 1) issues.push(`${q.textContent}: trigger outside list`)
      if (ib.l < bb.l - 1 || ib.r > bb.r + 1 || ib.t < bb.t - 1 || ib.b > bb.b + 1) issues.push(`${q.textContent}: icon outside trigger`)
      if (bb.h < 44) issues.push(`${q.textContent}: tap target ${Math.round(bb.h)}px`)
      if (btn.scrollWidth > btn.clientWidth + 1 || btn.scrollHeight > btn.clientHeight + 1) issues.push(`${q.textContent}: trigger clipped`)
      if (q.scrollWidth > q.clientWidth + 1 || q.scrollHeight > q.clientHeight + 1) issues.push(`${q.textContent}: question clipped`)
      if (open) {
        const inner = panel.querySelector('.faq-panel-in'), ar = rect(ans), ir = rect(inner)
        if (pcs.visibility !== 'visible' || pr.h < 10) issues.push(`${q.textContent}: open panel hidden`)
        if (pr.l < listB.l - 1 || pr.r > listB.r + 1) issues.push(`${q.textContent}: answer outside list`)
        if (ans.scrollWidth > ans.clientWidth + 1 || ar.b > ir.b + 1 || ar.r > ir.r + 1) issues.push(`${q.textContent}: open answer clipped`)
      } else if (pr.h > 0.5 || pcs.visibility !== 'hidden') issues.push(`${q.textContent}: closed panel visible (${Math.round(pr.h)}/${pcs.visibility})`)
      rows.push({ open, h: Math.round(pr.h) })
    }
    if (rows.length !== 9 || rows.filter(r => r.open).length !== 1 || !rows[0].open) issues.push(`default open ${JSON.stringify(rows)}`)
    return { width: window.innerWidth, cols: cols.length, pos, gap: cs.columnGap, h: Math.round(rootB.h), docOverflow, secOverflow, issues }
  })
  if (r.issues.length) failures.push(`faq @${width}: ${r.issues.join('; ')}`)
  faq.widths.push(r)
  if (width >= 900) {
    const st = await page.evaluate(() => {
      const root = document.querySelector('#faq'), intro = root.querySelector('.faq-intro'), main = root.querySelector('.faq-main'), nav = document.querySelector('.site-header')
      window.scrollTo(0, window.scrollY + root.getBoundingClientRect().top + 220)
      const rb = root.getBoundingClientRect(), ib = intro.getBoundingClientRect(), mb = main.getBoundingClientRect(), nb = nav.getBoundingClientRect()
      return { width: window.innerWidth, scrollY: Math.round(window.scrollY), introTop: Math.round(ib.top), navBottom: Math.round(nb.bottom), gapBelowNav: Math.round(ib.top - nb.bottom), pinned: Math.abs(ib.top - (nb.bottom + 24)) <= 1, insideCol: ib.right <= mb.left + 1, insideSection: ib.bottom <= rb.bottom + 1 && ib.top >= rb.top - 1, bottomClear: Math.round(rb.bottom - ib.bottom), mainScrolled: mb.top < 0 }
    })
    const badS = []
    if (!st.pinned) badS.push(`not pinned 24px below navbar (top ${st.introTop}, nav ${st.navBottom})`)
    if (!st.insideCol) badS.push('not within left column')
    if (!st.insideSection) badS.push('leaves section bounds')
    if (!st.mainScrolled) badS.push('accordion not scrolling at probe')
    if (st.bottomClear < 0) badS.push('overflow bottom')
    if (badS.length) failures.push(`faq sticky @${width}: ${badS.join('; ')} ${JSON.stringify(st)}`)
    faq.sticky.push({ ...st, ok: badS.length === 0 })
  }
}

// JSON-LD must not appear off the landing page (/tema).
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(`${URL}/tema`)
await page.waitForFunction(() => !document.querySelector('#faq') && document.body.textContent.length > 200, null, { timeout: 8000 })
const faqLdOff = await page.evaluate(() => ({ ld: document.querySelectorAll('script[type="application/ld+json"]').length, faq: !!document.querySelector('#faq'), path: location.pathname }))
if (faqLdOff.ld !== 0 || faqLdOff.faq || faqLdOff.path !== '/tema') failures.push(`faq JSON-LD off landing: ${JSON.stringify(faqLdOff)}`)
faq.jsonLdOffLanding = faqLdOff

// Reduced motion: zero animations/transitions; removing the enhancement class reveals all 9 answers.
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#faq .faq-item')
await faqSettled()
const faqRm = await page.evaluate(() => {
  const root = document.querySelector('#faq'), list = root.querySelector('.faq-list')
  const dur = sel => { const el = root.querySelector(sel); if (!el) return -1; return Math.max(...getComputedStyle(el).transitionDuration.split(',').map(s => parseFloat(s) * (s.trim().endsWith('ms') ? 0.001 : 1))) * 1000 }
  const durs = { trigger: dur('.faq-trigger'), ico: dur('.faq-ico'), 'ico svg': dur('.faq-ico svg'), panel: dur('.faq-panel'), btn: dur('.faq-btn') }
  const anims = root.getAnimations({ subtree: true }).map(a => ({ state: a.playState, name: a.animationName || a.transitionProperty || 'anim' }))
  list.classList.remove('is-enhanced')
  const noEnhance = [...root.querySelectorAll('.faq-item')].map(item => {
    const p = item.querySelector('.faq-panel'), a = item.querySelector('.faq-answer'), pr = p.getBoundingClientRect(), ar = a.getBoundingClientRect()
    return { vis: getComputedStyle(p).visibility, h: Math.round(pr.height), readable: ar.height > 10 && ar.bottom <= pr.bottom + 1 && ar.width > 40, expanded: item.querySelector('.faq-trigger').getAttribute('aria-expanded') }
  })
  list.classList.add('is-enhanced')
  const reCollapsed = [...root.querySelectorAll('.faq-item:not(.is-open) .faq-panel')].map(p => ({ h: Math.round(p.getBoundingClientRect().height), vis: getComputedStyle(p).visibility }))
  return { anims, durs, noEnhance, reCollapsed }
})
{
  const bad = []
  if (faqRm.anims.length) bad.push(`animations ${JSON.stringify(faqRm.anims)}`)
  for (const [k, v] of Object.entries(faqRm.durs)) if (v !== 0) bad.push(`transition ${k} ${v}ms`)
  if (faqRm.noEnhance.length !== 9 || faqRm.noEnhance.some(p => p.vis !== 'visible' || !p.readable)) bad.push(`no-enhancement answers not all readable ${JSON.stringify(faqRm.noEnhance)}`)
  if (faqRm.reCollapsed.length !== 8 || faqRm.reCollapsed.some(p => p.h !== 0 || p.vis !== 'hidden')) bad.push(`re-collapse failed ${JSON.stringify(faqRm.reCollapsed)}`)
  if (bad.length) failures.push(`faq reduced motion: ${bad.join('; ')}`)
  faq.rm = { anims: faqRm.anims.length, durs: faqRm.durs, noEnhanceVisible: faqRm.noEnhance.filter(p => p.readable && p.vis === 'visible').length, recollapsed: faqRm.reCollapsed.length }
}
await page.emulateMedia({ reducedMotion: 'no-preference' })

// ---------- Form Lead (#form-lead, muted band after #faq; Varian A) ----------
const leadForm = { units: null, structure: null, cta: null, empty: null, phone: null, date: null, other: null, honeypot: null, success: null, failure: null, widths: [], rm: null }
const LF_SUCCESS = 'Data berhasil dikirim. Admin Diamengundang akan menghubungi Anda melalui WhatsApp.'
const LF_POINTS = [
  ['Undangan siap dalam 5–10 menit', 'Setelah pembayaran, kamu isi data mempelai dan undangan siap dibagikan.'],
  ['Revisi sepuasnya sampai hari acara', 'Isi undangan bisa kamu ubah kapan saja, sampai hari-H.'],
  ['Dihubungi admin lewat WhatsApp', 'Admin membantu memilih tema dan paket, dan menjawab pertanyaanmu.'],
]
const LF_STEPS = ['Isi data', 'Dihubungi via WhatsApp', 'Pilih tema atau paket']
const LF_ERRORS = ['Nama wajib diisi.', 'Nomor WhatsApp wajib diisi.', 'Tanggal acara wajib diisi.', 'Kota asal wajib diisi.', 'Pilih salah satu sumber terlebih dahulu.']
const lfInfos = []
page.on('console', msg => { if (msg.type() === 'info' && /\[lead\]/.test(msg.text())) lfInfos.push(msg.text()) })
const lfToday = () => page.evaluate(() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })
const lfDay = offset => page.evaluate(off => { const d = new Date(); d.setDate(d.getDate() + off); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` }, offset)
const lfGtagEvents = () => page.evaluate(() => (window.__events || []).filter(e => e.via === 'gtag' && String(e.name).startsWith('lead_form')))
const lfFillValid = async source => {
  await page.locator('#lf-name').fill('Rani Wijaya')
  await page.locator('#lf-whatsapp').fill('+62 812-3456-7890')
  await page.locator('#lf-whatsapp').blur()
  await page.locator('#lf-eventDate').fill(await lfToday())
  await page.locator('#lf-city').fill('Bandung')
  await page.locator('#lf-source').selectOption(source)
}

// Unit checks: phone normalisation, validation messages, date rules, source codes (pure module served by Vite).
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
const lfUnits = await page.evaluate(async () => {
  const L = await import('/src/lib/lead.ts')
  const phoneCases = [
    ['0812 3456 7890', '081234567890', false],
    ['0812-3456-7890', '081234567890', false],
    ['(0812) 3456.7890', '081234567890', false],
    ['+62 812-3456-7890', '081234567890', true],
    ['62 812 3456 7890', '081234567890', true],
    ['+6281234567890', '081234567890', true],
  ]
  const phoneBad = []
  for (const [raw, want, conv] of phoneCases) {
    const got = L.normalizePhone(raw)
    if (got.value !== want || got.converted !== conv) phoneBad.push(`${raw} => ${JSON.stringify(got)}`)
  }
  const waCases = [
    ['0812 3456 7890', ''],
    ['81234567890', L.LEAD_MESSAGES.waPrefix],
    ['0812', L.LEAD_MESSAGES.waLength],
    ['0812abc', L.LEAD_MESSAGES.waDigits],
    ['', L.LEAD_MESSAGES.waRequired],
    ['081234567890123', L.LEAD_MESSAGES.waLength],
  ]
  const waBad = waCases.filter(([raw, err]) => L.validateLeadField('whatsapp', raw).error !== err).map(([raw, err]) => `${JSON.stringify(raw)} => ${JSON.stringify(L.validateLeadField('whatsapp', raw).error)} want ${JSON.stringify(err)}`)
  const today = L.todayISO()
  const d = new Date(); d.setDate(d.getDate() - 1)
  const yesterday = L.todayISO(d)
  d.setDate(d.getDate() + 2)
  const tomorrow = L.todayISO(d)
  const dateCases = [['', L.LEAD_MESSAGES.dateRequired], [yesterday, L.LEAD_MESSAGES.datePast], [today, ''], [tomorrow, ''], ['2026-02-31', L.LEAD_MESSAGES.dateInvalid], ['22-12-2026', L.LEAD_MESSAGES.dateInvalid]]
  const dateBad = dateCases.filter(([raw, err]) => L.validateLeadField('eventDate', raw).error !== err).map(([raw, err]) => `${raw} => ${JSON.stringify(L.validateLeadField('eventDate', raw).error)} want ${JSON.stringify(err)}`)
  const base = { name: 'Rani Wijaya', whatsapp: '+62 812-3456-7890', eventDate: today, city: 'Bandung', source: 'lainnya', sourceOther: '' }
  const v1 = L.validateLead(base)
  const v2 = L.validateLead({ ...base, source: 'instagram', sourceOther: 'abaikan' })
  const v3 = L.validateLead({ ...base, source: 'undangan_teman', sourceOther: '' })
  const v4 = L.validateLead({ ...base, name: ' R ', city: 'B', whatsapp: '0812', eventDate: yesterday, source: '' })
  const now = new Date()
  const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return {
    phoneBad, waBad, dateBad,
    sourceOtherReq: v1.errors.sourceOther === L.LEAD_MESSAGES.sourceOtherRequired,
    sourceOtherIgnored: v2.cleaned.sourceOther === '' && !v2.errors.sourceOther && v2.cleaned.source === 'instagram',
    underscore: v3.cleaned.source === 'undangan_teman' && Object.keys(v3.errors).length === 0 && v3.cleaned.whatsapp === '081234567890',
    errs4: v4.errors,
    sources: L.LEAD_SOURCES.map(s => s.value),
    localToday: today === localToday,
    simDelay: L.LEAD_SIM_DELAY_MS,
  }
})
{
  const u = lfUnits, bad = []
  if (u.phoneBad.length) bad.push(`phone ${u.phoneBad.join('; ')}`)
  if (u.waBad.length) bad.push(`wa ${u.waBad.join('; ')}`)
  if (u.dateBad.length) bad.push(`date ${u.dateBad.join('; ')}`)
  if (!u.sourceOtherReq) bad.push('sourceOther not required for lainnya')
  if (!u.sourceOtherIgnored) bad.push('sourceOther not ignored / cleared for non-lainnya')
  if (!u.underscore) bad.push('source code undangan_teman / cleaned payload')
  if (u.errs4.name !== 'Nama minimal 2 karakter.' || u.errs4.city !== 'Kota asal minimal 2 karakter.' || u.errs4.whatsapp !== 'Nomor WhatsApp harus 10–14 digit.' || u.errs4.eventDate !== 'Tanggal acara tidak boleh sebelum hari ini.' || u.errs4.source !== 'Pilih salah satu sumber terlebih dahulu.') bad.push(`field messages ${JSON.stringify(u.errs4)}`)
  if (u.sources.join(',') !== 'teman,instagram,tiktok,undangan_teman,vendor,lainnya') bad.push(`sources ${u.sources.join(',')}`)
  if (!u.localToday) bad.push('todayISO is not local date')
  if (u.simDelay !== 900) bad.push(`sim delay ${u.simDelay}`)
  if (bad.length) failures.push(`lead form units: ${bad.join('; ')}`)
  leadForm.units = u
}

// Structure, copy, semantics at 1440.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await page.evaluate(() => document.fonts.ready)
const lfStruct = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), form = root.querySelector('form'), card = root.querySelector('.lf-card'), left = root.querySelector('.lf-left'), head = root.querySelector('.lf-head'), extra = root.querySelector('.lf-extra'), grid = root.querySelector('.lf-grid')
  const bg = el => el ? getComputedStyle(el).backgroundColor : ''
  const r = el => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height } }
  const fields = ['name', 'whatsapp', 'eventDate', 'city', 'source'].map(f => {
    const el = document.getElementById(`lf-${f}`), label = root.querySelector(`label[for="lf-${f}"]`)
    return { f, tag: el.tagName, type: el.getAttribute('type'), name: el.getAttribute('name'), label: label?.textContent, autocomplete: el.getAttribute('autocomplete'), required: el.hasAttribute('required'), ariaRequired: el.getAttribute('aria-required'), id: el.id, h: Math.round(el.getBoundingClientRect().height) }
  })
  const hp = root.querySelector('.lf-hp'), hpInput = hp?.querySelector('input'), hpBox = hpInput?.getBoundingClientRect()
  return {
    tag: root.tagName, id: root.id, cls: root.className, tabindex: root.getAttribute('tabindex'), labelledby: root.getAttribute('aria-labelledby'), h2id: root.querySelector('h2')?.id,
    prevId: root.previousElementSibling?.id, nextId: root.nextElementSibling?.id ?? null, bg: bg(root), prevBg: bg(root.previousElementSibling),
    eyebrow: root.querySelector('.lf-eyebrow')?.textContent, h2: root.querySelector('h2')?.textContent, acc: root.querySelector('.lf-acc')?.textContent, accColor: getComputedStyle(root.querySelector('.lf-acc')).color,
    lead: root.querySelector('.lf-lead')?.textContent,
    points: [...root.querySelectorAll('.lf-points li')].map(li => [li.querySelector('b')?.textContent, li.querySelector('div > span')?.textContent]),
    pointsRole: root.querySelector('.lf-points')?.getAttribute('role'),
    stepsTitle: root.querySelector('.lf-steps-title')?.textContent, steps: [...root.querySelectorAll('.lf-steps li')].map(li => li.querySelector('b')?.textContent),
    cardTitle: root.querySelector('.lf-card-title')?.textContent, cardSub: root.querySelector('.lf-card-sub')?.textContent,
    submit: root.querySelector('.lf-submit')?.textContent?.trim(), submitType: root.querySelector('.lf-submit')?.getAttribute('type'), info: root.querySelector('.lf-info span')?.textContent,
    noValidate: form.hasAttribute('novalidate'), fields, min: document.getElementById('lf-eventDate')?.getAttribute('min'),
    today: (() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })(),
    hp: hp ? { ariaHidden: hp.getAttribute('aria-hidden'), inputName: hpInput?.getAttribute('name'), tabIndex: hpInput?.tabIndex, w: Math.round(hpBox.width), h: Math.round(hpBox.height), label: hp.querySelector('label')?.textContent, pos: getComputedStyle(hp).position } : null,
    cols: getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length, gap: parseFloat(getComputedStyle(grid).columnGap), align: getComputedStyle(grid).alignItems, leftAlign: getComputedStyle(left).alignSelf,
    rects: { root: r(root), grid: r(grid), left: r(left), head: r(head), extra: r(extra), card: r(card) },
    cardW: Math.round(r(card).w), cardRadius: getComputedStyle(card).borderRadius,
    h2fs: getComputedStyle(root.querySelector('h2')).fontSize, h2fw: getComputedStyle(root.querySelector('h2')).fontWeight, h2color: getComputedStyle(root.querySelector('h2')).color,
    submitH: Math.round(root.querySelector('.lf-submit').getBoundingClientRect().height), submitBg: getComputedStyle(root.querySelector('.lf-submit')).backgroundColor,
    inputH: Math.round(document.getElementById('lf-name').getBoundingClientRect().height), inputBorder: getComputedStyle(document.getElementById('lf-name')).borderTopColor,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, secOverflow: root.scrollWidth - root.clientWidth,
    scrolls: [head, extra, card, left].some(el => el.scrollWidth > el.clientWidth + 1),
  }
})
{
  const s = lfStruct, bad = []
  if (s.tag !== 'SECTION' || s.id !== 'form-lead' || s.tabindex !== '-1' || s.labelledby !== 'lead-title' || s.h2id !== 'lead-title') bad.push('section/label')
  if (s.prevId !== 'faq' || s.nextId !== null) bad.push(`neighbours ${s.prevId}/${s.nextId}`)
  if (s.prevBg !== 'rgb(255, 255, 255)' || s.bg !== 'rgb(248, 250, 252)') bad.push(`bands faq=${s.prevBg} lead=${s.bg}`)
  if (s.eyebrow !== 'Konsultasi') bad.push('eyebrow')
  if (s.h2 !== 'Siap menyiapkan undangan dan bukutamu digitalmu?' || s.acc !== 'digitalmu?' || s.accColor !== 'rgb(0, 94, 255)') bad.push(`h2 ${s.h2} / ${s.acc}`)
  if (s.lead !== 'Ceritakan rencana acaramu. Isi form ini, lalu admin kami akan menghubungi kamu lewat WhatsApp untuk membantu memilih tema dan paket yang sesuai kebutuhanmu.') bad.push('lead copy')
  if (JSON.stringify(s.points) !== JSON.stringify(LF_POINTS) || s.pointsRole !== 'list') bad.push(`points ${JSON.stringify(s.points)}`)
  if (s.stepsTitle !== 'Apa yang terjadi setelah kamu kirim?' || s.steps.join('|') !== LF_STEPS.join('|')) bad.push(`steps ${s.stepsTitle} / ${s.steps.join('|')}`)
  if (s.cardTitle !== 'Isi data singkat' || s.cardSub !== 'Semua kolom wajib diisi. Perkiraan waktu: ± 1 menit.') bad.push('card head')
  if (s.submit !== 'Kirim data' || s.submitType !== 'submit') bad.push(`submit ${s.submit}/${s.submitType}`)
  if (s.info !== 'Admin Diamengundang akan menghubungi kamu lewat WhatsApp di nomor yang kamu isi.') bad.push('info copy')
  if (!s.noValidate) bad.push('form missing novalidate')
  const wantFields = [['name', 'INPUT', 'text', 'name', 'Nama', 'name'], ['whatsapp', 'INPUT', 'tel', 'whatsapp', 'Nomor WhatsApp', 'tel'], ['eventDate', 'INPUT', 'date', 'eventDate', 'Tanggal acara', 'off'], ['city', 'INPUT', 'text', 'city', 'Kota asal', 'address-level2'], ['source', 'SELECT', null, 'source', 'Tahu Diamengundang dari mana?', 'off']]
  if (s.fields.length !== 5) bad.push(`fields ${s.fields.length}`)
  s.fields.forEach((f, i) => {
    const w = wantFields[i]
    if (!w || f.f !== w[0] || f.tag !== w[1] || (w[2] && f.type !== w[2]) || f.name !== w[3] || f.label !== w[4] || f.autocomplete !== w[5] || !f.required || f.ariaRequired !== 'true' || f.id !== `lf-${w[0]}`) bad.push(`field ${i} ${JSON.stringify(f)}`)
    if (f.h < 44) bad.push(`field ${f.f} height ${f.h}`)
  })
  if (s.min !== s.today) bad.push(`date min ${s.min} want ${s.today}`)
  if (!s.hp || s.hp.ariaHidden !== 'true' || s.hp.inputName !== 'website' || s.hp.tabIndex !== -1 || s.hp.w > 2 || s.hp.h > 2 || s.hp.pos !== 'absolute') bad.push(`honeypot ${JSON.stringify(s.hp)}`)
  if (s.cols !== 2 || Math.abs(s.gap - 64) > 1 || s.align !== 'start' || s.leftAlign !== 'start') bad.push(`grid cols=${s.cols} gap=${s.gap} align=${s.align}/${s.leftAlign}`)
  if (Math.abs(s.cardW - 560) > 1 || s.cardRadius !== '20px') bad.push(`card ${s.cardW}px r=${s.cardRadius}`)
  if (Math.abs(s.rects.head.t - s.rects.card.t) > 1 || s.rects.head.r > s.rects.card.l + 1) bad.push('left/card not top aligned')
  if (s.h2fs !== '48px' || s.h2fw !== '800' || s.h2color !== 'rgb(17, 19, 24)') bad.push(`h2 type ${s.h2fs}/${s.h2fw}/${s.h2color}`)
  if (s.submitH !== 52 || s.submitBg !== 'rgb(0, 94, 255)' || s.inputH !== 48 || s.inputBorder !== 'rgb(132, 146, 166)') bad.push(`controls submit=${s.submitH}/${s.submitBg} input=${s.inputH}/${s.inputBorder}`)
  if (s.overflow > 1 || s.secOverflow > 1 || s.scrolls) bad.push(`overflow doc=${s.overflow} sec=${s.secOverflow}`)
  if (bad.length) failures.push(`lead form structure: ${bad.join('; ')}`)
  leadForm.structure = s
}

// Hero and navbar CTAs land on #form-lead below the sticky navbar and focus the section.
for (const [label, name] of [['hero', 'Konsultasi Sekarang'], ['navbar', 'Order Sekarang']]) {
  await page.goto(URL)
  await page.waitForSelector('#form-lead form.lf-form')
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('link', { name, exact: true }).click()
  let ok = true
  try { await page.waitForFunction(() => location.hash === '#form-lead' && document.activeElement?.id === 'form-lead', null, { timeout: 5000 }) } catch { ok = false }
  // In-page anchors scroll smoothly (App.tsx RouteFocus): it must be mid-way soon after the click, then settle.
  // Re-aims while the freshly loaded page still changes height, so sample until it moved and then stood still 500ms.
  const trail = await page.evaluate(() => new Promise(done => {
    const start = scrollY, ys = [start]
    let still = 0
    const id = setInterval(() => {
      const y = scrollY
      still = y === ys[ys.length - 1] && y !== start ? still + 50 : 0
      ys.push(y)
      if (still >= 500 || ys.length > 120) { clearInterval(id); done(ys) }
    }, 50)
  }))
  const final = trail[trail.length - 1]
  const between = new Set(trail.filter(y => y > trail[0] + 50 && y < final - 50)).size
  if (between < 2) failures.push(`lead form CTA ${label}: not a smooth scroll (${between} intermediate positions, final ${Math.round(final)})`)
  const m = await page.evaluate(() => {
    const sec = document.querySelector('#form-lead').getBoundingClientRect(), nav = document.querySelector('.site-header').getBoundingClientRect(), title = document.querySelector('#lead-title').getBoundingClientRect()
    return { hash: location.hash, path: location.pathname, active: document.activeElement?.id, secTop: Math.round(sec.top), navBottom: Math.round(nav.bottom), titleTop: Math.round(title.top), titleInView: title.top >= nav.bottom - 1 && title.top < innerHeight }
  })
  leadForm.cta = leadForm.cta || {}
  leadForm.cta[label] = { ok, ...m }
  const bad = []
  if (!ok || m.hash !== '#form-lead' || m.path !== '/' || m.active !== 'form-lead') bad.push(`hash/focus ${JSON.stringify(m)}`)
  if (m.secTop < m.navBottom - 1) bad.push(`section under navbar (secTop ${m.secTop} < navBottom ${m.navBottom})`)
  if (!m.titleInView) bad.push(`heading not visible below navbar (${m.titleTop})`)
  if (bad.length) failures.push(`lead form CTA ${label}: ${bad.join('; ')}`)
}

// Empty submit: 5 field errors + summary links (messages only, no label), focus Nama, compact left column.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await page.evaluate(() => document.fonts.ready)
const lfPreSubmitEvents = await lfGtagEvents()
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForSelector('#lf-summary')
await page.waitForTimeout(140)
const lfEmpty = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), card = root.querySelector('.lf-card'), left = root.querySelector('.lf-left'), head = root.querySelector('.lf-head'), extra = root.querySelector('.lf-extra'), grid = root.querySelector('.lf-grid')
  const rr = el => { const b = el.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), h: Math.round(b.height) } }
  const summary = root.querySelector('#lf-summary'), links = [...summary.querySelectorAll('a')]
  const scb = summary.getBoundingClientRect(), ccb = card.getBoundingClientRect()
  return {
    summaryRole: summary.getAttribute('role'), summaryTitle: summary.querySelector('.lf-summary-title')?.textContent, linkTexts: links.map(a => a.textContent), linkHrefs: links.map(a => a.getAttribute('href')),
    errs: [...root.querySelectorAll('.lf-err')].map(e => e.textContent.trim()), errCount: root.querySelectorAll('.lf-err').length,
    invalid: ['name', 'whatsapp', 'eventDate', 'city', 'source'].map(f => document.getElementById(`lf-${f}`).getAttribute('aria-invalid')),
    described: ['name', 'whatsapp', 'eventDate', 'city', 'source'].map(f => document.getElementById(`lf-${f}`).getAttribute('aria-describedby')),
    errIds: [...root.querySelectorAll('.lf-err')].map(e => e.id),
    active: document.activeElement?.id,
    rects: { left: rr(left), head: rr(head), extra: rr(extra), card: rr(card), grid: rr(grid) },
    align: getComputedStyle(grid).alignItems, leftAlign: getComputedStyle(left).alignSelf,
    summaryInCard: scb.left >= ccb.left - 1 && scb.right <= ccb.right + 1 && scb.top >= ccb.top - 1,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, secOverflow: root.scrollWidth - root.clientWidth,
  }
})
const lfSummaryFocus = await (async () => {
  await page.locator('#lf-summary a').nth(1).click()
  await page.waitForTimeout(90)
  return page.evaluate(() => ({ active: document.activeElement?.id, links: [...document.querySelectorAll('#lf-summary a')].map(a => a.textContent) }))
})()
await page.locator('#lf-name').fill('R')
await page.waitForTimeout(70)
const lfLive = await page.evaluate(() => ({ nameErr: document.querySelector('[data-field="name"] .lf-err')?.textContent.trim() ?? '', summaryTexts: [...document.querySelectorAll('#lf-summary a')].map(a => a.textContent), summaryLinks: document.querySelectorAll('#lf-summary a').length }))
await page.locator('#lf-name').fill('Rani Wijaya')
await page.locator('#lf-whatsapp').fill('081234567890')
await page.locator('#lf-eventDate').fill(await lfToday())
await page.locator('#lf-city').fill('Bandung')
await page.locator('#lf-source').selectOption('instagram')
await page.waitForTimeout(90)
const lfAfterFill = await page.evaluate(() => ({ summary: !!document.querySelector('#lf-summary'), errs: document.querySelectorAll('#lf-err, .lf-err').length, invalid: document.querySelectorAll('#form-lead [aria-invalid="true"]').length }))
const lfEmptyEvents = await lfGtagEvents()
{
  const e = lfEmpty, bad = []
  if (e.summaryRole !== 'alert' || e.summaryTitle !== 'Periksa kembali data berikut:') bad.push(`summary ${e.summaryRole}/${e.summaryTitle}`)
  if (e.errCount !== 5 || JSON.stringify(e.errs) !== JSON.stringify(LF_ERRORS)) bad.push(`field errors ${JSON.stringify(e.errs)}`)
  if (JSON.stringify(e.linkTexts) !== JSON.stringify(LF_ERRORS)) bad.push(`summary link texts ${JSON.stringify(e.linkTexts)}`)
  if (e.linkTexts.some(t => /:/.test(t))) bad.push('summary repeats field label')
  if (JSON.stringify(e.linkHrefs) !== JSON.stringify(['#lf-name', '#lf-whatsapp', '#lf-eventDate', '#lf-city', '#lf-source'])) bad.push(`summary hrefs ${JSON.stringify(e.linkHrefs)}`)
  if (e.invalid.join(',') !== 'true,true,true,true,true') bad.push(`aria-invalid ${e.invalid.join(',')}`)
  if (e.errIds.join(',') !== 'lf-name-err,lf-whatsapp-err,lf-eventDate-err,lf-city-err,lf-source-err') bad.push(`error ids ${e.errIds.join(',')}`)
  e.described.forEach((d, i) => { if (!d || !d.split(' ').includes(e.errIds[i])) bad.push(`aria-describedby field ${i} = ${d}`) })
  if (e.active !== 'lf-name') bad.push(`focus after empty submit ${e.active}`)
  if (e.align !== 'start' || e.leftAlign !== 'start') bad.push(`align ${e.align}/${e.leftAlign}`)
  if (Math.abs(e.rects.left.t - e.rects.head.t) > 1 || Math.abs(e.rects.head.t - e.rects.card.t) > 1) bad.push(`left not top-aligned in error state ${JSON.stringify(e.rects)}`)
  if (Math.abs(e.rects.left.h - (e.rects.head.h + e.rects.extra.h)) > 90) bad.push(`left column stretched ${e.rects.left.h} vs content ${e.rects.head.h + e.rects.extra.h}`)
  if (!e.summaryInCard) bad.push('summary outside card')
  if (e.overflow > 1 || e.secOverflow > 1) bad.push(`overflow ${e.overflow}/${e.secOverflow}`)
  if (lfSummaryFocus.active !== 'lf-whatsapp' || JSON.stringify(lfSummaryFocus.links) !== JSON.stringify(LF_ERRORS)) bad.push(`summary link click ${JSON.stringify(lfSummaryFocus)}`)
  if (lfLive.nameErr !== 'Nama minimal 2 karakter.' || lfLive.summaryLinks !== 5 || lfLive.summaryTexts[0] !== 'Nama minimal 2 karakter.') bad.push(`live validation ${JSON.stringify(lfLive)}`)
  if (lfAfterFill.summary || lfAfterFill.errs !== 0 || lfAfterFill.invalid !== 0) bad.push(`errors not cleared after valid fill ${JSON.stringify(lfAfterFill)}`)
  if (lfPreSubmitEvents.length !== 0) bad.push(`analytics before interaction ${JSON.stringify(lfPreSubmitEvents)}`)
  const start = lfEmptyEvents.filter(x => x.name === 'lead_form_start'), submit = lfEmptyEvents.filter(x => x.name === 'lead_form_submit')
  if (start.length !== 1 || submit.length !== 0) bad.push(`events start=${start.length} submit=${submit.length}`)
  if (bad.length) failures.push(`lead form empty submit: ${bad.join('; ')}`)
  leadForm.empty = { ...e, summaryFocus: lfSummaryFocus, live: lfLive, afterFill: lfAfterFill, startEvents: start.length, submitEvents: submit.length, events: lfEmptyEvents }
}

// Phone cases: spaces stripped, +62/62 converted to 08 on blur with note, invalid prefix/length rejected.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
const lfPhone = []
for (const [raw, wantValue, wantErr, wantNote] of [
  ['0812 3456 7890', '081234567890', '', ''],
  ['+62 812-3456-7890', '081234567890', '', 'Disesuaikan otomatis ke format 08: 081234567890'],
  ['62 812 3456 7890', '081234567890', '', 'Disesuaikan otomatis ke format 08: 081234567890'],
  ['81234567890', '81234567890', 'Nomor WhatsApp harus diawali 08.', ''],
  ['0812', '0812', 'Nomor WhatsApp harus 10–14 digit.', ''],
]) {
  await page.locator('#lf-whatsapp').fill(raw)
  await page.locator('#lf-whatsapp').blur()
  await page.waitForTimeout(70)
  const got = await page.evaluate(() => ({ value: document.getElementById('lf-whatsapp').value, err: document.querySelector('[data-field="whatsapp"] .lf-err')?.textContent.trim() ?? '', note: document.getElementById('lf-whatsapp-note')?.textContent ?? '', invalid: document.getElementById('lf-whatsapp').getAttribute('aria-invalid'), described: document.getElementById('lf-whatsapp').getAttribute('aria-describedby') ?? '' }))
  lfPhone.push({ raw, ...got, wantValue, wantErr, wantNote })
}
{
  const bad = []
  for (const c of lfPhone) {
    if (c.value !== c.wantValue) bad.push(`${c.raw}: value ${c.value} want ${c.wantValue}`)
    if (c.err !== c.wantErr) bad.push(`${c.raw}: err ${JSON.stringify(c.err)} want ${JSON.stringify(c.wantErr)}`)
    if (c.note !== c.wantNote) bad.push(`${c.raw}: note ${JSON.stringify(c.note)} want ${JSON.stringify(c.wantNote)}`)
    if (c.wantErr && (c.invalid !== 'true' || !c.described.split(' ').includes('lf-whatsapp-err'))) bad.push(`${c.raw}: aria ${c.invalid}/${c.described}`)
    if (!c.wantErr && c.invalid === 'true') bad.push(`${c.raw}: still aria-invalid`)
  }
  if (bad.length) failures.push(`lead form phone: ${bad.join('; ')}`)
  leadForm.phone = lfPhone
}

// Date: past rejected, today accepted, min = today.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await page.locator('#lf-eventDate').fill(await lfDay(-1))
await page.locator('#lf-eventDate').blur()
await page.waitForTimeout(70)
const lfPast = await page.evaluate(() => ({ err: document.querySelector('[data-field="eventDate"] .lf-err')?.textContent.trim() ?? '', invalid: document.getElementById('lf-eventDate').getAttribute('aria-invalid'), min: document.getElementById('lf-eventDate').getAttribute('min') }))
await page.locator('#lf-eventDate').fill(await lfToday())
await page.locator('#lf-eventDate').blur()
await page.waitForTimeout(70)
const lfTodayState = await page.evaluate(() => ({ err: document.querySelector('[data-field="eventDate"] .lf-err')?.textContent.trim() ?? '', invalid: document.getElementById('lf-eventDate').getAttribute('aria-invalid'), value: document.getElementById('lf-eventDate').value }))
{
  const bad = []
  if (lfPast.err !== 'Tanggal acara tidak boleh sebelum hari ini.' || lfPast.invalid !== 'true') bad.push(`past date ${JSON.stringify(lfPast)}`)
  if (lfTodayState.err || lfTodayState.invalid === 'true') bad.push(`today rejected ${JSON.stringify(lfTodayState)}`)
  if (lfPast.min !== await lfToday()) bad.push(`min ${lfPast.min}`)
  if (bad.length) failures.push(`lead form date: ${bad.join('; ')}`)
  leadForm.date = { past: lfPast, today: lfTodayState }
}

// "Lainnya": reveals Sumber lainnya, required until filled, hidden again when switching away.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await lfFillValid('lainnya')
await page.waitForSelector('#lf-sourceOther')
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForSelector('#lf-summary')
await page.waitForTimeout(90)
const lfOtherReq = await page.evaluate(() => ({ field: document.querySelector('[data-field="sourceOther"] .lf-err')?.textContent.trim() ?? '', summary: [...document.querySelectorAll('#lf-summary a')].map(a => a.textContent), href: document.querySelectorAll('#lf-summary a')[0]?.getAttribute('href'), invalid: document.getElementById('lf-sourceOther')?.getAttribute('aria-invalid'), described: document.getElementById('lf-sourceOther')?.getAttribute('aria-describedby') ?? '' }))
await page.locator('#lf-summary a').nth(0).click()
await page.waitForTimeout(90)
const lfOtherFocus = await page.evaluate(() => document.activeElement?.id)
await page.locator('#lf-sourceOther').fill('Komunitas')
await page.waitForTimeout(90)
const lfOtherOk = await page.evaluate(() => ({ summary: !!document.querySelector('#lf-summary'), err: document.querySelector('[data-field="sourceOther"] .lf-err')?.textContent.trim() ?? '' }))
await page.locator('#lf-source').selectOption('instagram')
await page.waitForTimeout(90)
const lfOtherHidden = await page.evaluate(() => ({ present: !!document.getElementById('lf-sourceOther'), value: document.getElementById('lf-source').value }))
{
  const bad = []
  if (lfOtherReq.field !== 'Sumber lainnya wajib diisi.' || lfOtherReq.invalid !== 'true' || !lfOtherReq.described.split(' ').includes('lf-sourceOther-err')) bad.push(`required ${JSON.stringify(lfOtherReq)}`)
  if (lfOtherReq.summary.length !== 1 || lfOtherReq.summary[0] !== 'Sumber lainnya wajib diisi.' || lfOtherReq.href !== '#lf-sourceOther') bad.push(`summary ${JSON.stringify(lfOtherReq)}`)
  if (lfOtherFocus !== 'lf-sourceOther') bad.push(`summary link focus ${lfOtherFocus}`)
  if (lfOtherOk.summary || lfOtherOk.err) bad.push(`not cleared ${JSON.stringify(lfOtherOk)}`)
  if (lfOtherHidden.present) bad.push('Sumber lainnya still rendered after switching source')
  if (bad.length) failures.push(`lead form lainnya: ${bad.join('; ')}`)
  leadForm.other = { req: lfOtherReq, focus: lfOtherFocus, ok: lfOtherOk, hidden: lfOtherHidden }
}

// Honeypot: filled → fake success, no request/simulation, no analytics at all.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
const lfHpToday = await lfToday()
const lfInfoBeforeHp = lfInfos.length
await page.evaluate(today => {
  const setV = (el, v) => { const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true })) }
  setV(document.getElementById('lf-name'), 'Bot Spam')
  setV(document.getElementById('lf-whatsapp'), '081234567890')
  setV(document.getElementById('lf-eventDate'), today)
  setV(document.getElementById('lf-city'), 'Bandung')
  setV(document.getElementById('lf-source'), 'instagram')
  setV(document.getElementById('lf-website'), 'http://spam.example')
}, lfHpToday)
await page.waitForTimeout(100)
const lfHpValues = await page.evaluate(() => ({ name: document.getElementById('lf-name').value, hp: document.getElementById('lf-website').value }))
const lfHpT0 = Date.now()
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForSelector('#form-lead .lf-done', { timeout: 3000 })
const lfHpElapsed = Date.now() - lfHpT0
await page.waitForTimeout(120)
const lfHp = await page.evaluate(() => ({ done: !!document.querySelector('#form-lead .lf-done'), msg: document.querySelector('.lf-done-msg')?.textContent, active: document.activeElement?.id, events: (window.__events || []).filter(e => String(e.name).startsWith('lead_form')) }))
{
  const bad = []
  if (lfHpValues.name !== 'Bot Spam' || lfHpValues.hp !== 'http://spam.example') bad.push(`fixture not set ${JSON.stringify(lfHpValues)}`)
  if (!lfHp.done || lfHp.msg !== LF_SUCCESS) bad.push(`fake success missing ${JSON.stringify(lfHp)}`)
  if (lfHp.events.length !== 0) bad.push(`analytics fired on honeypot ${JSON.stringify(lfHp.events)}`)
  if (lfInfos.length !== lfInfoBeforeHp) bad.push('dev simulation ran for honeypot (submitLead called)')
  if (lfHpElapsed > 700) bad.push(`honeypot not immediate (${lfHpElapsed}ms; simulation is ~900ms)`)
  if (bad.length) failures.push(`lead form honeypot: ${bad.join('; ')}`)
  leadForm.honeypot = { ...lfHp, events: lfHp.events.length, elapsed: lfHpElapsed, simLogs: lfInfos.length - lfInfoBeforeHp }
}

// Dev simulation: loading state, exact PRD success text, recap, "Kirim data lain" reset, /tema link, analytics without PII.
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await page.evaluate(() => document.fonts.ready)
await lfFillValid('instagram')
const lfConverted = await page.evaluate(() => ({ value: document.getElementById('lf-whatsapp').value, note: document.getElementById('lf-whatsapp-note')?.textContent ?? '', err: document.querySelector('[data-field="whatsapp"] .lf-err')?.textContent.trim() ?? '' }))
await page.locator('#form-lead button[type="submit"]').click()
let lfLoading = null
try {
  await page.waitForFunction(() => document.querySelector('#form-lead button[type="submit"]')?.textContent.includes('Mengirim'), null, { timeout: 600 })
  lfLoading = await page.evaluate(() => {
    const btn = document.querySelector('#form-lead button[type="submit"]'), sp = document.querySelector('#form-lead .lf-spinner')
    return { text: btn?.textContent.trim(), disabled: btn?.disabled, busy: btn?.getAttribute('aria-busy'), formBusy: document.querySelector('#form-lead form')?.getAttribute('aria-busy'), spinner: sp ? getComputedStyle(sp).display : 'none' }
  })
} catch { lfLoading = null }
await page.waitForSelector('#form-lead .lf-done', { timeout: 5000 })
await page.waitForTimeout(120)
const lfSuccess = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), done = root.querySelector('.lf-done'), link = done.querySelector('.lf-theme-link'), btn = done.querySelector('.lf-btn-ghost')
  return {
    msg: done.querySelector('.lf-done-msg')?.textContent, role: done.getAttribute('role'), tabindex: done.getAttribute('tabindex'), active: document.activeElement?.id,
    recap: [...done.querySelectorAll('.lf-recap > div')].map(d => [d.querySelector('dt')?.textContent, d.querySelector('dd')?.textContent]),
    again: btn?.textContent, againTag: btn?.tagName, linkText: link?.textContent, linkHref: link?.getAttribute('href'), linkTag: link?.tagName,
    formGone: !root.querySelector('form'), events: (window.__events || []).filter(e => String(e.name).startsWith('lead_form')), allEventsJson: JSON.stringify(window.__events || []),
  }
})
await page.locator('#form-lead .lf-btn-ghost').click()
await page.waitForSelector('#form-lead form.lf-form')
await page.waitForTimeout(120)
const lfReset = await page.evaluate(() => ({ active: document.activeElement?.id, name: document.getElementById('lf-name').value, wa: document.getElementById('lf-whatsapp').value, date: document.getElementById('lf-eventDate').value, city: document.getElementById('lf-city').value, source: document.getElementById('lf-source').value, summary: !!document.querySelector('#lf-summary'), errs: document.querySelectorAll('#lf-err, .lf-err').length }))
await lfFillValid('instagram')
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForSelector('#form-lead .lf-done', { timeout: 5000 })
await page.locator('#form-lead .lf-theme-link').click()
let lfTemaOk = true
try { await page.waitForFunction(() => location.pathname === '/tema' && !!document.querySelector('.tema-intro') && !document.querySelector('#form-lead'), null, { timeout: 5000 }) } catch { lfTemaOk = false }
const lfTema = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, intro: !!document.querySelector('.tema-intro'), heading: document.querySelector('h1')?.textContent ?? '' }))
{
  const bad = []
  if (lfConverted.value !== '081234567890' || lfConverted.note !== 'Disesuaikan otomatis ke format 08: 081234567890' || lfConverted.err) bad.push(`converted note ${JSON.stringify(lfConverted)}`)
  if (!lfLoading || lfLoading.text !== 'Mengirim…' || !lfLoading.disabled || lfLoading.busy !== 'true' || lfLoading.formBusy !== 'true' || lfLoading.spinner === 'none') bad.push(`loading state ${JSON.stringify(lfLoading)}`)
  if (lfSuccess.msg !== LF_SUCCESS) bad.push(`success text ${JSON.stringify(lfSuccess.msg)}`)
  if (lfSuccess.role !== 'status' || lfSuccess.tabindex !== '-1' || lfSuccess.active !== 'lf-done') bad.push(`success focus/role ${lfSuccess.role}/${lfSuccess.active}`)
  const recap = Object.fromEntries(lfSuccess.recap)
  if (recap.Nama !== 'Rani Wijaya' || recap['Nomor WhatsApp'] !== '081234567890' || recap['Kota asal'] !== 'Bandung' || recap['Tahu dari'] !== 'Instagram' || !recap['Tanggal acara']) bad.push(`recap ${JSON.stringify(recap)}`)
  if (lfSuccess.again !== 'Kirim data lain' || lfSuccess.againTag !== 'BUTTON' || lfSuccess.linkText !== 'Sambil menunggu, lihat koleksi tema →' || lfSuccess.linkHref !== '/tema' || lfSuccess.linkTag !== 'A') bad.push(`success actions ${JSON.stringify({ again: lfSuccess.again, link: lfSuccess.linkText, href: lfSuccess.linkHref })}`)
  if (!lfSuccess.formGone) bad.push('form still rendered on success')
  const start = lfSuccess.events.filter(x => x.via === 'gtag' && x.name === 'lead_form_start'), submit = lfSuccess.events.filter(x => x.via === 'gtag' && x.name === 'lead_form_submit')
  if (start.length !== 1 || submit.length !== 1) bad.push(`analytics gtag start=${start.length} submit=${submit.length}`)
  if (lfSuccess.events.filter(x => x.via === 'fbq' && x.name === 'lead_form_start').length !== 1 || lfSuccess.events.filter(x => x.via === 'fbq' && x.name === 'lead_form_submit').length !== 1) bad.push('fbq events missing/duplicated')
  if (submit[0] && JSON.stringify(Object.keys(submit[0].params).sort()) !== '["source"]' || submit[0]?.params?.source !== 'instagram') bad.push(`submit params ${JSON.stringify(submit[0]?.params)}`)
  if (start[0] && JSON.stringify(start[0].params) !== '{"form_variant":"a"}') bad.push(`start params ${JSON.stringify(start[0]?.params)}`)
  if (/Rani|0812|Bandung|81234567890/.test(lfSuccess.allEventsJson)) bad.push(`PII in analytics payloads ${lfSuccess.allEventsJson}`)
  if (lfInfos.length < 1 || !lfInfos.every(t => /simulasi sukses/.test(t))) bad.push(`dev simulation log ${JSON.stringify(lfInfos)}`)
  if (lfReset.active !== 'lf-name' || lfReset.name || lfReset.wa || lfReset.date || lfReset.city || lfReset.source || lfReset.summary || lfReset.errs) bad.push(`reset ${JSON.stringify(lfReset)}`)
  if (!lfTemaOk || lfTema.path !== '/tema' || !lfTema.intro || lfTema.heading !== 'Undangan Digital') bad.push(`/tema link ${JSON.stringify(lfTema)}`)
  if (bad.length) failures.push(`lead form success: ${bad.join('; ')}`)
  leadForm.success = { loading: lfLoading, msg: lfSuccess.msg, recap: lfSuccess.recap, again: lfSuccess.again, link: lfSuccess.linkText, linkHref: lfSuccess.linkHref, events: lfSuccess.events.length, pii: /Rani|0812|Bandung|81234567890/.test(lfSuccess.allEventsJson), reset: lfReset, tema: lfTema }
}

// Failure path (dev hook /?leadFail=1): error banner, data kept, no submit analytics, retry re-attempts.
await page.goto(`${URL}/?leadFail=1`)
await page.waitForSelector('#form-lead form.lf-form')
await page.evaluate(() => document.fonts.ready)
await lfFillValid('instagram')
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForSelector('#lf-banner', { timeout: 5000 })
await page.waitForTimeout(120)
const lfFail = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), b = root.querySelector('#lf-banner'), btn = b.querySelector('.lf-btn-ghost')
  return {
    role: b.getAttribute('role'), tabindex: b.getAttribute('tabindex'), msg: b.querySelector('.lf-banner-msg')?.textContent, sub: b.querySelector('.lf-banner-sub')?.textContent, retry: btn?.textContent, active: document.activeElement?.id,
    values: { name: document.getElementById('lf-name')?.value, wa: document.getElementById('lf-whatsapp')?.value, date: document.getElementById('lf-eventDate')?.value, city: document.getElementById('lf-city')?.value, source: document.getElementById('lf-source')?.value },
    events: (window.__events || []).filter(e => e.via === 'gtag' && String(e.name).startsWith('lead_form')),
  }
})
await page.locator('#lf-banner .lf-btn-ghost').click()
await page.waitForTimeout(120)
const lfRetrying = await page.evaluate(() => ({ banner: !!document.querySelector('#lf-banner'), text: document.querySelector('#form-lead button[type="submit"]')?.textContent.trim(), disabled: document.querySelector('#form-lead button[type="submit"]')?.disabled }))
await page.waitForSelector('#lf-banner', { timeout: 5000 })
await page.waitForTimeout(120)
const lfFailAgain = await page.evaluate(() => ({ active: document.activeElement?.id, values: { name: document.getElementById('lf-name')?.value, wa: document.getElementById('lf-whatsapp')?.value, date: document.getElementById('lf-eventDate')?.value, city: document.getElementById('lf-city')?.value, source: document.getElementById('lf-source')?.value }, events: (window.__events || []).filter(e => e.via === 'gtag' && String(e.name).startsWith('lead_form')) }))
{
  const bad = []
  if (lfFail.role !== 'alert' || lfFail.msg !== 'Data belum terkirim. Coba lagi sebentar lagi.' || lfFail.sub !== 'Isianmu masih tersimpan di form ini.' || lfFail.retry !== 'Coba lagi') bad.push(`banner ${JSON.stringify(lfFail)}`)
  if (lfFail.active !== 'lf-banner') bad.push(`focus on error ${lfFail.active}`)
  if (lfFail.values.name !== 'Rani Wijaya' || lfFail.values.wa !== '081234567890' || lfFail.values.city !== 'Bandung' || lfFail.values.source !== 'instagram' || !lfFail.values.date) bad.push(`values lost ${JSON.stringify(lfFail.values)}`)
  if (lfFail.events.filter(e => e.name === 'lead_form_submit').length !== 0 || lfFail.events.filter(e => e.name === 'lead_form_start').length !== 1) bad.push(`events ${JSON.stringify(lfFail.events)}`)
  if (lfRetrying.banner || lfRetrying.text !== 'Mengirim…' || !lfRetrying.disabled) bad.push(`retry did not re-attempt ${JSON.stringify(lfRetrying)}`)
  if (lfFailAgain.active !== 'lf-banner' || lfFailAgain.values.name !== 'Rani Wijaya' || lfFailAgain.events.filter(e => e.name === 'lead_form_submit').length !== 0) bad.push(`retry end ${JSON.stringify(lfFailAgain)}`)
  if (bad.length) failures.push(`lead form failure: ${bad.join('; ')}`)
  leadForm.failure = { banner: lfFail.msg, active: lfFail.active, values: lfFail.values, retrying: lfRetrying, again: lfFailAgain.active, startEvents: lfFail.events.filter(e => e.name === 'lead_form_start').length, submitEvents: lfFail.events.filter(e => e.name === 'lead_form_submit').length }
}

// 9 widths: bands/order, columns, card width, field pairs, steps, no overflow/clipping, error state keeps left column compact.
for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width, height })
  await page.goto(URL)
  await page.waitForSelector('#form-lead form.lf-form')
  await page.evaluate(() => document.fonts.ready)
  const r = await page.evaluate(() => {
    const root = document.querySelector('#form-lead'), grid = root.querySelector('.lf-grid'), head = root.querySelector('.lf-head'), extra = root.querySelector('.lf-extra'), card = root.querySelector('.lf-card'), form = root.querySelector('form'), left = root.querySelector('.lf-left')
    const issues = []
    const rect = el => el.getBoundingClientRect()
    const prev = root.previousElementSibling, next = root.nextElementSibling
    if (prev?.id !== 'faq' || next) issues.push(`neighbours ${prev?.id}/${next?.id ?? 'none'}`)
    if (getComputedStyle(root).backgroundColor !== 'rgb(248, 250, 252)') issues.push(`band bg ${getComputedStyle(root).backgroundColor}`)
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (docOverflow > 1) issues.push(`doc overflow ${docOverflow}px`)
    if (root.scrollWidth - root.clientWidth > 1) issues.push(`section overflow ${root.scrollWidth - root.clientWidth}px`)
    const gcs = getComputedStyle(grid), gtc = gcs.gridTemplateColumns.split(' ').filter(Boolean)
    const desktop = innerWidth >= 900
    const cols = gcs.display === 'grid' ? gtc.length : 0
    if (desktop && (gcs.display !== 'grid' || cols !== 2)) issues.push(`desktop grid display=${gcs.display} cols=${cols} (${gcs.gridTemplateColumns})`)
    if (!desktop && gcs.display !== 'flex') issues.push(`mobile layout display=${gcs.display} want flex`)
    const hb = rect(head), xb = rect(extra), cb = rect(card), fb = rect(form), gb = rect(grid), rb = rect(root), lb = rect(left)
    if (desktop) {
      if (Math.abs(hb.top - cb.top) > 1) issues.push(`head/card top ${Math.round(hb.top)}/${Math.round(cb.top)}`)
      if (Math.abs(lb.top - hb.top) > 1) issues.push('left not top aligned')
      if (gcs.alignItems !== 'start' || getComputedStyle(left).alignSelf !== 'start') issues.push(`align ${gcs.alignItems}/${getComputedStyle(left).alignSelf}`)
      if (xb.top < hb.bottom) issues.push('extra overlaps head')
      if (hb.right > cb.left + 1) issues.push('left overlaps card')
      if (innerWidth >= 1280 && Math.abs(cb.width - 560) > 1) issues.push(`card width ${cb.width} want 560`)
      if (innerWidth < 1280) {
        // 46% track resolves against the grid's content box (container padding excluded).
        const contentW = gb.width - parseFloat(gcs.paddingLeft) - parseFloat(gcs.paddingRight)
        const ratio = parseFloat(gtc[1]) / contentW
        if (Math.abs(ratio - 0.46) > 0.01) issues.push(`card ratio ${ratio.toFixed(3)}`)
      }
    } else {
      if (!(hb.top < cb.top && cb.top < xb.top)) issues.push(`mobile order head ${Math.round(hb.top)} card ${Math.round(cb.top)} extra ${Math.round(xb.top)}`)
      if (cb.top < hb.bottom) issues.push('card overlaps head')
      if (xb.top < cb.bottom) issues.push('extra overlaps card')
    }
    const stepCols = getComputedStyle(root.querySelector('.lf-steps ol')).gridTemplateColumns.split(' ').filter(Boolean).length
    if (innerWidth >= 1280 && stepCols !== 3) issues.push(`steps cols ${stepCols}`)
    if (innerWidth < 1280 && stepCols !== 1) issues.push(`steps cols ${stepCols} want 1`)
    for (const el of root.querySelectorAll('h2, .lf-lead, .lf-points b, .lf-points li div span, .lf-steps-title, .lf-steps li b, .lf-steps li div span, .lf-card-title, .lf-card-sub, .lf-label, .lf-hint, .lf-info span, .lf-submit, .lf-eyebrow, .lf-points li, .lf-steps li')) {
      // h2 glyphs overhang the 1.12 line box by ~3px on every section heading (overflow visible), so only check width there.
      const clippedV = el.tagName !== 'H2' && el.scrollHeight > el.clientHeight + 1
      if (el.scrollWidth > el.clientWidth + 1 || clippedV) issues.push(`clipped ${el.className || el.tagName} "${el.textContent.trim().slice(0, 26)}"`)
      const b = el.getBoundingClientRect()
      if (b.left < rb.left - 1 || b.right > rb.right + 1) issues.push(`outside section ${el.className || el.tagName}`)
    }
    for (const el of form.querySelectorAll('input:not(#lf-website), select, button[type="submit"]')) {
      const b = rect(el)
      if (b.left < cb.left - 1 || b.right > cb.right + 1 || b.top < cb.top - 1 || b.bottom > cb.bottom + 1) issues.push(`control outside card ${el.id || el.className}`)
      if (b.height < 44) issues.push(`control short ${el.id || el.className} ${Math.round(b.height)}px`)
      if (el.scrollWidth > el.clientWidth + 1) issues.push(`control clipped ${el.id || el.className}`)
    }
    if (form.scrollWidth > form.clientWidth + 1) issues.push('form overflow')
    if (fb.left < cb.left - 1 || fb.right > cb.right + 1) issues.push('form outside card')
    const rowCols = getComputedStyle(root.querySelector('.lf-row')).gridTemplateColumns.split(' ').filter(Boolean).length
    const inner = cb.width - parseFloat(getComputedStyle(card).paddingLeft) * 2
    const wantRow = inner >= 480 ? 2 : 1
    if (rowCols !== wantRow) issues.push(`field pair cols ${rowCols} want ${wantRow} (inner ${Math.round(inner)})`)
    const sb = rect(root.querySelector('.lf-submit'))
    if (Math.abs(sb.height - 52) > 1) issues.push(`submit height ${sb.height}`)
    return { width: innerWidth, cols, stepCols, rowCols, cardW: Math.round(cb.width), h: Math.round(rb.height), docOverflow, issues }
  })
  if (r.issues.length) failures.push(`lead form @${width}: ${r.issues.join('; ')}`)
  await page.locator('#form-lead button[type="submit"]').click()
  await page.waitForSelector('#lf-summary')
  await page.waitForTimeout(130)
  const re = await page.evaluate(() => {
    const root = document.querySelector('#form-lead'), card = root.querySelector('.lf-card'), head = root.querySelector('.lf-head'), extra = root.querySelector('.lf-extra'), left = root.querySelector('.lf-left'), grid = root.querySelector('.lf-grid')
    const issues = []
    const rect = el => el.getBoundingClientRect()
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (docOverflow > 1) issues.push(`doc overflow ${docOverflow}px`)
    if (root.scrollWidth - root.clientWidth > 1) issues.push(`section overflow ${root.scrollWidth - root.clientWidth}px`)
    const cb = rect(card), hb = rect(head), xb = rect(extra), lb = rect(left)
    const desktop = innerWidth >= 900
    if (desktop) {
      if (Math.abs(lb.top - hb.top) > 1 || Math.abs(hb.top - cb.top) > 1) issues.push(`left not top aligned: left ${Math.round(lb.top)} head ${Math.round(hb.top)} card ${Math.round(cb.top)}`)
      if (Math.abs(lb.height - (hb.height + xb.height)) > 90) issues.push(`left column stretched (left ${Math.round(lb.height)} vs content ${Math.round(hb.height + xb.height)})`)
      if (getComputedStyle(left).alignSelf !== 'start' || getComputedStyle(grid).alignItems !== 'start') issues.push('align not start')
      if (xb.top < hb.bottom) issues.push('extra moved over head')
    } else if (!(hb.top < cb.top && cb.top < xb.top)) issues.push('mobile order broken in error state')
    if (root.querySelectorAll('.lf-err').length !== 5) issues.push(`field errors ${root.querySelectorAll('.lf-err').length}`)
    if (root.querySelectorAll('#lf-summary a').length !== 5) issues.push('summary links != 5')
    const summary = root.querySelector('#lf-summary'), scb = rect(summary)
    if (scb.left < cb.left - 1 || scb.right > cb.right + 1) issues.push('summary outside card')
    for (const el of root.querySelectorAll('.lf-err, .lf-summary a, .lf-summary-title')) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) issues.push(`clipped error "${el.textContent.trim().slice(0, 28)}"`)
    }
    for (const el of root.querySelectorAll('input:not(#lf-website), select, button[type="submit"]')) {
      const b = rect(el)
      if (b.left < cb.left - 1 || b.right > cb.right + 1) issues.push(`control outside card in error state ${el.id || el.className}`)
    }
    if (card.scrollWidth > card.clientWidth + 1) issues.push('card overflow in error state')
    if (document.activeElement?.id !== 'lf-name') issues.push(`focus after empty submit ${document.activeElement?.id}`)
    return { issues, cardH: Math.round(cb.height), leftH: Math.round(lb.height), contentH: Math.round(hb.height + xb.height) }
  })
  if (re.issues.length) failures.push(`lead form error state @${width}: ${re.issues.join('; ')}`)
  leadForm.widths.push({ ...r, error: re })
}

// Reduced motion: no transitions/animations, spinner static while loading, success icon static.
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(URL)
await page.waitForSelector('#form-lead form.lf-form')
await lfFillValid('instagram')
await page.locator('#form-lead button[type="submit"]').click()
await page.waitForFunction(() => document.querySelector('#form-lead button[type="submit"]')?.textContent.includes('Mengirim'), null, { timeout: 600 })
const lfRmLoading = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), sp = root.querySelector('.lf-spinner')
  const durs = [...root.querySelectorAll('*')].map(el => getComputedStyle(el).transitionDuration).filter(v => v.split(',').some(s => parseFloat(s) > 0))
  return { spinnerAnim: sp ? getComputedStyle(sp).animationName : 'missing', anims: root.getAnimations({ subtree: true }).length, durs: durs.length }
})
await page.waitForSelector('#form-lead .lf-done', { timeout: 5000 })
await page.waitForTimeout(120)
const lfRmDone = await page.evaluate(() => {
  const root = document.querySelector('#form-lead'), ico = root.querySelector('.lf-done-ico')
  return { icoAnim: ico ? getComputedStyle(ico).animationName : 'missing', anims: root.getAnimations({ subtree: true }).length, msg: root.querySelector('.lf-done-msg')?.textContent }
})
{
  const bad = []
  if (lfRmLoading.spinnerAnim !== 'none' || lfRmLoading.anims !== 0 || lfRmLoading.durs !== 0) bad.push(`loading rm ${JSON.stringify(lfRmLoading)}`)
  if (lfRmDone.icoAnim !== 'none' || lfRmDone.anims !== 0 || lfRmDone.msg !== LF_SUCCESS) bad.push(`done rm ${JSON.stringify(lfRmDone)}`)
  if (bad.length) failures.push(`lead form reduced motion: ${bad.join('; ')}`)
  leadForm.rm = { loading: lfRmLoading, done: lfRmDone }
}
await page.emulateMedia({ reducedMotion: 'no-preference' })

// Footer (rendered once in the app shell after <main>, on every route) + static legal pages.
const footer = { routes: {}, links: null, anchors: [], widths: [], legal: {}, focus: null }
{
  const expectGroups = {
    Produk: { 'Undangan Digital': '/tema', 'Bukutamu Digital': '/bukutamu' },
    Jelajahi: { Testimoni: '/#testimoni', Katalog: '/#katalog', FAQ: '/#faq', Konsultasi: '/#form-lead' },
    Legal: { 'Kebijakan Privasi': '/privacy-policy', 'Syarat & Ketentuan': '/terms-and-conditions' },
  }
  const routeChecks = [
    ['/', 1440, 900], ['/tema', 1440, 900], ['/bukutamu', 1440, 900],
    ['/privacy-policy', 1440, 900], ['/terms-and-conditions', 1440, 900], ['/halaman-tidak-ditemukan-uji', 1440, 900],
  ]
  const footers = []
  for (const [path, width, height] of routeChecks) {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height })
    await page.goto(`${URL}${path}`)
    await page.waitForSelector('.site-footer')
    const info = await page.evaluate(() => {
      const main = document.querySelector('main'), f = document.querySelector('.site-footer')
      return { count: document.querySelectorAll('footer').length, fcount: document.querySelectorAll('.site-footer').length, afterMain: main?.nextElementSibling === f, last: f.parentElement?.lastElementChild === f }
    })
    footers.push({ path, ...info })
    const bad = []
    if (info.fcount !== 1 || info.count !== 1) bad.push(`footer count ${info.count}/${info.fcount}`)
    if (!info.afterMain) bad.push('footer not immediately after <main>')
    if (!info.last) bad.push('footer not last element')
    footer.routes[path] = { ...info, issues: bad }
    if (bad.length) failures.push(`footer on ${path}: ${bad.join('; ')}`)
  }

  // Full link/contact/social/copyright/styling audit on the landing page.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${URL}/`)
  await page.waitForSelector('#form-lead')
  await page.waitForSelector('.site-footer')
  await page.evaluate(() => document.fonts.ready)
  const year = new Date().getFullYear()
  const fl = await page.evaluate(expect => {
    const f = document.querySelector('.site-footer'), issues = []
    const labelledby = f.getAttribute('aria-labelledby'), labelEl = labelledby ? document.getElementById(labelledby) : null
    if (!labelEl) issues.push('footer aria-labelledby target missing')
    const cs = getComputedStyle(f)
    if (cs.backgroundColor !== 'rgb(255, 255, 255)') issues.push(`footer bg ${cs.backgroundColor}`)
    if (cs.borderTopWidth !== '1px' || cs.borderTopColor !== 'rgb(229, 231, 235)') issues.push(`footer border-top ${cs.borderTopWidth} ${cs.borderTopColor}`)
    const groups = {}
    const navs = [...f.querySelectorAll('nav')]
    for (const nav of navs) {
      for (const col of nav.querySelectorAll('.ft-col')) {
        const title = col.querySelector('h3')?.textContent?.trim()
        if (!title) { issues.push('column without h3'); continue }
        if (col.querySelector('ul')?.getAttribute('aria-labelledby') !== col.querySelector('h3')?.id) issues.push(`${title}: ul not labelled by h3`)
        groups[title] = Object.fromEntries([...col.querySelectorAll('a')].map(a => [a.textContent.trim(), a.getAttribute('href')]))
      }
    }
    for (const [title, links] of Object.entries(expect.groups)) {
      if (!groups[title]) { issues.push(`group missing: ${title}`); continue }
      for (const [label, href] of Object.entries(links)) if (groups[title][label] !== href) issues.push(`${title}/${label}: href ${groups[title][label]} (want ${href})`)
      const extra = Object.keys(groups[title]).filter(k => !(k in links))
      if (extra.length) issues.push(`${title}: unexpected links ${extra.join(', ')}`)
    }
    // Brand, tagline and back-home wordmark.
    const wordmark = f.querySelector('.ft-wordmark')
    if (!wordmark || wordmark.getAttribute('href') !== '/' || !wordmark.textContent.startsWith('diamengundang')) issues.push(`wordmark ${wordmark?.getAttribute('href')} "${wordmark?.textContent}"`)
    if (!f.querySelector('.ft-tagline')?.textContent?.trim()) issues.push('tagline missing')
    // Contacts inside <address>.
    const addr = f.querySelector('address')
    const contactLinks = addr ? [...addr.querySelectorAll('a')] : []
    const contactHrefs = contactLinks.map(a => a.getAttribute('href'))
    const contactTexts = contactLinks.map(a => a.querySelector('.ft-contact-text')?.textContent?.trim())
    const wantContacts = [
      ['https://wa.me/6285924540663', '0859-2454-0663'],
      ['mailto:diamengundang@gmail.com', 'diamengundang@gmail.com'],
      ['https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8', 'Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia'],
    ]
    wantContacts.forEach(([href, text], i) => {
      if (contactHrefs[i] !== href) issues.push(`contact ${i} href ${contactHrefs[i]} (want ${href})`)
      if (contactTexts[i] !== text) issues.push(`contact ${i} text "${contactTexts[i]}" (want "${text}")`)
    })
    if (!addr) issues.push('<address> missing')
    if (contactLinks.length !== 3) issues.push(`contact links ${contactLinks.length}`)
    // Socials.
    const socials = [...f.querySelectorAll('.ft-social-link')].map(a => ({ href: a.getAttribute('href'), label: a.getAttribute('aria-label'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), svgs: a.querySelectorAll('svg').length }))
    const wantSocial = ['https://www.instagram.com/diamengundang/', 'https://www.tiktok.com/@diamengundang']
    wantSocial.forEach((href, i) => {
      const s = socials[i]
      if (!s) { issues.push(`social ${i} missing`); return }
      if (s.href !== href) issues.push(`social ${i} href ${s.href} (want ${href})`)
      if (!s.label) issues.push(`social ${i} aria-label missing`)
      if (s.target !== '_blank') issues.push(`social ${i} target ${s.target}`)
      if (!/\bnoopener\b/.test(s.rel || '') || !/\bnoreferrer\b/.test(s.rel || '')) issues.push(`social ${i} rel ${s.rel}`)
      if (s.svgs < 1) issues.push(`social ${i} glyph missing`)
    })
    if (socials.length !== 2) issues.push(`social links ${socials.length}`)
    // Every http(s) link opens a new tab safely; mailto stays in place.
    const external = [...f.querySelectorAll('a[href]')].filter(a => /^https?:\/\//.test(a.getAttribute('href')))
    for (const a of external) {
      if (a.getAttribute('target') !== '_blank') issues.push(`external link without target=_blank: ${a.getAttribute('href')}`)
      const rel = a.getAttribute('rel') || ''
      if (!/\bnoopener\b/.test(rel) || !/\bnoreferrer\b/.test(rel)) issues.push(`external link rel "${rel}": ${a.getAttribute('href')}`)
    }
    if (external.length !== 4) issues.push(`external links ${external.length} (want 4: WA, Maps, IG, TikTok)`)
    const mail = f.querySelector('a[href^="mailto:"]')
    if (mail && mail.hasAttribute('target')) issues.push('mailto link should not open a new tab')
    // Copyright line with the current year.
    const copy = f.querySelector('.ft-copy')?.textContent?.trim()
    if (copy !== expect.copy) issues.push(`copyright "${copy}" (want "${expect.copy}")`)
    const top = f.querySelector('.ft-top')
    if (!top || top.textContent.trim() !== 'Ke atas') issues.push(`back-to-top "${top?.textContent}"`)
    return { issues, groups, contactHrefs, contactTexts, socials, copy, external: external.length }
  }, { groups: expectGroups, copy: `Copyright ©${year} All rights reserved | Diamengundang` })
  footer.links = fl
  for (const issue of fl.issues) failures.push(`footer links: ${issue}`)

  // Anchor links in the footer, clicked from another route, land on the right landing section.
  for (const [label, hash] of [['Testimoni', '#testimoni'], ['Katalog', '#katalog'], ['FAQ', '#faq'], ['Konsultasi', '#form-lead']]) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${URL}/tema`)
    await page.waitForSelector('.site-footer a.ft-link')
    await page.locator('.site-footer a.ft-link', { hasText: label }).click()
    await page.waitForFunction(h => location.pathname === '/' && location.hash === h, hash, { timeout: 5000 })
    await page.waitForSelector(`#${hash.slice(1)}`)
    await page.waitForTimeout(1800)
    const land = await page.evaluate(h => {
      const t = document.getElementById(h.slice(1)), nav = document.querySelector('.site-header')?.getBoundingClientRect()
      const r = t?.getBoundingClientRect()
      return { path: location.pathname, hash: location.hash, title: document.title, top: r ? Math.round(r.top) : null, bottom: r ? Math.round(r.bottom) : null, navH: nav ? Math.round(nav.height) : 0, active: document.activeElement?.id || '', focusable: t?.hasAttribute('tabindex') ?? false, y: Math.round(scrollY) }
    }, hash)
    const bad = []
    if (land.path !== '/' || land.hash !== hash) bad.push(`route ${land.path}${land.hash}`)
    if (land.top === null) bad.push('target missing')
    else {
      if (land.top < land.navH - 1) bad.push(`target hidden under navbar (top ${land.top}, nav ${land.navH})`)
      if (land.top > 280) bad.push(`target too low (top ${land.top})`)
      if (land.bottom <= land.navH + 60) bad.push(`target off-screen (bottom ${land.bottom})`)
    }
    // Sections with tabIndex={-1} receive focus; #katalog has none, so it is only scrolled to.
    if (land.focusable && land.active !== hash.slice(1)) bad.push(`focus on "${land.active}" (want ${hash.slice(1)})`)
    footer.anchors.push({ label, ...land, issues: bad })
    for (const issue of bad) failures.push(`footer anchor ${label} from /tema: ${issue}`)
  }

  // Legal pages: one h1, draft notice, placeholders, title, back link; footer still present.
  for (const [path, title] of [['/privacy-policy', 'Kebijakan Privasi'], ['/terms-and-conditions', 'Syarat & Ketentuan']]) {
    for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) {
      await page.setViewportSize({ width, height })
      await page.goto(`${URL}${path}`)
      await page.waitForSelector('.legal-page')
      await page.evaluate(() => document.fonts.ready)
      const lg = await page.evaluate(() => {
        const art = document.querySelector('.legal-page'), h1s = [...document.querySelectorAll('h1')]
        const tbds = [...document.querySelectorAll('.legal-tbd')].map(m => m.textContent)
        const wrap = art.querySelector('.legal-wrap')
        return {
          h1: h1s.length, h1Text: h1s[0]?.textContent?.trim(), title: document.title,
          draft: art.querySelector('.legal-draft')?.textContent?.trim(),
          tbds: tbds.length, badTbd: tbds.filter(t => !t.startsWith('[Perlu diisi:') || t.length < 16),
          h2s: art.querySelectorAll('.legal-sec h2').length,
          back: art.querySelector('a.tema-back')?.getAttribute('href'),
          updated: art.querySelector('.legal-updated time')?.getAttribute('datetime'),
          wrapW: Math.round(wrap.getBoundingClientRect().width),
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          footerAfter: document.querySelector('main')?.nextElementSibling === document.querySelector('.site-footer'),
        }
      })
      const bad = []
      if (lg.h1 !== 1 || lg.h1Text !== title) bad.push(`h1 ${lg.h1} "${lg.h1Text}" (want "${title}")`)
      if (lg.title !== `${title} | Diamengundang`) bad.push(`document.title "${lg.title}"`)
      if (lg.draft !== 'Draf — teks ini perlu ditinjau dan disetujui Diamengundang sebelum situs dirilis.') bad.push(`draft notice "${lg.draft}"`)
      if (lg.tbds < 1 || lg.badTbd.length) bad.push(`placeholders ${lg.tbds}, malformed ${lg.badTbd.length}`)
      if (lg.h2s < 3) bad.push(`sections ${lg.h2s}`)
      if (lg.back !== '/') bad.push(`back link "${lg.back}"`)
      if (!lg.updated) bad.push('updated time missing')
      // max-width: 70ch measures ~820px with Plus Jakarta Sans at 16px; at 1440 the container is 1215px wide.
      if (width >= 1024 && lg.wrapW > 860) bad.push(`column too wide ${lg.wrapW}px`)
      if (lg.docOverflow > 0) bad.push(`overflow ${lg.docOverflow}px`)
      if (!lg.footerAfter) bad.push('footer not after main')
      const key = `${path} ${width}`
      footer.legal[key] = { ...lg, badTbd: undefined, issues: bad }
      for (const issue of bad) failures.push(`legal ${key}: ${issue}`)
    }
  }

  // 9 widths: no overflow/clipped text in footer, 44px targets, desktop side-by-side, tablet stacked 3 cols, mobile 2-col grid.
  for (const [width, height] of [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height })
    await page.goto(`${URL}/`)
    await page.waitForSelector('.site-footer')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(150)
    const fw = await page.evaluate(() => {
      const f = document.querySelector('.site-footer'), r = el => el.getBoundingClientRect()
      const issues = []
      const brand = r(f.querySelector('.ft-brand')), nav = r(f.querySelector('.ft-nav')), bottom = r(f.querySelector('.ft-bottom'))
      const colRects = [...f.querySelectorAll('.ft-col')].map(c => r(c))
      const colCount = [...f.querySelectorAll('.ft-col')].length
      const rows = new Set(colRects.map(c => Math.round(c.top / 4))).size
      const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
      if (docOverflow > 0) issues.push(`doc overflow ${docOverflow}px`)
      if (f.scrollWidth > f.clientWidth + 1) issues.push(`footer overflow ${f.scrollWidth - f.clientWidth}px`)
      const clipped = [...f.querySelectorAll('.ft-wordmark, .ft-tagline, .ft-contact-text, .ft-link, .ft-col-title, .ft-copy, .ft-top')].filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(el => el.className)
      if (clipped.length) issues.push(`clipped: ${clipped.join(', ')}`)
      const outside = [...f.querySelectorAll('a, p, h3, li, address')].filter(el => { const b = r(el); return b.left < -0.5 || b.right > innerWidth + 0.5 }).map(el => el.className || el.tagName)
      if (outside.length) issues.push(`outside viewport: ${outside.join(', ')}`)
      const short = [...f.querySelectorAll('a')].filter(a => r(a).height < 43.5 || r(a).width < 43.5).map(a => `${a.className} ${Math.round(r(a).width)}x${Math.round(r(a).height)}`)
      if (short.length) issues.push(`tap targets <44px: ${short.join(', ')}`)
      if (colCount !== 3) issues.push(`columns ${colCount}`)
      if (innerWidth >= 1280) {
        if (Math.abs(brand.top - nav.top) > 1) issues.push(`desktop not side-by-side (brand ${Math.round(brand.top)}, nav ${Math.round(nav.top)})`)
        if (rows !== 1) issues.push(`desktop nav rows ${rows}`)
        if (!(brand.right <= nav.left + 1)) issues.push('desktop columns overlap')
      } else {
        if (!(nav.top > brand.bottom - 1)) issues.push(`not stacked (brand bottom ${Math.round(brand.bottom)}, nav top ${Math.round(nav.top)})`)
      }
      if (innerWidth < 768) {
        if (rows !== 2) issues.push(`mobile nav rows ${rows} (want 2-col grid)`)
      } else if (innerWidth < 1280) {
        if (rows !== 1) issues.push(`tablet nav rows ${rows}`)
      }
      if (!(f.contains(document.querySelector('.ft-bottom')) && bottom.top >= nav.bottom - 1)) issues.push('bottom bar misplaced')
      const headingsTop = [...f.querySelectorAll('.ft-col-title')].map(t => Math.round(r(t).top))
      return { width: innerWidth, height: Math.round(r(f).height), sideBySide: Math.abs(brand.top - nav.top) <= 1, rows, headingsTop, bottomAfterNav: bottom.top >= nav.bottom - 1, issues }
    })
    footer.widths.push(fw)
    for (const issue of fw.issues) failures.push(`footer ${width}px: ${issue}`)
  }

  // Focus ring uses #005EFF on footer links.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${URL}/`)
  await page.waitForSelector('.site-footer')
  footer.focus = await page.evaluate(() => {
    const pick = sel => {
      const el = document.querySelector(sel); el.focus()
      const cs = getComputedStyle(el)
      return { active: document.activeElement === el, color: cs.outlineColor, width: cs.outlineWidth, style: cs.outlineStyle }
    }
    return { link: pick('.site-footer .ft-link'), social: pick('.site-footer .ft-social-link'), contact: pick('.site-footer .ft-contact-link'), top: pick('.site-footer .ft-top') }
  })
  for (const [k, v] of Object.entries(footer.focus)) {
    if (!v.active || v.color !== 'rgb(0, 94, 255)' || v.style !== 'solid' || parseFloat(v.width) < 2) failures.push(`footer focus ${k}: ${JSON.stringify(v)}`)
  }

  // "Ke atas" scrolls to top without touching the URL hash; reduced motion jumps instantly.
  await page.goto(`${URL}/`)
  await page.waitForSelector('.site-footer .ft-top')
  await page.locator('.site-footer .ft-top').scrollIntoViewIfNeeded()
  await page.waitForTimeout(100)
  await page.locator('.site-footer .ft-top').click()
  await page.waitForTimeout(1500)
  const afterTop = await page.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash, active: document.activeElement?.id }))
  footer.backToTop = afterTop
  if (afterTop.y > 2) failures.push(`footer back-to-top: scrollY ${afterTop.y}`)
  if (afterTop.hash) failures.push(`footer back-to-top changed hash to ${afterTop.hash}`)
  if (afterTop.active !== 'utama') failures.push(`footer back-to-top focus "${afterTop.active}"`)
}

// ---------- /tema custom design CTA ----------
const customDesign = { widths: [] }
{
  const WANT = 'https://wa.me/6285924540663?text=' + encodeURIComponent('Halo Diamengundang, saya punya konsep sendiri dan ingin konsultasi desain undangan custom.')
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height })
    await page.goto(`${URL}/tema`)
    await page.waitForSelector('.cd-section')
    await page.evaluate(() => document.fonts.ready)
    const r = await page.evaluate(() => {
      const s = document.querySelector('.cd-section'), btn = s.querySelector('.cd-btn'), b = btn.getBoundingClientRect()
      const clipped = [...s.querySelectorAll('h2, .cd-lead, .cd-points li, .cd-btn, .cd-note')].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName)
      return {
        afterCatalog: (() => { let p = s.previousElementSibling; while (p && p.tagName === 'DIALOG') p = p.previousElementSibling; return !!p?.classList.contains('ksec-page') })(), nextIsMainEnd: !s.nextElementSibling,
        h2: s.querySelector('h2').textContent, href: btn.getAttribute('href'), target: btn.target, rel: btn.rel, label: btn.textContent,
        btnH: Math.round(b.height), docOverflow: document.documentElement.scrollWidth - innerWidth, outside: b.left < 0 || b.right > innerWidth, clipped, sections: document.querySelectorAll('main .cd-section').length, faq: !!document.querySelector('main #faq'),
      }
    })
    customDesign.widths.push({ width, btnH: r.btnH })
    const bad = []
    if (r.h2 !== 'Punya konsep sendiri untuk hari pernikahanmu?' || r.href !== WANT || r.target !== '_blank' || r.rel !== 'noopener noreferrer' || !/Konsultasi Desain Custom/.test(r.label)) bad.push(`content ${JSON.stringify(r)}`)
    if (!r.afterCatalog || !r.nextIsMainEnd || r.sections !== 1 || r.faq) bad.push(`placement ${JSON.stringify(r)}`)
    if (r.btnH < 44 || r.docOverflow > 0 || r.outside || r.clipped.length) bad.push(`layout ${JSON.stringify(r)}`)
    for (const b of bad) failures.push(`custom design ${width}px: ${b}`)
  }
  await page.evaluate(() => { window.__events = []; document.querySelector('.cd-btn').addEventListener('click', e => e.preventDefault(), { once: true }) })
  await page.click('.cd-btn')
  const ev = await page.evaluate(() => window.__events.filter(e => e.via === 'gtag' && e.name === 'custom_design_click').length)
  customDesign.event = ev
  if (ev !== 1) failures.push(`custom design event ${ev}`)
}

// ---------- /bukutamu hero (scripts/verify-bukutamu.mjs) ----------
const bukutamuHero = await verifyBukutamu({ browser, URL, failures, errors })

// ---------- Booking slot popup + /booking (scripts/verify-booking.mjs) ----------
const booking = await verifyBooking({ browser, URL, failures, errors })

const summary = { widths: results, tstWide: tstWideResults, hubMotion, hubReduced, carousel: carouselResults, normalizer: { checked: normalizerResults.length, failed: normalizerFailed.length }, instagramRequests, tstReduced, katalog, fitur, bukutamu, bukutamuHero, ulasan, faq, leadForm, footer, customDesign, booking, errors, failures }
await writeFile('verification/results.json', JSON.stringify(summary, null, 2))
console.log(JSON.stringify({ widths: results, tstWide: tstWideResults, hubMotion, hubReduced, carousel: carouselResults, normalizer: summary.normalizer, instagramRequests, tstReduced, katalog, fitur, bukutamu, bukutamuHero: { keyboard: bukutamuHero.keyboard, drag: bukutamuHero.drag, hint: bukutamuHero.hint, rm: bukutamuHero.rm, widths: bukutamuHero.widths }, ulasan: { structure: ulasan.structure && { cards: ulasan.structure.cards, ext: ulasan.structure.ext, notice: ulasan.structure.notice, chip: ulasan.structure.chip }, widths: ulasan.widths.length, sticky: ulasan.sticky.length, rm: ulasan.rm, fallback: ulasan.fallback, googleRequests: ulasan.googleRequests }, faq: { structure: faq.structure && { items: faq.structure.items.length, lds: faq.structure.lds, ratio57: faq.structure.ratio57, gap: faq.structure.gap }, copy: faq.copy, widths: faq.widths.length, sticky: faq.sticky.length, rm: faq.rm, jsonLdOffLanding: faq.jsonLdOffLanding }, leadForm: { units: leadForm.units && { phoneBad: leadForm.units.phoneBad.length, waBad: leadForm.units.waBad.length, dateBad: leadForm.units.dateBad.length, sources: leadForm.units.sources }, cta: leadForm.cta, empty: leadForm.empty && { errs: leadForm.empty.errs, start: leadForm.empty.startEvents, submit: leadForm.empty.submitEvents, left: leadForm.empty.rects.left.h, head: leadForm.empty.rects.head.h, extra: leadForm.empty.rects.extra.h }, phone: leadForm.phone && leadForm.phone.map(p => [p.raw, p.value, p.err, p.note]), date: leadForm.date, other: leadForm.other && { req: leadForm.other.req.field, focus: leadForm.other.focus, hidden: leadForm.other.hidden.present }, honeypot: leadForm.honeypot && { events: leadForm.honeypot.events, simLogs: leadForm.honeypot.simLogs, elapsed: leadForm.honeypot.elapsed, done: leadForm.honeypot.done }, success: leadForm.success && { msg: leadForm.success.msg, recap: leadForm.success.recap, again: leadForm.success.again, link: leadForm.success.link, events: leadForm.success.events, pii: leadForm.success.pii, tema: leadForm.success.tema }, failure: leadForm.failure, widths: leadForm.widths.map(w => ({ w: w.width, cols: w.cols, stepCols: w.stepCols, rowCols: w.rowCols, cardW: w.cardW, errCard: w.error.cardH, leftH: w.error.leftH, contentH: w.error.contentH })), rm: leadForm.rm }, booking: { popup: booking.popup, states: booking.states, defer: booking.defer, cta: booking.cta, rm: booking.rm, popupFits: booking.popupWidths.length, pageWidths: booking.pageWidths.map(w => ({ w: w.w, twoCol: w.twoCol, order: w.order, sticky: w.sticky })), countdown: booking.countdown, feed: booking.feed && { rolling: booking.feed.rolling, paused: booking.feed.paused, hover: booking.feed.hover, rm: booking.feed.rm, items: booking.feed.items.length }, form: { empty: booking.form.empty, phone: booking.form.phone, pastDate: booking.form.pastDate, success: booking.form.success && { navMs: booking.form.success.navMs, submit: booking.form.success.submit }, failure: booking.form.failure, honeypot: booking.form.honeypot } }, errors, failures }, null, 2))
await browser.close()
if (errors.length || failures.length) process.exitCode = 1
