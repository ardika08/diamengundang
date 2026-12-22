// /bukutamu "Cara Check-in" (#cara-checkin): 3 tabs + Portal Usher demo. Called from verify-bukutamu.mjs.
const WIDTHS = [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]
const SEC = '#cara-checkin'
const TURN = 6000

export async function verifyCheckin({ open, fail }) {
  const out = { structure: null, autoplay: null, rm: null, widths: [] }
  const check = (ok, msg) => { if (!ok) fail(`checkin: ${msg}`) }
  const selected = page => page.evaluate(s => document.querySelector(`${s} [aria-selected="true"]`)?.id, SEC)
  const enter = async page => { await page.locator(SEC).scrollIntoViewIfNeeded(); await page.mouse.move(1, 1); await page.waitForTimeout(400) }

  {
    const page = await open()
    await page.waitForSelector(SEC)
    const s = await page.evaluate(sel => {
      const sec = document.querySelector(sel)
      return {
        prev: sec.previousElementSibling?.id, last: sec.nextElementSibling?.id === 'harga',
        bg: getComputedStyle(sec).backgroundColor, labelled: sec.getAttribute('aria-labelledby') === sec.querySelector('h2')?.id,
        h2: sec.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(),
        tabs: [...sec.querySelectorAll('[role="tab"]')].map(t => ({ id: t.id, title: t.querySelector('.bkc-tab-title')?.textContent, tabindex: t.tabIndex })),
        stageHidden: sec.querySelector('.bkc-stage')?.getAttribute('aria-hidden'),
        panel: sec.querySelector('[role="tabpanel"]')?.getAttribute('aria-labelledby'),
      }
    }, SEC)
    out.structure = s
    check(s.prev === 'bukutamu' && s.last, `order prev=${s.prev} last=${s.last}`)
    const waBg = await page.evaluate(() => getComputedStyle(document.querySelector('#kirim-undangan')).backgroundColor)
    check(s.bg === waBg && s.bg !== 'rgb(255, 255, 255)', `background ${s.bg} (expected the muted band ${waBg})`)
    check(s.labelled && s.h2 === 'Tiga cara check-in, satu daftar hadir', `heading "${s.h2}"`)
    check(s.tabs.map(t => t.title).join('|') === 'Scan QR Code|Cari Tamu|Tambah Manual', `tabs ${JSON.stringify(s.tabs)}`)
    check(s.tabs.filter(t => t.tabindex === 0).length === 1, 'roving tabindex')
    check(s.stageHidden === 'true' && s.panel === 'bkc-tab-scan', `stage aria-hidden=${s.stageHidden}, panel=${s.panel}`)

    // Keyboard: ArrowDown / End / Home
    await page.locator('#bkc-tab-scan').focus()
    await page.keyboard.press('ArrowDown'); const k1 = await selected(page)
    await page.keyboard.press('End'); const k2 = await selected(page)
    await page.keyboard.press('Home'); const k3 = await selected(page)
    check(k1 === 'bkc-tab-cari' && k2 === 'bkc-tab-manual' && k3 === 'bkc-tab-scan', `keyboard ${k1} ${k2} ${k3}`)
    await page.close()
  }

  {
    // Autoplay advances after one turn; hover pauses demo + progress; off-screen pauses.
    const page = await open()
    await enter(page)
    const running = () => page.evaluate(s => ({
      cls: document.querySelector(s).classList.contains('is-running'),
      states: document.querySelector(`${s} .bkc-panel`).getAnimations({ subtree: true }).map(a => a.playState),
      prog: document.querySelector(`${s} .bkc-prog i`)?.getAnimations()[0]?.playState,
    }), SEC)
    const r0 = await running()
    await page.waitForTimeout(TURN + 600)
    const after = await selected(page)
    await page.locator(`${SEC} .bkc-stage`).hover()
    await page.waitForTimeout(200)
    const hovered = await running()
    await page.mouse.move(1, 1)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(400)
    const offscreen = await running()
    out.autoplay = { r0, after, hovered, offscreen }
    check(r0.cls && r0.prog === 'running' && r0.states.includes('running'), `not running in view ${JSON.stringify(r0)}`)
    check(after === 'bkc-tab-cari', `autoplay selected ${after}`)
    check(!hovered.cls && hovered.prog === 'paused' && !hovered.states.includes('running'), `hover not paused ${JSON.stringify(hovered)}`)
    check(!offscreen.cls && !offscreen.states.includes('running'), `off-screen not paused ${JSON.stringify(offscreen)}`)
    await page.close()
  }

  {
    // Reduced motion: no progress/autoplay, final frames visible.
    const page = await open({ rm: true })
    await enter(page)
    const rm = []
    for (const k of ['scan', 'cari', 'manual']) {
      await page.locator(`#bkc-tab-${k}`).click()
      rm.push(await page.evaluate(s => {
        const sec = document.querySelector(s)
        const op = q => { const el = sec.querySelector(q); return el ? getComputedStyle(el).opacity : null }
        return { prog: !!sec.querySelector('.bkc-prog'), anims: sec.getAnimations({ subtree: true }).length, demo: op('.bkc-demo'), ok: op('.bkc-ok'), toast: op('.bkc-toast'), count: sec.querySelector('.bkc-c2')?.getBoundingClientRect().top - sec.querySelector('.bkc-count b')?.getBoundingClientRect().top }
      }, SEC))
    }
    await page.waitForTimeout(TURN + 500)
    const still = await selected(page)
    out.rm = { rm, still }
    rm.forEach((r, i) => check(!r.prog && r.anims === 0 && r.demo === '1' && Math.abs(r.count) < 1, `RM ${i} ${JSON.stringify(r)}`))
    check(rm[0].ok === '1' && rm[1].toast === '1' && rm[2].toast === '1', `RM final frames ${JSON.stringify(rm)}`)
    check(still === 'bkc-tab-manual', `RM autoplay moved to ${still}`)
    await page.close()
  }

  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h, rm: true })
    await enter(page)
    for (const k of ['scan', 'cari', 'manual']) {
      await page.locator(`#bkc-tab-${k}`).click()
      const m = await page.evaluate(s => {
        const sec = document.querySelector(s)
        const box = el => el.getBoundingClientRect()
        const screen = box(sec.querySelector('.bkc-screen'))
        const body = box(sec.querySelector('.bkc-body'))
        const outside = [...sec.querySelectorAll('.bkc-body *')].filter(el => { const r = box(el); return r.width && (r.left < body.left - 1 || r.right > body.right + 1 || r.top < body.top - 1 || r.bottom > body.bottom + 1) }).map(el => el.className.baseVal ?? el.className)
        const clipped = [...sec.querySelectorAll('.bkc-tab-title, .bkc-cap h3, h2')].filter(el => el.scrollWidth > el.clientWidth + 1).length
        const fonts = [...sec.querySelectorAll('.bkc-screen b, .bkc-screen small, .bkc-toast')].map(el => parseFloat(getComputedStyle(el).fontSize))
        return { overflow: document.documentElement.scrollWidth - innerWidth, outside: outside.slice(0, 4), clipped, minFont: Math.min(...fonts), screenW: Math.round(screen.width), tabH: Math.min(...[...sec.querySelectorAll('.bkc-tab')].map(t => box(t).height)) }
      }, SEC)
      out.widths.push({ w, k, ...m })
      check(m.overflow <= 0 && !m.outside.length && !m.clipped, `${w} ${k} ${JSON.stringify(m)}`)
      check(m.tabH >= 44, `${w} tab height ${m.tabH}`)
      check(m.minFont >= 6.5, `${w} ${k} demo text ${m.minFont}px`)
    }
    await page.close()
  }
  out.pricing = await verifyPricing({ open, fail })
  out.cta = await verifyCta({ open, fail })
  return out
}

