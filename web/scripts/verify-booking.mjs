// Booking slot popup (/) + /booking page checks. Imported by verify.mjs; pushes into its failures/errors.
const WIDTHS = [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]
const WA = /^https:\/\/wa\.me\//

export async function verifyBooking({ browser, URL, failures, errors }) {
  const out = { popup: {}, states: {}, defer: {}, cta: null, rm: null, popupWidths: [], pageWidths: [], feed: null, countdown: null, form: {} }
  const fail = msg => failures.push(`booking: ${msg}`)

  const open = async (path, { w = 1440, h = 900, rm = false } = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: rm ? 'reduce' : 'no-preference' })
    page.on('pageerror', e => errors.push(`booking ${path}: ${e.message}`))
    page.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('/favicon.ico')) errors.push(`booking ${path} console: ${m.text()}`) })
    await page.addInitScript(() => {
      window.__events = []
      window.gtag = (cmd, name, params) => window.__events.push({ via: 'gtag', name, params })
      window.fbq = (cmd, name, params) => window.__events.push({ via: 'fbq', name, params })
    })
    await page.route(WA, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>stub wa</title>' }))
    await page.goto(`${URL}${path}`)
    await page.waitForSelector('.site-footer')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    return page
  }
  const events = (page, name) => page.evaluate(n => window.__events.filter(e => e.via === 'gtag' && e.name === n), name)
  const scrollTo = (page, ratio) => page.evaluate(r => { window.scrollTo(0, Math.ceil((document.documentElement.scrollHeight - innerHeight) * r)) }, ratio)
  const isOpen = page => page.evaluate(() => !!document.querySelector('dialog.bk-pop')?.open)
  const settle = page => page.waitForTimeout(450)

  // 1. Trigger threshold, once per load, focus + trap, Esc.
  {
    const page = await open('/')
    const at0 = await isOpen(page)
    await scrollTo(page, 0.2); await settle(page)
    const at20 = await isOpen(page)
    await scrollTo(page, 0.32); await settle(page)
    const at32 = await isOpen(page)
    const focus = await page.evaluate(() => document.activeElement?.classList.contains('bk-pop'))
    const views = (await events(page, 'promo_popup_view')).length
    let trapOk = true
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab')
      if (!(await page.evaluate(() => !!document.activeElement?.closest('dialog.bk-pop')))) trapOk = false
    }
    const locked = await page.evaluate(() => document.documentElement.classList.contains('bk-pop-open'))
    await page.keyboard.press('Escape'); await settle(page)
    const afterEsc = await page.evaluate(() => ({ open: document.querySelector('dialog.bk-pop').open, locked: document.documentElement.classList.contains('bk-pop-open') }))
    await scrollTo(page, 0); await settle(page); await scrollTo(page, 0.5); await settle(page)
    const again = await isOpen(page)
    out.popup = { at0, at20, at32, focus, views, trapOk, locked, afterEsc, again }
    if (at0 || at20) fail('popup opened before 30%')
    if (!at32) fail('popup did not open at 32%')
    if (!focus) fail('dialog container not focused on open')
    if (views !== 1) fail(`promo_popup_view ${views}`)
    if (!trapOk) fail('focus escaped the dialog')
    if (!locked || afterEsc.open || afterEsc.locked) fail(`lock/Esc ${JSON.stringify({ locked, afterEsc })}`)
    if (again) fail('popup reopened on the same load')
    await page.close()
  }

  // 2. Close via X / Nanti saja / backdrop; focus returns to the previously focused element.
  for (const how of ['x', 'later', 'backdrop']) {
    const page = await open('/')
    await page.evaluate(() => document.querySelector('.site-header a[href="/"], .site-header a')?.focus({ preventScroll: true }))
    const before = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))
    await scrollTo(page, 0.4); await settle(page)
    if (how === 'x') await page.click('.bk-pop-x')
    if (how === 'later') await page.click('.bk-pop-later')
    if (how === 'backdrop') await page.mouse.click(8, 8)
    await settle(page)
    const st = await page.evaluate(() => ({ open: document.querySelector('dialog.bk-pop').open, active: document.activeElement?.outerHTML.slice(0, 80) }))
    out.popup[how] = { before, ...st }
    if (st.open) fail(`close via ${how} failed`)
    if (st.active !== before) fail(`focus not returned after ${how}: ${st.active}`)
    await page.close()
  }

  // 3. Schedule / quota states.
  for (const mode of ['off', 'before', 'after', 'unset', 'full', 'low']) {
    const page = await open(`/?bookingPopup=${mode}`)
    await scrollTo(page, 0.5); await settle(page)
    const st = await page.evaluate(() => {
      const d = document.querySelector('dialog.bk-pop')
      return d ? { open: d.open, title: d.querySelector('.bk-pop-title').textContent, quota: d.querySelector('.bk-quota')?.dataset.quota ?? null, note: !!d.querySelector('.bk-note'), low: !!d.querySelector('.bk-remaining.is-low'), text: d.textContent } : { open: false, rendered: false }
    })
    out.states[mode] = { open: st.open, title: st.title, quota: st.quota, note: st.note, low: st.low }
    if (['off', 'before', 'after'].includes(mode) && st.open) fail(`popup open in ${mode}`)
    if (mode === 'unset' && (!st.open || st.quota || st.note || st.title !== 'Booking Dulu Aja')) fail(`unset state ${JSON.stringify(out.states[mode])}`)
    if (mode === 'full' && (!st.open || st.quota !== 'full' || !/penuh/.test(st.title) || /diamankan/i.test(st.text))) fail(`full state ${JSON.stringify(out.states[mode])}`)
    if (mode === 'low' && (!st.open || st.quota !== 'low' || !st.low)) fail(`low state ${JSON.stringify(out.states[mode])}`)
    await page.close()
  }

  // 4. Deferral: typing in a field, another dialog, #form-lead on screen.
  {
    const page = await open('/')
    await page.evaluate(() => document.getElementById('lf-name').focus({ preventScroll: true }))
    await scrollTo(page, 0.35); await settle(page)
    const whileTyping = await isOpen(page)
    await page.evaluate(() => document.activeElement.blur()); await settle(page)
    const afterBlur = await isOpen(page)
    out.defer.typing = { whileTyping, afterBlur }
    if (whileTyping || !afterBlur) fail(`typing defer ${JSON.stringify(out.defer.typing)}`)
    await page.close()
  }
  {
    const page = await open('/')
    await page.evaluate(() => { const d = document.createElement('dialog'); d.id = 'other-dlg'; d.textContent = 'x'; document.body.append(d); d.showModal() })
    await scrollTo(page, 0.35); await settle(page)
    const withOther = await isOpen(page)
    await page.evaluate(() => document.getElementById('other-dlg').close()); await settle(page)
    const afterOther = await isOpen(page)
    out.defer.dialog = { withOther, afterOther }
    if (withOther || !afterOther) fail(`dialog defer ${JSON.stringify(out.defer.dialog)}`)
    await page.close()
  }
  {
    const page = await open('/')
    await page.evaluate(() => document.getElementById('form-lead').scrollIntoView())
    await settle(page)
    const atForm = await isOpen(page)
    await scrollTo(page, 0.4); await settle(page)
    const away = await isOpen(page)
    out.defer.form = { atForm, away }
    if (atForm || !away) fail(`form-lead defer ${JSON.stringify(out.defer.form)}`)
    await page.close()
  }

  // 5. CTA -> /booking, heading focus, events, scroll unlocked.
  {
    const page = await open('/')
    await scrollTo(page, 0.4); await settle(page)
    await page.click('.bk-pop-cta')
    await page.waitForURL(`${URL}/booking`)
    await settle(page)
    out.cta = await page.evaluate(() => ({
      path: location.pathname, active: document.activeElement?.id, locked: document.documentElement.classList.contains('bk-pop-open'), scrollY: Math.round(scrollY),
    }))
    out.cta.ctaEvents = (await events(page, 'promo_popup_cta_click')).length
    out.cta.pageViews = (await events(page, 'booking_page_view')).length
    if (out.cta.path !== '/booking' || out.cta.active !== 'bk-title' || out.cta.locked || out.cta.ctaEvents !== 1 || out.cta.pageViews < 1 || out.cta.scrollY > 2) fail(`cta ${JSON.stringify(out.cta)}`)
    await page.close()
  }

  // 6. Reduced motion: no animations in the popup, final number immediately.
  {
    const page = await open('/', { rm: true })
    await scrollTo(page, 0.4); await page.waitForTimeout(120)
    out.rm = await page.evaluate(() => ({
      open: document.querySelector('dialog.bk-pop').open,
      anims: document.getAnimations().filter(a => a.effect?.target?.closest?.('.bk-pop')).length,
      num: document.querySelector('.bk-quota-num b')?.textContent,
      want: document.querySelector('.bk-remaining')?.textContent.match(/\d+/)?.[0],
    }))
    if (!out.rm.open || out.rm.anims || out.rm.num !== out.rm.want) fail(`popup RM ${JSON.stringify(out.rm)}`)
    await page.close()
  }

  // 7. Popup fit: inside the viewport, CTA fully visible without scrolling, no clipping.
  for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [360, 640], [320, 640]]) {
    for (const mode of ['', '?bookingPopup=full']) {
      const page = await open(`/${mode}`, { w, h })
      await scrollTo(page, 0.4); await page.waitForTimeout(900)
      const fit = await page.evaluate(() => {
        const d = document.querySelector('dialog.bk-pop'), r = el => el.getBoundingClientRect()
        const dr = r(d), cta = r(d.querySelector('.bk-pop-cta')), later = r(d.querySelector('.bk-pop-later'))
        const clipped = [...d.querySelectorAll('.bk-pop-title, .bk-pills li, .bk-checks li, .bk-quota-top strong, .bk-note span, .bk-pop-cta')].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName)
        return { open: d.open, top: Math.round(dr.top), bottom: Math.round(dr.bottom), left: Math.round(dr.left), right: Math.round(dr.right), ctaBottom: Math.round(cta.bottom), laterBottom: Math.round(later.bottom), scroll: d.scrollHeight - d.clientHeight, docOverflow: document.documentElement.scrollWidth - innerWidth, clipped }
      })
      out.popupWidths.push({ w, h, mode: mode || 'normal', ...fit })
      if (!fit.open || fit.top < 0 || fit.bottom > h || fit.left < 0 || fit.right > w) fail(`popup ${w}x${h}${mode} outside viewport ${JSON.stringify(fit)}`)
      if (fit.scroll > 1 || fit.ctaBottom > h || fit.laterBottom > h) fail(`popup ${w}x${h}${mode} CTA not visible without scrolling ${JSON.stringify(fit)}`)
      if (fit.clipped.length || fit.docOverflow > 0) fail(`popup ${w}x${h}${mode} clipped ${JSON.stringify(fit)}`)
      await page.close()
    }
  }

  // 8. /booking layout at 9 widths.
  {
    const page = await open('/booking')
    for (const [w, h] of WIDTHS) {
      await page.setViewportSize({ width: w, height: h })
      await page.waitForTimeout(200)
      const lay = await page.evaluate(() => {
        const q = s => document.querySelector(s), r = el => el.getBoundingClientRect()
        const head = r(q('.bk-head')), info = r(q('.bk-info')), form = r(q('.bk-form-col')), feed = r(q('.bk-feed-col'))
        const outside = [...document.querySelectorAll('.bk-page *')].filter(el => { const b = r(el); return b.width && (b.left < -0.5 || b.right > innerWidth + 0.5) && !el.closest('.bk-feed-track') }).map(el => el.className || el.tagName).slice(0, 5)
        const clipped = [...document.querySelectorAll('.bk-head h1, .bk-lead, .lf-label, .bk-tile b, .bk-tile small, .bk-count-title, .bk-quota-top strong, .bk-submit, .bk-feed-title, .bk-feed-name strong')].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName)
        return { w: innerWidth, docOverflow: document.documentElement.scrollWidth - innerWidth, sticky: getComputedStyle(q('.bk-form-col')).position, head, info, form, feed, outside, clipped, footers: document.querySelectorAll('.site-footer').length }
      })
      const row = { w, docOverflow: lay.docOverflow, sticky: lay.sticky, outside: lay.outside, clipped: lay.clipped, footers: lay.footers }
      if (w >= 900) {
        row.twoCol = lay.form.left >= lay.head.right - 1 && Math.abs(lay.form.top - lay.head.top) < 40
        if (!row.twoCol || lay.sticky !== 'sticky') fail(`/booking ${w}: desktop layout ${JSON.stringify({ twoCol: row.twoCol, sticky: lay.sticky })}`)
      } else {
        row.order = lay.head.bottom <= lay.info.top + 1 && lay.info.bottom <= lay.form.top + 1 && lay.form.bottom <= lay.feed.top + 1
        if (!row.order) fail(`/booking ${w}: mobile order head->info->form->feed broken`)
      }
      out.pageWidths.push(row)
      if (lay.docOverflow > 0 || lay.outside.length || lay.clipped.length) fail(`/booking ${w}: overflow/clip ${JSON.stringify(row)}`)
      if (lay.footers !== 1) fail(`/booking ${w}: footers ${lay.footers}`)
    }
    // Countdown format.
    out.countdown = await page.evaluate(() => ({
      tiles: [...document.querySelectorAll('.bk-tile b')].map(b => b.textContent),
      labels: [...document.querySelectorAll('.bk-tile small')].map(s => s.textContent),
      end: document.querySelector('.bk-count-end')?.textContent,
    }))
    const cd = out.countdown
    if (cd.tiles.length !== 4 || !cd.tiles.every(t => /^\d{2,}$/.test(t)) || cd.labels.join() !== 'hari,jam,menit,detik' || !/WIB$/.test(cd.end || '')) fail(`countdown ${JSON.stringify(cd)}`)
    // Feed: rolling, pause button, hover pause.
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.locator('.bk-feed').scrollIntoViewIfNeeded(); await page.waitForTimeout(300)
    const playState = () => page.evaluate(() => getComputedStyle(document.querySelector('.bk-feed-track')).animationPlayState)
    const f = { rolling: await page.evaluate(() => document.querySelector('.bk-feed').classList.contains('is-rolling')), running: await playState() }
    await page.click('.bk-feed-pause'); f.paused = await playState(); f.pressed = await page.getAttribute('.bk-feed-pause', 'aria-pressed')
    await page.click('.bk-feed-pause'); await page.mouse.move(0, 0); f.resumed = await playState()
    await page.hover('.bk-feed-window'); f.hover = await playState()
    await page.mouse.move(0, 0)
    f.items = await page.evaluate(() => [...document.querySelectorAll('.bk-feed-list:not([aria-hidden]) .bk-feed-item')].map(li => ({ name: li.querySelector('strong').textContent, meta: [...li.querySelectorAll('.bk-feed-meta')].map(m => m.textContent) })))
    out.feed = f
    if (!f.rolling || f.running !== 'running' || f.paused !== 'paused' || f.pressed !== 'true' || f.resumed !== 'running' || f.hover !== 'paused') fail(`feed motion ${JSON.stringify(f)}`)
    if (!f.items.length || !f.items.every(i => i.meta.length === 2 && /WIB$/.test(i.meta[1]))) fail('feed items missing event date / booking time')
    await page.close()
  }
  {
    const page = await open('/booking?bookingEnd=none')
    const count = await page.evaluate(() => !!document.querySelector('.bk-count'))
    out.countdown.noEnd = count
    if (count) fail('countdown rendered without an end date')
    await page.close()
  }
  {
    const page = await open('/booking', { rm: true })
    const rm = await page.evaluate(() => ({ anim: getComputedStyle(document.querySelector('.bk-feed-track')).animationName, copyHidden: getComputedStyle(document.querySelector('.bk-feed-list[aria-hidden]')).display === 'none' }))
    out.feed.rm = rm
    if (rm.anim !== 'none' || !rm.copyHidden) fail(`feed RM ${JSON.stringify(rm)}`)
    await page.close()
  }

  // 9. Form: validation, phone, success + WhatsApp redirect, failure, honeypot.
  {
    const page = await open('/booking', { w: 390, h: 844 })
    await page.click('.bk-submit'); await page.waitForTimeout(150)
    out.form.empty = await page.evaluate(() => ({ errs: [...document.querySelectorAll('.bk-form .lf-err')].map(e => e.id), links: [...document.querySelectorAll('.bk-form .lf-summary a')].map(a => a.textContent), active: document.activeElement?.id }))
    if (out.form.empty.errs.join() !== 'bk-name-err,bk-whatsapp-err' || out.form.empty.active !== 'bk-name') fail(`empty submit ${JSON.stringify(out.form.empty)}`)
    out.form.phone = []
    for (const [raw, wantValue, wantErr] of [['0812 3456 7890', '081234567890', false], ['+62 812-3456-7890', '081234567890', false], ['81234567890', null, true], ['0812', null, true]]) {
      await page.fill('#bk-whatsapp', raw); await page.locator('#bk-whatsapp').blur(); await page.waitForTimeout(60)
      const st = await page.evaluate(() => ({ value: document.getElementById('bk-whatsapp').value, err: !!document.getElementById('bk-whatsapp-err'), note: document.getElementById('bk-whatsapp-note')?.textContent ?? '' }))
      out.form.phone.push({ raw, ...st })
      if (st.err !== wantErr || (wantValue && st.value !== wantValue)) fail(`phone ${raw}: ${JSON.stringify(st)}`)
    }
    await page.fill('#bk-eventDate', '2020-01-01'); await page.locator('#bk-eventDate').blur(); await page.waitForTimeout(60)
    out.form.pastDate = await page.evaluate(() => !!document.getElementById('bk-eventDate-err'))
    if (!out.form.pastDate) fail('past date accepted')
    await page.fill('#bk-eventDate', ''); await page.locator('#bk-eventDate').blur()
    await page.close()
  }
  {
    const page = await open('/booking')
    await page.waitForFunction(() => document.querySelectorAll('#bk-theme option').length > 1)
    await page.fill('#bk-name', 'Raka & Nisa')
    await page.fill('#bk-whatsapp', '+62 812-3456-7890')
    const theme = await page.evaluate(() => {
      const opt = document.querySelectorAll('#bk-theme option')[1]
      return { value: opt.value, label: `${opt.textContent} (${opt.parentElement.label})` }
    })
    await page.selectOption('#bk-theme', theme.value)
    const want = 'https://wa.me/6285924540663?text=' + encodeURIComponent(['Halo Diamengundang, saya ingin booking slot undangan.', 'Nama: Raka & Nisa', 'Tanggal acara: Belum ditentukan', `Tema: ${theme.label}`].join('\n'))
    const navP = page.waitForURL(WA, { timeout: 6000 }).then(() => Date.now()).catch(() => 0)
    const t0 = Date.now()
    await page.click('.bk-submit')
    await page.waitForSelector('.bk-done', { timeout: 3000 })
    const done = await page.evaluate(() => ({ msg: document.querySelector('.bk-done .lf-done-msg').textContent, href: document.querySelector('.bk-wa-btn').getAttribute('href'), active: document.activeElement?.classList.contains('bk-done') }))
    const evStart = await events(page, 'lead_form_start'), evSubmit = await events(page, 'lead_form_submit')
    const navAt = await navP
    const all = await page.evaluate(() => window.__events).catch(() => [])
    out.form.success = { done, navMs: navAt ? navAt - t0 : 0, url: page.url(), start: evStart.map(e => e.params), submit: evSubmit.map(e => e.params) }
    const pii = JSON.stringify(out.form.success.start.concat(out.form.success.submit)).match(/Raka|0812|812345/)
    if (done.href !== want) fail(`wa href mismatch: ${done.href}`)
    if (!done.active || !/Mengarahkan ke WhatsApp/.test(done.msg)) fail(`success state ${JSON.stringify(done)}`)
    if (!navAt || page.url() !== want) fail(`no auto redirect to WhatsApp (url ${page.url()})`)
    if (navAt && navAt - t0 < 1200) fail(`redirect too early ${navAt - t0}ms`)
    if (decodeURIComponent(want).match(/0812|812345/)) fail('visitor phone in WhatsApp message')
    if (evStart.length !== 1 || evStart[0].params.form !== 'booking' || evSubmit.length !== 1 || evSubmit[0].params.form !== 'booking' || pii) fail(`form analytics ${JSON.stringify({ start: out.form.success.start, submit: out.form.success.submit, all: all.length })}`)
    await page.close()
  }
  {
    const page = await open('/booking?leadFail=1')
    await page.fill('#bk-name', 'Raka & Nisa')
    await page.fill('#bk-whatsapp', '081234567890')
    await page.click('.bk-submit')
    await page.waitForSelector('.bk-banner', { timeout: 3000 })
    await page.waitForTimeout(1600)
    out.form.failure = await page.evaluate(() => ({
      path: location.pathname, link: document.querySelector('.bk-wa-link')?.getAttribute('href') ?? '', name: document.getElementById('bk-name').value, wa: document.getElementById('bk-whatsapp').value,
      active: document.activeElement?.classList.contains('bk-banner'), submits: window.__events.filter(e => e.name === 'lead_form_submit').length,
    }))
    const fl = out.form.failure
    if (fl.path !== '/booking' || !/^https:\/\/wa\.me\/6285924540663\?text=/.test(fl.link) || fl.name !== 'Raka & Nisa' || fl.wa !== '081234567890' || !fl.active || fl.submits) fail(`failure path ${JSON.stringify(fl)}`)
    await page.close()
  }
  {
    const page = await open('/booking')
    await page.fill('#bk-name', 'Bot')
    await page.fill('#bk-whatsapp', '081234567890')
    await page.locator('#bk-website').fill('spam', { force: true })
    await page.click('.bk-submit')
    await page.waitForTimeout(2000)
    out.form.honeypot = await page.evaluate(() => ({ path: location.pathname, done: !!document.querySelector('.bk-done'), submits: window.__events.filter(e => e.name === 'lead_form_submit' || e.name === 'whatsapp_redirect').length }))
    if (out.form.honeypot.path !== '/booking' || !out.form.honeypot.done || out.form.honeypot.submits) fail(`honeypot ${JSON.stringify(out.form.honeypot)}`)
    await page.close()
  }
  return out
}
