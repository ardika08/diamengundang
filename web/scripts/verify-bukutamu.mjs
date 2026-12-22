import { verifyWhatsapp } from './verify-bukutamu-sections.mjs'
import { verifyCheckin } from './verify-bukutamu-checkin.mjs'

// /bukutamu hero checks (centered copy + browser-window BeforeAfterSlider). Imported by verify.mjs; pushes into its failures/errors.
const WIDTHS = [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]
const H1 = 'Bukutamu digital, tamu datang tanpa antre'

export async function verifyBukutamu({ browser, URL, failures, errors }) {
  const out = { structure: null, keyboard: null, drag: null, hint: null, rm: null, widths: [] }
  const fail = msg => failures.push(`bukutamu hero: ${msg}`)

  const open = async ({ w = 1440, h = 900, rm = false } = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: rm ? 'reduce' : 'no-preference' })
    page.on('pageerror', e => errors.push(`bukutamu: ${e.message}`))
    page.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('/favicon.ico')) errors.push(`bukutamu console: ${m.text()}`) })
    await page.addInitScript(() => {
      window.__DM_BOOKING_POPUP__ = 'off'
      window.__events = []
      window.gtag = (cmd, name, params) => window.__events.push({ name, params })
    })
    await page.goto(`${URL}/bukutamu`)
    await page.waitForSelector('.bkh-frame')
    await page.waitForSelector('.site-footer')
    await page.evaluate(() => document.fonts.ready)
    return page
  }
  const value = page => page.getAttribute('.bkh [role="slider"]', 'aria-valuenow').then(Number)
  const clip = page => page.evaluate(() => getComputedStyle(document.querySelector('.bkh-frame > div:nth-child(2)')).clipPath)

  // 1. Structure, copy, CTAs, slider semantics, analytics.
  {
    const page = await open()
    await page.waitForTimeout(400)
    const s = await page.evaluate(() => {
      const h1s = document.querySelectorAll('h1')
      const lines = [...document.querySelectorAll('.bkh h1 .hero-line')].map(l => l.textContent.trim())
      const ctas = [...document.querySelectorAll('.bkh .hero-actions a')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') }))
      const slider = document.querySelector('.bkh [role="slider"]')
      const layers = [...document.querySelectorAll('.bkh-frame > div:nth-child(-n+2) > *')]
      return {
        h1Count: h1s.length, h1: lines.join(' '), firstSection: document.querySelector('main > section')?.classList.contains('bkh'),
        ctas, role: !!slider, now: slider?.getAttribute('aria-valuenow'), label: slider?.getAttribute('aria-label'), tab: slider?.tabIndex,
        layers: layers.map(l => l.tagName === 'IMG' ? 'img' : l.getAttribute('aria-hidden')),
        caption: document.querySelector('.bkh-caption')?.textContent.trim() ?? null,
        footers: document.querySelectorAll('.site-footer').length, title: document.title,
      }
    })
    out.structure = s
    if (s.h1Count !== 1 || s.h1 !== H1) fail(`h1 ${s.h1Count} "${s.h1}"`)
    if (!s.firstSection) fail('hero is not the first section in <main>')
    if (s.ctas[0]?.href !== '/#form-lead' || !s.ctas[0]?.text.startsWith('Konsultasi Sekarang')) fail(`primary CTA ${JSON.stringify(s.ctas[0])}`)
    if (s.ctas[1]?.href !== '/bukutamu#bukutamu' || s.ctas[1]?.text !== 'Lihat Fitur') fail(`secondary CTA ${JSON.stringify(s.ctas[1])}`)
    if (!s.role || s.now !== '50' || !s.label || s.tab !== 0) fail(`slider semantics ${JSON.stringify(s)}`)
    if (s.layers.length !== 2 || s.layers.some(l => l !== 'true' && l !== 'img')) fail(`comparison layers ${JSON.stringify(s.layers)}`)
    if (s.layers.every(l => l === 'true') && s.caption !== 'Ilustrasi tampilan, bukan data tamu sungguhan.') fail(`mock caption "${s.caption}"`)
    if (s.footers !== 1) fail(`footer count ${s.footers}`)
    if (!/^Bukutamu digital/.test(s.title)) fail(`document.title "${s.title}"`)

    // Keyboard.
    const handle = page.locator('.bkh [role="slider"]')
    await handle.focus()
    const ring = await page.evaluate(() => getComputedStyle(document.querySelector('.bkh-frame')).outlineStyle)
    const steps = []
    for (const key of ['ArrowRight', 'Shift+ArrowRight', 'Home', 'End']) { await page.keyboard.press(key); steps.push(await value(page)) }
    out.keyboard = { steps, ring }
    if (steps.join() !== '51,61,0,100') fail(`keyboard values ${steps.join()} (expected 51,61,0,100)`)
    if (ring === 'none') fail('no focus outline on the slider frame')

    // Primary CTA fires lead_cta_click { source: 'bukutamu' }.
    await page.locator('.bkh .hero-actions a').first().click()
    await page.waitForURL(u => u.pathname === '/')
    const ev = await page.evaluate(() => window.__events.filter(e => e.name === 'lead_cta_click'))
    if (ev.length !== 1 || ev[0].params?.source !== 'bukutamu') fail(`lead_cta_click ${JSON.stringify(ev)}`)
    await page.close()
  }

  // 2. Hint sweep never changes the value; mouse drag does and the clip follows.
  {
    const page = await open({ w: 1440, h: 1000 })
    await page.locator('.bkh-frame').scrollIntoViewIfNeeded()
    const during = []
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(400); during.push(await value(page)) }
    out.hint = during
    if (during.some(v => v !== 50)) fail(`hint sweep changed aria-valuenow ${during.join()}`)
    const before = await clip(page)
    const box = await page.locator('.bkh [role="slider"]').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 240, box.y + box.height / 2, { steps: 10 })
    await page.mouse.up()
    await page.waitForTimeout(500)
    const after = await clip(page), v = await value(page)
    out.drag = { v, changed: before !== after }
    if (!(v < 40)) fail(`drag left ended at ${v}`)
    if (before === after) fail('before-layer clip-path did not follow the drag')
    await page.close()
  }

  // 3. Reduced motion: no label animations, no hint sweep (clip constant).
  {
    const page = await open({ w: 1440, h: 1000, rm: true })
    await page.locator('.bkh-frame').scrollIntoViewIfNeeded()
    const c1 = await clip(page)
    await page.waitForTimeout(1200)
    const c2 = await clip(page)
    const running = await page.evaluate(() => [...document.querySelectorAll('.bkh .floating-feature, .bkh .hero-visual, .bkh .hero-line-inner')]
      .flatMap(el => el.getAnimations()).filter(a => a.playState === 'running').length)
    out.rm = { running, still: c1 === c2 }
    if (running) fail(`reduced motion: ${running} running animation(s)`)
    if (c1 !== c2) fail('reduced motion: hint sweep moved the divider')
    await page.close()
  }

  // 4. Widths: overflow, heading lines, label count/placement, centered frame.
  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h })
    await page.waitForTimeout(1300)
    // Freeze ambient drift so label rects are deterministic.
    await page.addStyleTag({ content: '.bkh .floating-feature { animation: none !important; opacity: .85; }' })
    const r = await page.evaluate(() => {
      const rect = el => el.getBoundingClientRect()
      const textRects = el => { const g = document.createRange(); g.selectNodeContents(el); return [...g.getClientRects()] }
      const blocks = [...document.querySelectorAll('.bkh h1 .hero-line-inner, .bkh .hero-description, .bkh .eyebrow')].flatMap(textRects)
        .concat([...document.querySelectorAll('.bkh .hero-actions .button')].map(rect))
      const gap = (a, b) => Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom)
      const handle = rect(document.querySelector('.bkh [role="slider"]'))
      const labels = [...document.querySelectorAll('.bkh .floating-feature')].filter(l => getComputedStyle(l).display !== 'none').map(l => {
        const b = rect(l)
        return { text: l.textContent.trim(), h: Math.round(b.height), pe: getComputedStyle(l).pointerEvents, gap: Math.round(Math.min(...blocks.map(x => gap(b, x)))), onHandle: gap(b, handle) < 0, out: b.left < 0 || b.right > innerWidth }
      })
      const lines = [...document.querySelectorAll('.bkh .hero-line')].map(l => ({ sw: l.scrollWidth, cw: l.clientWidth }))
      const frame = rect(document.querySelector('.bkh-window'))
      return { overflow: document.documentElement.scrollWidth - innerWidth, labels, lines, frameW: Math.round(frame.width), frameCenter: Math.round(frame.left + frame.width / 2 - document.documentElement.clientWidth / 2) }
    })
    out.widths.push({ w, labels: r.labels.length, minGap: Math.min(...r.labels.map(l => l.gap)), frameW: r.frameW })
    const want = w >= 1280 ? 6 : w >= 900 ? 4 : 0
    if (r.overflow > 0) fail(`${w}: horizontal overflow ${r.overflow}`)
    if (r.labels.length !== want) fail(`${w}: ${r.labels.length} labels (expected ${want})`)
    for (const l of r.labels) {
      if (l.h > 40) fail(`${w}: label "${l.text}" wraps (${l.h}px)`)
      if (l.pe !== 'none') fail(`${w}: label "${l.text}" pointer-events ${l.pe}`)
      if (l.gap < 28) fail(`${w}: label "${l.text}" ${l.gap}px from hero text/CTA (min 28)`)
      if (l.onHandle) fail(`${w}: label "${l.text}" covers the slider handle`)
      if (l.out) fail(`${w}: label "${l.text}" outside the viewport`)
    }
    if (r.lines.some(l => l.sw > l.cw + 1)) fail(`${w}: heading line clipped ${JSON.stringify(r.lines)}`)
    if (r.frameW > 1040) fail(`${w}: window frame ${r.frameW}px (max 1040)`)
    if (Math.abs(r.frameCenter) > 2) fail(`${w}: window frame off-center by ${r.frameCenter}px`)
    await page.close()
  }
  out.showcase = await verifyShowcase({ open, fail })
  out.whatsapp = await verifyWhatsapp({ open, fail })
  out.features = await verifyFeatureTabs({ open, fail })
  out.checkin = await verifyCheckin({ open, fail })
  return out
}

