// End-to-end check against the real Laravel API (../api), not the mock.
// Needs: `php artisan serve --host 127.0.0.1 --port 8020` + `php artisan queue:work --tries=1` in api/ (local .env, seeded),
//        `npm run dev:api -- --host 127.0.0.1` in admin/ (5176) and in web/ (5177).
// Uses the local seeded admin (admin@diamengundang.id / admin12345, APP_ENV=local only). Creates one lead and deletes it again.
import { chromium } from '@playwright/test'

const WEB = 'http://127.0.0.1:5177'
const ADMIN = 'http://127.0.0.1:5176'
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const name = `Uji E2E ${Date.now().toString(36)}`

const browser = await chromium.launch({ channel: 'msedge' })
try {
  // 1. Public lead form → POST /api/leads
  const site = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await site.addInitScript(() => { window.__DM_BOOKING_POPUP__ = 'off' })
  const posted = site.waitForResponse(r => r.url() === 'http://127.0.0.1:8020/api/leads' && r.request().method() === 'POST')
  await site.goto(`${WEB}/#form-lead`)
  await site.locator('#lf-name').fill(name)
  await site.locator('#lf-whatsapp').fill('0812 0000 1111')
  const d = new Date(Date.now() + 40 * 864e5)
  await site.locator('#lf-eventDate').fill(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  await site.locator('#lf-city').fill('Bandung')
  await site.locator('#lf-source').selectOption('lainnya')
  await site.locator('#lf-sourceOther').fill('Pameran')
  await site.locator('#form-lead button[type="submit"]').click()
  const res = await posted
  check(res.status() === 201, `lead POST status ${res.status()}`)
  await site.getByText('Data berhasil dikirim.').waitFor({ timeout: 15000 })
  await site.close()

  // 2. Admin login via Sanctum cookie session
  const admin = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await admin.goto(`${ADMIN}/login`)
  check(await admin.getByText('Mode dev, data tiruan.').count() === 0, 'admin should not be in mock mode')
  await admin.getByLabel('Email').fill('admin@diamengundang.id')
  await admin.getByLabel('Password', { exact: true }).fill('salah-password')
  await admin.getByRole('button', { name: 'Masuk' }).click()
  await admin.getByText('Email atau password salah.').waitFor()
  await admin.getByLabel('Password', { exact: true }).fill('admin12345')
  await admin.getByRole('button', { name: 'Masuk' }).click()
  await admin.waitForURL(u => u.pathname === '/dashboard')

  // 3. Lead arrives; no StarSender key locally → honest "Gagal kirim" with the server's reason
  let status = ''
  for (let i = 0; i < 20 && status !== 'gagal_kirim'; i++) {
    const r = await admin.evaluate(async q => (await fetch(`http://127.0.0.1:8020/api/admin/leads?q=${encodeURIComponent(q)}`, { credentials: 'include', headers: { Accept: 'application/json' } })).json(), name)
    status = r.items?.[0]?.status ?? ''
    if (status !== 'gagal_kirim') await admin.waitForTimeout(500)
  }
  check(status === 'gagal_kirim', `queued send result ${status}`)
  await admin.goto(`${ADMIN}/leads?q=${encodeURIComponent(name)}`)
  await admin.getByRole('link', { name }).first().click()
  await admin.locator('main h1', { hasText: name }).waitFor()
  const text = await admin.locator('main').textContent()
  check(text.includes('Lainnya: Pameran') && text.includes('0812-0000-1111') && text.includes('STARSENDER_API_KEY belum diatur'), `detail ${text.slice(0, 300)}`)

  // 4. Manual status, then resend (fails again without a key, logged as attempt 2)
  await admin.getByRole('button', { name: 'Dihubungi', exact: true }).click()
  await admin.locator('button[aria-pressed="true"]', { hasText: 'Dihubungi' }).waitFor()
  await admin.getByRole('button', { name: 'Kirim ulang' }).click()
  await admin.getByText('Kirim ulang ke-1').first().waitFor()

  // 5. Settings come from the API
  await admin.evaluate(() => { history.pushState({}, '', '/settings'); dispatchEvent(new PopStateEvent('popstate')) })
  await admin.getByText('Disimpan di server').waitFor()
  check(/^08\d{8,12}$/.test(await admin.getByLabel('Nomor penerima lead').inputValue()), 'settings loaded from API')

  // 6. Stage 2: theme with a real 10:13 cover → public bundle → delete; seeded packages/FAQ/footer/pages from the API
  // no-store: /api/site/content is cacheable for 60 s by design
  const apiGet = path => admin.evaluate(async p => (await fetch(`http://127.0.0.1:8020${p}`, { credentials: 'include', cache: 'no-store', headers: { Accept: 'application/json' } })).json(), path)
  const themeName = `Tema Uji ${Date.now().toString(36)}`
  await admin.evaluate(() => { history.pushState({}, '', '/themes/new'); dispatchEvent(new PopStateEvent('popstate')) })
  await admin.getByRole('button', { name: 'Simpan tema' }).waitFor()
  await admin.getByLabel('Nama tema').fill(themeName)
  await admin.getByLabel(/^Exclusive/).check()
  await admin.getByLabel('Deskripsi').fill('Tema uji otomatis, dihapus lagi setelah tes.')
  await admin.getByRole('button', { name: 'Tambah fitur RSVP tamu online' }).click()
  await admin.getByLabel('Harga normal').fill('500000')
  await admin.getByLabel(/^Harga diskon/).fill('400000')
  await admin.getByLabel('URL checkout').fill('https://app.diamengundang.id/checkout/tema-uji/')
  const square = await admin.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 800, height: 800 }); return c.toDataURL('image/png').split(',')[1] })
  await admin.locator('input[type="file"]').setInputFiles({ name: 'square.png', mimeType: 'image/png', buffer: Buffer.from(square, 'base64') })
  await admin.getByRole('button', { name: 'Simpan tema' }).click()
  await admin.getByText('Rasio cover harus 10:13').first().waitFor()
  const cover = await admin.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 1000, height: 1300 }); const g = c.getContext('2d'); g.fillStyle = '#E6ECE2'; g.fillRect(0, 0, 1000, 1300); return c.toDataURL('image/png').split(',')[1] })
  await admin.locator('input[type="file"]').setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: Buffer.from(cover, 'base64') })
  await admin.getByRole('button', { name: 'Simpan tema' }).click()
  await admin.getByText(`Tema ${themeName} ditambahkan di urutan terakhir.`).waitFor()
  const bundle = await apiGet('/api/site/content')
  const pub = bundle.themes.find(t => t.name === themeName)
  check(pub && pub.discountPrice === 400000 && pub.features.includes('RSVP tamu online') && pub.cover, `public theme ${JSON.stringify(pub)}`)
  if (pub?.cover) check((await admin.request.get(pub.cover)).ok(), 'cover file served')
  check(bundle.packages.tanpa.length >= 1 && bundle.faqs.landing.length === 9 && bundle.pages.bukutamu.heroHighlight === 'tanpa antre', 'bundle seeds')
  await admin.getByRole('link', { name: `Edit ${themeName}` }).click()
  await admin.getByRole('button', { name: 'Hapus tema' }).first().click()
  await admin.getByRole('alertdialog').getByRole('button', { name: 'Hapus tema' }).click()
  await admin.getByText(`Tema ${themeName} dihapus.`).waitFor()
  check(!(await apiGet('/api/admin/themes')).some(t => t.name === themeName), 'theme deleted')

  for (const [path, text] of [['/guestbook-packages', 'Gold'], ['/content/faq', 'Berapa lama undangan selesai dibuat?'], ['/content/features', 'RSVP & Ucapan']]) {
    await admin.evaluate(p => { history.pushState({}, '', p); dispatchEvent(new PopStateEvent('popstate')) }, path)
    await admin.getByText(text, { exact: true }).first().waitFor()
  }
  await admin.evaluate(() => { history.pushState({}, '', '/content/footer'); dispatchEvent(new PopStateEvent('popstate')) })
  const tagline = admin.getByLabel('Tagline')
  await tagline.waitFor()
  const before = await tagline.inputValue()
  await tagline.fill(`${before} (uji)`)
  await admin.getByRole('button', { name: 'Simpan footer' }).click()
  await admin.getByText('Footer disimpan.').waitFor()
  check((await apiGet('/api/site/content')).footer.tagline === `${before} (uji)`, 'footer saved to API')
  await tagline.fill(before)
  await admin.getByRole('button', { name: 'Simpan footer' }).click()
  let restored = false
  for (let i = 0; i < 20 && !restored; i++) {
    restored = (await apiGet('/api/admin/footer')).tagline === before
    if (!restored) await admin.waitForTimeout(300)
  }
  check(restored, 'footer restored')
  await admin.evaluate(() => { history.pushState({}, '', '/content/pages/bukutamu'); dispatchEvent(new PopStateEvent('popstate')) })
  check(await admin.getByLabel('Judul baris 1').inputValue() === 'Bukutamu digital,', 'product page from API')

  // 6b. Stage 3: announcement + /booking feed consent round trip, and the site rendering CMS data.
  // Each site visit uses a fresh context, because the bundle is HTTP-cacheable for 60 s.
  const sitePage = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await ctx.addInitScript(() => { window.__DM_BOOKING_POPUP__ = 'off' })
    await ctx.route('https://wa.me/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa stub</p>' }))
    const page = await ctx.newPage()
    return { ctx, page }
  }
  const annText = `Promo uji ${Date.now().toString(36)}`
  await admin.evaluate(() => { history.pushState({}, '', '/promotions/announcement'); dispatchEvent(new PopStateEvent('popstate')) })
  await admin.getByLabel('Teks promo').waitFor()
  const annBefore = await apiGet('/api/admin/announcement')
  await admin.locator('label', { hasText: 'Bar tampil selama jadwal berjalan.' }).getByRole('switch').check()
  await admin.getByLabel('Teks promo').fill(annText)
  await admin.getByRole('button', { name: 'Simpan', exact: true }).click()
  await admin.getByText('Announcement bar disimpan.').waitFor()
  const dash = await apiGet('/api/admin/dashboard')
  check(dash.promos.announcement?.text === annText && dash.stats.activePromos >= 1, `dashboard promo ${JSON.stringify(dash.promos)}`)

  const settings = (await apiGet('/api/site/content')).settings
  const waDigits = settings.siteWhatsapp.replace(/\D/g, '').replace(/^0/, '62')
  {
    const { ctx, page } = await sitePage()
    await page.goto(`${WEB}/`)
    await page.locator('.announcement', { hasText: annText }).waitFor({ timeout: 10000 })
    await page.goto(`${WEB}/tema`)
    const cd = await page.locator('.cd-btn').getAttribute('href')
    check(cd?.startsWith(`https://wa.me/${waDigits}?`), `custom design wa ${cd}`)
    await page.goto(`${WEB}/bukutamu`)
    await page.locator('#harga').waitFor({ timeout: 10000 })
    check(await page.locator('.bkp-note').count() === 0, 'CMS pricing shows no "Contoh" note')
    await ctx.close()
  }

  const bookName = `Booking Uji ${Date.now().toString(36)}`
  {
    const { ctx, page } = await sitePage()
    await page.goto(`${WEB}/booking`)
    await page.fill('#bk-name', bookName)
    await page.fill('#bk-whatsapp', '081200002222')
    const posted = page.waitForResponse(r => r.url() === 'http://127.0.0.1:8020/api/leads' && r.request().method() === 'POST')
    await page.click('.bk-submit')
    check((await posted).status() === 201, 'booking lead POST')
    await page.waitForURL(u => u.hostname === 'wa.me', { timeout: 10000 })
    check(page.url().startsWith(`https://wa.me/${waDigits}?`), `booking redirect ${page.url()}`)
    await ctx.close()
  }
  const feedItem = (await apiGet('/api/admin/booking/feed')).find(f => f.name === bookName)
  check(feedItem && feedItem.consent === false && feedItem.source === 'form', `form feed entry ${JSON.stringify(feedItem)}`)
  check(!(await apiGet('/api/site/content')).booking.feed.some(f => f.name === bookName), 'unconsented entry hidden from the site')
  await admin.evaluate(() => { history.pushState({}, '', '/promotions/popup'); dispatchEvent(new PopStateEvent('popstate')) })
  await admin.getByRole('switch', { name: `Tampilkan ${bookName} di situs` }).check()
  let shown = false
  for (let i = 0; i < 20 && !shown; i++) {
    shown = (await apiGet('/api/site/content')).booking.feed.some(f => f.name === bookName)
    if (!shown) await admin.waitForTimeout(300)
  }
  check(shown, 'consented entry in the bundle')
  {
    const { ctx, page } = await sitePage()
    await page.goto(`${WEB}/booking`)
    await page.locator('.bk-feed-name', { hasText: bookName }).first().waitFor({ timeout: 10000 })
    await ctx.close()
  }
  // cleanup: feed entry, its lead, announcement back to how it was
  await admin.getByRole('button', { name: `Hapus ${bookName}` }).click()
  await admin.getByRole('alertdialog').getByRole('button', { name: /^Hapus/ }).click()
  await admin.getByRole('switch', { name: `Tampilkan ${bookName} di situs` }).waitFor({ state: 'detached' })
  const bookLead = await apiGet(`/api/admin/leads?q=${encodeURIComponent(bookName)}`)
  for (const l of bookLead.items ?? []) {
    await admin.evaluate(async id => {
      const xsrf = decodeURIComponent(document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='))?.split('=')[1] ?? '')
      await fetch(`http://127.0.0.1:8020/api/admin/leads/${id}`, { method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf } })
    }, l.id)
  }
  check((await apiGet(`/api/admin/leads?q=${encodeURIComponent(bookName)}`)).total === 0, 'booking lead deleted')
  await admin.evaluate(() => { history.pushState({}, '', '/promotions/announcement'); dispatchEvent(new PopStateEvent('popstate')) })
  await admin.getByLabel('Teks promo').waitFor()
  await admin.getByLabel('Teks promo').fill(annBefore.text)
  await admin.locator('label', { hasText: 'Bar tampil selama jadwal berjalan.' }).getByRole('switch').setChecked(annBefore.active)
  await admin.getByRole('button', { name: 'Simpan', exact: true }).click()
  await admin.getByText('Announcement bar disimpan.').waitFor()

  // 7. Delete the test lead, then logout
  await admin.goto(`${ADMIN}/leads?q=${encodeURIComponent(name)}`)
  await admin.getByRole('link', { name }).first().click()
  await admin.getByRole('button', { name: 'Hapus', exact: true }).click()
  await admin.getByRole('button', { name: 'Hapus lead' }).click()
  await admin.waitForURL(u => u.pathname === '/leads')
  const left = await admin.evaluate(async q => (await fetch(`http://127.0.0.1:8020/api/admin/leads?q=${encodeURIComponent(q)}`, { credentials: 'include', headers: { Accept: 'application/json' } })).json(), name)
  check(left.total === 0, `lead deleted ${left.total}`)
  await admin.close()
} catch (e) {
  failures.push(`error: ${e.message.split('\n')[0]}`)
} finally {
  await browser.close()
}
console.log(JSON.stringify({ failures }, null, 2))
process.exit(failures.length ? 1 : 0)