// Harga (#harga): 5 placeholder packages (dev only), Tanpa/Pakai Usher switch, WhatsApp per package.
async function verifyPricing({ open, fail }) {
  const check = (ok, msg) => { if (!ok) fail(`pricing: ${msg}`) }
  const res = { widths: [] }
  const read = page => page.evaluate(() => {
    const sec = document.querySelector('#harga')
    return {
      sw: sec.querySelector('[role="switch"]')?.getAttribute('aria-checked'),
      cards: [...sec.querySelectorAll('.pricing-card')].map(c => ({
        name: c.querySelector('h3')?.textContent, price: c.querySelector('.pricing-price')?.dataset.price,
        href: c.querySelector('a')?.getAttribute('href'), target: c.querySelector('a')?.target, rel: c.querySelector('a')?.rel,
        popular: c.textContent.includes('Terlaris'),
      })),
    }
  })
  {
    const page = await open()
    await page.locator('#harga').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    const s = await page.evaluate(() => {
      const sec = document.querySelector('#harga')
      return { prev: sec.previousElementSibling?.id, next: sec.nextElementSibling?.id, h2: sec.querySelector('h2')?.textContent, labelled: sec.getAttribute('aria-labelledby') === sec.querySelector('h2')?.id, note: !!sec.querySelector('.bkp-note .bkp-chip'), bg: getComputedStyle(sec).backgroundColor }
    })
    const before = await read(page)
    await page.evaluate(() => { window.__ev = []; window.gtag = (_c, e, p) => window.__ev.push([e, p]) })
    await page.locator('#harga [role="switch"]').click()
    await page.waitForTimeout(700)
    const after = await read(page)
    await page.evaluate(() => document.querySelectorAll('#harga .pricing-card a').forEach(a => a.addEventListener('click', e => e.preventDefault())))
    await page.locator('#harga .pricing-card a').nth(2).click()
    const ev = await page.evaluate(() => window.__ev)
    Object.assign(res, { s, before, after, ev })
    check(s.prev === 'cara-checkin' && s.next === 'cta-bukutamu', `order ${s.prev} / ${s.next}`)
    check(s.labelled && s.note && s.bg === 'rgb(255, 255, 255)', `heading/note/bg ${JSON.stringify(s)}`)
    // Owner decision: 3 packages per mode (Tanpa Usher / Pakai Usher), each mode its own list.
    check(before.cards.length === 3 && after.cards.length === 3 && before.cards.filter(c => c.popular).length === 1 && after.cards.filter(c => c.popular).length === 1, `cards ${before.cards.length}/${after.cards.length}`)
    check(before.sw === 'false' && after.sw === 'true', `switch ${before.sw} → ${after.sw}`)
    check(before.cards.every((c, i) => c.price !== after.cards[i].price && c.name !== after.cards[i].name), 'packages did not change with the switch')
    for (const [i, c] of before.cards.entries()) {
      const text = decodeURIComponent((c.href ?? '').split('text=')[1] ?? '')
      check(text.includes(c.name) && text.includes('Tanpa Usher'), `tanpa card ${i} link ${c.href}`)
    }
    for (const [i, c] of after.cards.entries()) {
      const text = decodeURIComponent((c.href ?? '').split('text=')[1] ?? '')
      check(c.href?.startsWith('https://wa.me/6285924540663?text=') && text.includes(c.name) && text.includes('Pakai Usher') && c.target === '_blank' && c.rel.includes('noopener'), `card ${i} link ${c.href}`)
    }
    check(ev.length === 1 && ev[0][0] === 'guestbook_package_click' && ev[0][1].usher === 'pakai' && ev[0][1].currency === 'IDR' && ev[0][1].value > 0, `analytics ${JSON.stringify(ev)}`)
    await page.close()
  }
  {
    // Reduced motion: no confetti canvas, no entrance offset.
    const page = await open({ rm: true })
    await page.locator('#harga').scrollIntoViewIfNeeded()
    await page.locator('#harga [role="switch"]').click()
    // The fanned desktop layout is applied as a static end state (duration 0): transforms must not move over time.
    const sample = () => page.evaluate(() => ({ canvas: document.querySelectorAll('body > canvas').length, transforms: [...document.querySelectorAll('#harga .pricing-card')].map(c => getComputedStyle(c).transform) }))
    await page.waitForTimeout(100)
    const a = await sample()
    await page.waitForTimeout(700)
    const b = await sample()
    res.rm = { a, b }
    check(a.canvas === 0 && b.canvas === 0 && JSON.stringify(a.transforms) === JSON.stringify(b.transforms), `RM ${JSON.stringify(res.rm)}`)
    await page.close()
  }
  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h, rm: true })
    await page.locator('#harga').scrollIntoViewIfNeeded()
    const m = await page.evaluate(() => {
      const track = document.querySelector('#harga .pricing-track')
      const cards = [...track.querySelectorAll('.pricing-card')]
      const rows = {}
      // Layout boxes (offset*), not transformed rects: the desktop fan scales the side cards to .94.
      for (const c of cards) (rows[c.offsetTop] ??= []).push(c.offsetHeight)
      return {
        overflow: document.documentElement.scrollWidth - innerWidth, scrollLeft: track.scrollLeft, scrollable: track.scrollWidth > track.clientWidth + 1,
        widths: cards.map(c => Math.round(c.getBoundingClientRect().width)), rowHeightsEqual: Object.values(rows).every(hs => Math.max(...hs) - Math.min(...hs) <= 1),
        btnH: Math.max(...cards.map(c => c.querySelector('a').getBoundingClientRect().height)), minTarget: Math.min(...[...document.querySelectorAll('#harga button, #harga a')].map(e => e.getBoundingClientRect().height)),
        // Visible price line (Rp + number) must fit the card's content box.
        priceClipped: cards.some(c => { const cs = getComputedStyle(c), r = c.getBoundingClientRect(), p = c.querySelector('.pricing-price'); const kids = [...p.children].map(k => k.getBoundingClientRect()); return Math.min(...kids.map(k => k.left)) < r.left + parseFloat(cs.paddingLeft) - 1 || Math.max(...kids.map(k => k.right)) > r.right - parseFloat(cs.paddingRight) + 1 }),
      }
    })
    res.widths.push({ w, ...m })
    check(m.overflow <= 0 && m.btnH <= 50 && !m.priceClipped && m.rowHeightsEqual, `${w} ${JSON.stringify(m)}`)
    check(m.minTarget >= 28, `${w} small target ${m.minTarget}`)
    check(!m.scrollable, `${w} track scrolls horizontally`)
    check(w < 768 ? new Set(m.widths).size === 1 && m.widths.length === 3 : true, `${w} mobile widths ${m.widths}`)
    await page.close()
  }
  return res
}