// Reused landing GuestbookShowcase (variant "page") after Kirim Undangan; the landing block in verify.mjs covers its demos.
async function verifyFeatureTabs({ open, fail }) {
  const page = await open({ w: 1440, h: 900 })
  const s = await page.evaluate(() => {
    const sec = document.querySelector('#bukutamu')
    const sections = [...document.querySelectorAll('main > section')].map(el => el.id || el.classList[0])
    return {
      sections, last: sec?.nextElementSibling?.id === 'cara-checkin',
      bg: sec && getComputedStyle(sec).backgroundColor, tabs: sec?.querySelectorAll('[role="tab"]').length,
      ctas: [...(sec?.querySelectorAll('.bt-ctas a') ?? [])].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
      selfLinks: sec?.querySelectorAll('a[href="/bukutamu"]').length,
      ids: document.querySelectorAll('#bukutamu').length,
    }
  })
  if (s.sections.indexOf('bukutamu') !== s.sections.indexOf('kirim-undangan') + 1 || !s.last) fail(`features: not right after kirim-undangan / not last ${s.sections}`)
  if (s.bg !== 'rgb(255, 255, 255)') fail(`features: background ${s.bg} (expected white after the muted WhatsApp band)`)
  if (s.tabs !== 10 || s.ids !== 1) fail(`features: tabs ${s.tabs}, #bukutamu count ${s.ids}`)
  if (s.ctas.length !== 1 || s.ctas[0].href !== '/#form-lead' || !s.ctas[0].text.startsWith('Konsultasi')) fail(`features: CTAs ${JSON.stringify(s.ctas)}`)
  if (s.selfLinks) fail('features: links to /bukutamu from /bukutamu')

  // Keyboard: ArrowDown selects tab 02.
  await page.locator('#bukutamu [role="tab"]').first().focus()
  await page.keyboard.press('ArrowDown')
  const sel = await page.evaluate(() => document.querySelector('#bukutamu [role="tab"][aria-selected="true"]')?.id)
  if (sel !== 'bt-tab-qr') fail(`features: ArrowDown selected ${sel}`)

  // Hero "Lihat Fitur" scrolls to the in-page section.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.locator('.bkh .hero-actions a', { hasText: 'Lihat Fitur' }).click()
  await page.waitForTimeout(1200)
  const landed = await page.evaluate(() => ({ path: location.pathname + location.hash, top: Math.round(document.querySelector('#bukutamu').getBoundingClientRect().top) }))
  // Same landing offset as other site anchors (e.g. /#form-lead lands at 168px at 1440×900).
  if (landed.path !== '/bukutamu#bukutamu' || landed.top < 60 || landed.top > 180) fail(`features: Lihat Fitur landed ${JSON.stringify(landed)}`)
  await page.close()
  return { ...s, sel, landed }
}

