const WIDTHS = [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]
const SECTION = '#kirim-undangan'
const CARD = '.bkw-card'
const ROW = '.bkw-features > li'
const SCENE = '.bkw-fanout'
const REPLY = '.bkw-confirmation'

export async function verifyWhatsapp({ open, fail }) {
  const out = { structure: null, motion: null, rm: null, modals: [], widths: [] }
  const check = (condition, message) => { if (!condition) fail(`WhatsApp: ${message}`) }
  const enter = async page => {
    await page.locator(SECTION).scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
  }
  const motion = page => page.locator(`${SECTION} ${SCENE}`).evaluateAll(els => els.map(el => ({
    hidden: el.getAttribute('aria-hidden'),
    running: el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length,
    paused: el.getAnimations({ subtree: true }).filter(a => a.playState === 'paused').length,
  })))
  {
    const page = await open()
    await page.waitForSelector(SECTION)
    const s = await page.locator(SECTION).evaluate((sec, { CARD, ROW, SCENE }) => ({
      order: [...document.querySelectorAll('main > section')].map(el => el.id || el.classList[0]),
      background: getComputedStyle(sec).backgroundColor,
      heading: sec.querySelector('h2')?.textContent.trim().replace(/\s+/g, ' '),
      labelled: sec.getAttribute('aria-labelledby') === sec.querySelector('h2')?.id,
      cards: [...sec.querySelectorAll(CARD)].map(card => ({
        heading: card.querySelector('h3')?.textContent.trim(),
        rows: [...card.querySelectorAll(ROW)].map(row => ({ text: row.textContent.trim(), sr: row.querySelector('.sr-only')?.textContent.trim() })),
        buttons: [...card.querySelectorAll('button')].map(b => b.textContent.trim()),
      })),
      included: sec.textContent.includes('Sudah termasuk dalam paket'),
      pillGlyph: !!sec.querySelector('.bkw-pill svg'),
      headers: [...sec.querySelectorAll('.bkw-card-header')].map(header => ({ title: !!header.querySelector('.bkw-method-title h3'), description: !!header.querySelector('.bkw-description'), glyph: !!header.querySelector('.bkw-whatsapp-glyph'), recipients: header.querySelectorAll('.bkw-recipient').length })),
      batch: sec.querySelectorAll('.bkw-message-batch').length,
      single: sec.querySelectorAll('.bkw-message-single').length,
      manualPhone: !!sec.querySelector('.bkw-manual .bkw-sender .lucide-smartphone'),
      scenes: [...sec.querySelectorAll(SCENE)].map(el => el.getAttribute('aria-hidden')),
    }), { CARD, ROW, SCENE })
    out.structure = s
    check(s.order[0] === 'hero' && s.order[1] === 'qr-checkin' && s.order[2] === 'kirim-undangan', `section order ${s.order}`)
    check(s.background === 'rgb(248, 250, 252)', `background ${s.background}`)
    check(s.heading === 'Sebar undangan lewat WhatsApp, pilih caranya' && s.labelled, `heading ${JSON.stringify(s.heading)}, labelled=${s.labelled}`)
    check(s.cards.length === 2, `card count ${s.cards.length}`)
    check(s.included, 'missing included-in-package chip')
    check(s.pillGlyph && s.headers.length === 2 && s.headers.every(h => h.title && h.description && h.glyph && h.recipients === 5), `header details ${JSON.stringify(s.headers)}`)
    check(s.batch === 5 && s.single === 1 && s.manualPhone, `message scenes batch=${s.batch} single=${s.single} phone=${s.manualPhone}`)
    check(s.scenes.length === 2 && s.scenes.every(x => x === 'true'), `decorative scenes ${s.scenes}`)
    for (const card of s.cards) {
      check(card.rows.length === 6, `${card.heading}: ${card.rows.length} feature rows`)
      const prefix = card.heading === 'WhatsApp Official' ? 'Tersedia:' : 'Tidak tersedia:'
      check(card.rows.every(row => row.sr === prefix), `${card.heading}: expected ${prefix} ${JSON.stringify(card.rows)}`)
      check(card.buttons.filter(text => text === 'Lihat Contoh').length === 1, `${card.heading}: example trigger`)
    }
    const before = await motion(page)
    await enter(page)
    const visible = await motion(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(350)
    const after = await motion(page)
    out.motion = { before, visible, after }
    check(before.every(s => s.running === 0), `offscreen animations ${JSON.stringify(before)}`)
    check(visible.length === 2 && visible.every(s => s.running > 0), `visible animations ${JSON.stringify(visible)}`)
    check(after.every(s => s.running === 0), `offscreen pause ${JSON.stringify(after)}`)
    await page.close()
  }
  for (const rm of [false, true]) {
    const page = await open({ rm })
    await enter(page)
    if (rm) {
      const scenes = await motion(page)
      const final = await page.locator(SCENE).evaluateAll(els => els.map(el => [...el.querySelectorAll('.bkw-delivered')].map(check => ({ opacity: getComputedStyle(check).opacity, display: getComputedStyle(check).display }))))
      out.rm = { scenes, final }
      check(final[0]?.every(s => s.opacity === '1' && s.display !== 'none') && final[1]?.slice(0, 2).every(s => s.opacity === '1' && s.display !== 'none') && final[1]?.[2]?.display === 'none', `reduced-motion final frames ${JSON.stringify(final)}`)
      check(scenes.every(s => s.running === 0), `reduced-motion scene animations ${JSON.stringify(scenes)}`)
    }
    for (const [index, kind] of ['official', 'manual'].entries()) {
      const trigger = page.locator(`${SECTION} ${CARD}`).nth(index).getByRole('button', { name: /^Lihat Contoh WhatsApp (Official|Manual)$/ })
      const label = `Contoh pesan WhatsApp ${kind === 'official' ? 'Official' : 'Manual'}`
      await trigger.click()
      const dialog = page.getByRole('dialog', { name: label, exact: true })
      await dialog.waitFor({ state: 'visible' })
      const focused = await dialog.evaluate(el => el.contains(document.activeElement))
      check(focused, `${kind} rm=${rm}: opening focus outside dialog`)
      await page.keyboard.press('Shift+Tab')
      check(await dialog.evaluate(el => el.contains(document.activeElement) || document.activeElement === document.body), `${kind} rm=${rm}: background control focused backward`)
      await page.keyboard.press('Tab')
      check(await dialog.evaluate(el => el.contains(document.activeElement) || document.activeElement === document.body), `${kind} rm=${rm}: background control focused forward`)
      if (kind === 'official') {
        await page.waitForFunction(selector => {
          const el = document.querySelector(`dialog[open] ${selector}`)
          if (!el) return false
          let node = el
          while (node && node.tagName !== 'DIALOG') {
            const style = getComputedStyle(node)
            if (Number(style.opacity) < 0.99 || style.visibility === 'hidden' || style.display === 'none') return false
            node = node.parentElement
          }
          return el.getBoundingClientRect().height > 0
        }, REPLY, { timeout: rm ? 250 : 5000 })
      }
      if (rm) check(await dialog.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length) === 0, `${kind}: reduced-motion dialog animations`)
      const events = await page.evaluate(() => window.__events.filter(e => e.name === 'wa_example_view'))
      check(events.length === index * 2 + 1 && events.at(-1)?.params?.kind === kind, `${kind}: event once/open ${JSON.stringify(events)}`)
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      check(await trigger.evaluate(el => el === document.activeElement), `${kind}: Escape did not restore trigger focus`)
      await trigger.click()
      await dialog.waitFor({ state: 'visible' })
      const box = await dialog.boundingBox()
      await page.mouse.click(Math.max(1, box.x - 5), Math.max(1, box.y - 5))
      await dialog.waitFor({ state: 'hidden' })
      check(await trigger.evaluate(el => el === document.activeElement), `${kind}: backdrop did not restore focus`)
      const reopened = await page.evaluate(() => window.__events.filter(e => e.name === 'wa_example_view'))
      check(reopened.length === (index + 1) * 2 && reopened.at(-1)?.params?.kind === kind, `${kind}: reopen event ${JSON.stringify(reopened)}`)
      out.modals.push({ kind, rm, focused, events: reopened.length })
    }
    await page.close()
  }
  for (const [w, h] of WIDTHS) {
    const page = await open({ w, h, rm: true })
    await enter(page)
    const r = await page.locator(SECTION).evaluate((sec, { CARD, ROW, SCENE }) => {
      const cards = [...sec.querySelectorAll(CARD)].map(el => el.getBoundingClientRect())
      const clipped = [...sec.querySelectorAll(`${ROW}, h2, h3`)].filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(el => el.textContent.trim())
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        columns: new Set(cards.map(rect => Math.round(rect.left))).size,
        clipped,
        buttons: [...sec.querySelectorAll('button')].filter(el => el.getClientRects().length).map(el => ({ w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height })),
        scenes: [...sec.querySelectorAll(SCENE)].map(el => {
          const box = el.getBoundingClientRect()
          const parts = [...el.querySelectorAll('.bkw-sender, .bkw-paths, .bkw-recipients, .bkw-recipient, .bkw-delivered')].filter(p => p.getClientRects().length).map(p => p.getBoundingClientRect())
          return { width: box.width, fits: box.left >= 0 && box.right <= innerWidth + 1 && parts.every(p => p.left >= box.left - 1 && p.right <= box.right + 1 && p.top >= box.top - 1 && p.bottom <= box.bottom + 1), overflow: el.scrollWidth - el.clientWidth }
        }),
      }
    }, { CARD, ROW, SCENE })
    out.widths.push({ w, ...r })
    check(r.overflow <= 0, `${w}: page overflow ${r.overflow}`)
    check(r.columns === (w >= 900 ? 2 : 1), `${w}: ${r.columns} columns`)
    check(!r.clipped.length, `${w}: clipped text ${r.clipped}`)
    check(r.buttons.every(b => b.w >= 44 && b.h >= 44), `${w}: small buttons ${JSON.stringify(r.buttons)}`)
    check(r.scenes.length === 2 && r.scenes.every(s => s.fits && s.overflow <= 1), `${w}: scene bounds ${JSON.stringify(r.scenes)}`)
    if (w === 390 || w === 320) {
      for (const index of [0, 1]) {
        await page.locator(`${SECTION} ${CARD}`).nth(index).getByRole('button', { name: /^Lihat Contoh WhatsApp (Official|Manual)$/ }).click()
        const dialog = page.locator('dialog[open]')
        const m = await dialog.evaluate(el => {
          const r = el.getBoundingClientRect()
          return { fits: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1, overflow: el.scrollWidth - el.clientWidth, buttons: [...el.querySelectorAll('button')].map(b => ({ w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height })) }
        })
        check(m.fits && m.overflow <= 1, `${w} modal ${index}: fit ${JSON.stringify(m)}`)
        check(m.buttons.every(b => b.w >= 44 && b.h >= 44), `${w} modal ${index}: small button ${JSON.stringify(m.buttons)}`)
        await page.keyboard.press('Escape')
      }
    }
    await page.close()
  }
  return out
}