// Closing CTA (#cta-bukutamu): last section, white band, honest copy, 2 CTAs.
async function verifyCta({ open, fail }) {
  const check = (ok, msg) => { if (!ok) fail(`cta: ${msg}`) }
  const res = { widths: [] }
  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h })
    await page.locator('#cta-bukutamu').scrollIntoViewIfNeeded()
    const m = await page.evaluate(() => {
      const sec = document.querySelector('#cta-bukutamu')
      const links = [...sec.querySelectorAll('a')].map(a => { const r = a.getBoundingClientRect(); return { text: a.textContent.trim(), href: a.getAttribute('href'), target: a.target, rel: a.rel, h: r.height, right: r.right } })
      const card = sec.querySelector('.bkcta-card').getBoundingClientRect()
      return {
        last: document.querySelector('main').lastElementChild === sec, prev: sec.previousElementSibling?.id,
        bg: getComputedStyle(sec).backgroundColor, h2: sec.querySelector('h2')?.textContent, labelled: sec.getAttribute('aria-labelledby') === sec.querySelector('h2')?.id,
        text: sec.textContent, links, overflow: document.documentElement.scrollWidth - innerWidth,
        inside: links.every(l => l.right <= card.right + 1), footerNext: sec.closest('main')?.nextElementSibling?.classList.contains('site-footer'),
        qrHidden: sec.querySelector('.bkcta-qr')?.getAttribute('aria-hidden'),
      }
    })
    res.widths.push({ w, overflow: m.overflow, heights: m.links.map(l => l.h) })
    check(m.overflow <= 0 && m.inside, `${w} overflow ${m.overflow} inside ${m.inside}`)
    check(m.links.every(l => l.h >= 44), `${w} target heights ${m.links.map(l => l.h)}`)
    if (w !== 1440) { await page.close(); continue }
    Object.assign(res, { last: m.last, prev: m.prev, bg: m.bg, links: m.links })
    check(m.last && m.prev === 'harga' && m.footerNext, `order last=${m.last} prev=${m.prev} footerNext=${m.footerNext}`)
    check(m.bg === 'rgb(255, 255, 255)' && m.labelled && m.qrHidden === 'true', `bg ${m.bg} labelled ${m.labelled} qr ${m.qrHidden}`)
    check(!/gratis|harga|rp\s?\d|\d+\s?(menit|jam)/i.test(m.text), 'copy makes a price/free/response-time claim')
    const [a, b] = m.links
    check(m.links.length === 2 && a.text.startsWith('Konsultasi Sekarang') && a.href === '/#form-lead' && !a.target, `primary ${JSON.stringify(a)}`)
    check(b?.href?.startsWith('https://wa.me/6285924540663?text=') && b.target === '_blank' && b.rel.includes('noopener') && b.rel.includes('noreferrer'), `whatsapp ${JSON.stringify(b)}`)
    await page.close()
  }
  return res
}