// QR Check-in showcase section (#qr-checkin): structure, scene loop + pause, carousel, RM, widths.
async function verifyShowcase({ open, fail }) {
  const res = { structure: null, loop: null, carousel: null, rm: null, widths: [] }
  const toSection = page => page.evaluate(() => window.scrollTo(0, document.querySelector('#qr-checkin').getBoundingClientRect().top + scrollY - 80))
  const scene = page => page.evaluate(() => ({ name: document.querySelector('.qsc-welcome-copy b')?.textContent, num: document.querySelector('.qsc-num-new')?.textContent, state: document.querySelector('.qsc-phone')?.getAnimations()[0]?.playState ?? 'none' }))

  // Structure + loop advances while visible, pauses off-screen.
  {
    const page = await open({ w: 1440, h: 900 })
    const s = await page.evaluate(() => {
      const sec = document.querySelector('#qr-checkin')
      return {
        order: [...document.querySelectorAll('main > section')].map(el => el.id || el.className.split(' ')[0]),
        h2: sec?.querySelector('h2')?.textContent, labelled: sec?.getAttribute('aria-labelledby') === sec?.querySelector('h2')?.id,
        pill: sec?.querySelector('.bks-pill')?.textContent, benefits: sec?.querySelectorAll('.bks-card').length,
        sceneHidden: sec?.querySelector('.qsc')?.getAttribute('aria-hidden'), lead: !!sec?.querySelector('.bks-lead'),
        slides: sec?.querySelectorAll('.pc-slide').length, placeholders: sec?.querySelectorAll('.pc-slide.is-placeholder em').length,
        region: sec?.querySelector('.pc')?.getAttribute('aria-roledescription'),
      }
    })
    res.structure = s
    if (s.order[1] !== 'qr-checkin') fail(`showcase not right after hero: ${s.order.join(',')}`)
    if (s.h2 !== 'Penerimaan tamu lebih rapi dengan QR Check-in' || !s.labelled) fail(`showcase h2 "${s.h2}" labelled=${s.labelled}`)
    if (s.pill !== 'QR Check-in' || s.benefits !== 4 || s.sceneHidden !== 'true' || !s.lead) fail(`showcase structure ${JSON.stringify(s)}`)
    if (s.region !== 'carousel' || s.slides !== 6 || s.placeholders !== 6) fail(`showcase carousel placeholders ${s.slides}/${s.placeholders}`)

    const offscreen = await scene(page)
    await toSection(page)
    await page.waitForTimeout(400)
    const a = await scene(page)
    await page.waitForTimeout(5600)
    const b = await scene(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
    const paused = await scene(page)
    res.loop = { offscreen, a, b, paused }
    if (offscreen.state !== 'paused') fail(`scene runs before it is on screen (${offscreen.state})`)
    if (a.state !== 'running') fail(`scene not running on screen (${a.state})`)
    if (a.name === b.name || Number(b.num) !== Number(a.num) + 1) fail(`scene loop did not advance ${JSON.stringify({ a, b })}`)
    if (paused.state !== 'paused') fail(`scene not paused off-screen (${paused.state})`)

    await page.close()
  }

  // Carousel (fresh page so autoplay starts from 0): autoplay one stride, next button, dots, 44px nav, stop on interaction.
  {
    const page = await open({ w: 1440, h: 900 })
    await page.locator('#qr-checkin .pc').scrollIntoViewIfNeeded()
    await page.waitForTimeout(200)
    const c0 = await page.evaluate(() => { const t = document.querySelector('.pc-track'); const it = t.children; return { sl: t.scrollLeft, stride: it[1].offsetLeft - it[0].offsetLeft, dots: document.querySelectorAll('.pc-dot').length, nav: [...document.querySelectorAll('.pc-nav')].map(b => Math.round(b.getBoundingClientRect().width)) } })
    await page.waitForTimeout(5000)
    const auto = await page.evaluate(() => document.querySelector('.pc-track').scrollLeft)
    await page.locator('.pc-next').click()
    await page.waitForTimeout(900)
    const afterNext = await page.evaluate(() => ({ sl: document.querySelector('.pc-track').scrollLeft, on: [...document.querySelectorAll('.pc-dot')].findIndex(d => d.classList.contains('is-on')) }))
    await page.waitForTimeout(5000)
    const stopped = await page.evaluate(() => document.querySelector('.pc-track').scrollLeft)
    res.carousel = { c0, auto, afterNext, stopped }
    if (c0.dots !== 3) fail(`carousel dots ${c0.dots} at 1440 (expected 3)`)
    if (c0.nav.some(w => w < 44)) fail(`carousel nav buttons ${c0.nav}`)
    if (Math.abs(auto - c0.stride) > 2) fail(`carousel autoplay moved ${auto}px (stride ${c0.stride})`)
    if (Math.abs(afterNext.sl - 2 * c0.stride) > 2 || afterNext.on !== 2) fail(`carousel next ${JSON.stringify(afterNext)}`)
    if (stopped !== afterNext.sl) fail('carousel autoplay continued after user interaction')
    await page.close()
  }

  // Reduced motion: static final frame, no autoplay.
  {
    const page = await open({ w: 1440, h: 900, rm: true })
    await toSection(page)
    await page.waitForTimeout(5200)
    const r = await page.evaluate(() => ({
      running: [...document.querySelectorAll('#qr-checkin *')].flatMap(el => el.getAnimations()).filter(a => a.playState === 'running').length,
      welcome: getComputedStyle(document.querySelector('.qsc-welcome')).opacity, num: document.querySelector('.qsc-num-new').textContent,
      phone: getComputedStyle(document.querySelector('.qsc-phone')).opacity, scroll: document.querySelector('.pc-track').scrollLeft,
      fill: document.querySelectorAll('.pc-dot-fill').length, cards: [...document.querySelectorAll('.bks-card')].map(c => getComputedStyle(c).opacity),
    }))
    res.rm = r
    if (r.running) fail(`showcase RM: ${r.running} running animation(s)`)
    if (r.welcome !== '1' || r.phone !== '1' || r.num !== '129') fail(`showcase RM final frame ${JSON.stringify(r)}`)
    if (r.scroll !== 0 || r.fill) fail('showcase RM: carousel autoplay')
    if (r.cards.some(o => o !== '1')) fail(`showcase RM: hidden cards ${r.cards}`)
    await page.close()
  }

  // Widths: overflow, benefit columns, scene fit, carousel visible slides.
  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h })
    await toSection(page)
    await page.waitForTimeout(900)
    const r = await page.evaluate(() => {
      const rect = el => el.getBoundingClientRect()
      const stage = rect(document.querySelector('.qsc-stage'))
      const parts = [...document.querySelectorAll('.qsc-phone, .qsc-scanner, .qsc-tablet, .qsc-toast')].map(rect)
      const cards = [...document.querySelectorAll('.bks-card')].map(rect)
      const track = rect(document.querySelector('.pc-track'))
      const full = [...document.querySelectorAll('.pc-slide')].filter(s => { const b = rect(s); return b.left >= track.left - 1 && b.right <= track.right + 1 }).length
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        cols: new Set(cards.map(c => Math.round(c.top))).size === 2 ? 2 : 1,
        sceneFit: parts.every(p => p.left >= stage.left - 1 && p.right <= stage.right + 1 && p.top >= stage.top - 1 && p.bottom <= stage.bottom + 1),
        sceneW: Math.round(stage.width), full,
        h2Clip: (() => { const h = document.querySelector('#qr-checkin h2'); return h.scrollWidth > h.clientWidth + 1 })(),
      }
    })
    res.widths.push({ w, ...r })
    if (r.overflow > 0) fail(`showcase ${w}: horizontal overflow ${r.overflow}`)
    if (r.cols !== (w >= 768 ? 2 : 1)) fail(`showcase ${w}: benefits ${r.cols} column(s)`)
    if (!r.sceneFit) fail(`showcase ${w}: scene parts outside the stage`)
    if (r.sceneW > 760) fail(`showcase ${w}: scene ${r.sceneW}px (max 760)`)
    const wantFull = w >= 1024 ? 4 : w >= 768 ? 3 : 1
    if (r.full !== wantFull) fail(`showcase ${w}: ${r.full} full slides (expected ${wantFull})`)
    if (r.h2Clip) fail(`showcase ${w}: h2 clipped`)
    await page.close()
  }
  return res
}
