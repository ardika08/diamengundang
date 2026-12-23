// Admin CMS checks (Playwright + Edge). Needs `npm run dev -- --host 127.0.0.1` (port 5175) with the dev mock API.
// Usage: node scripts/verify.mjs   → prints JSON { failures, errors, ... }; exit 1 on any failure.
import { chromium } from '@playwright/test'
import { readdirSync, readFileSync, existsSync } from 'node:fs'

const URL = process.env.ADMIN_URL ?? 'http://127.0.0.1:5175'
const WIDTHS = [[1920, 1080], [1600, 900], [1440, 900], [1280, 800], [1024, 768], [900, 800], [768, 1024], [390, 844], [320, 640]]
const CRED = { email: 'admin@diamengundang.id', password: 'admin12345' }
const failures = []
const errors = []
const out = {}
const fail = msg => failures.push(msg)
const check = (ok, msg) => { if (!ok) fail(msg) }

const browser = await chromium.launch({ channel: 'msedge' })
async function open(path = '/login', { w = 1440, h = 900, rm = false } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: rm ? 'reduce' : 'no-preference' })
  page.on('pageerror', e => errors.push(`${path}@${w}: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`${path}@${w}: ${m.text()}`) })
  await page.goto(URL + path)
  return page
}
async function login(page, next = '/dashboard') {
  await page.waitForSelector('h1')
  await page.getByLabel('Email').fill(CRED.email)
  await page.getByLabel('Password', { exact: true }).fill(CRED.password)
  await page.getByRole('button', { name: 'Masuk' }).click()
  await page.waitForURL(u => u.pathname === next, { timeout: 8000 })
}

try {
  // 1. Guard + login validation + generic failure + success redirect to ?next
  {
    const page = await open('/promotions/popup')
    await page.waitForURL(/\/login\?next=/)
    out.guard = page.url()
    check(new globalThis.URL(page.url()).searchParams.get('next') === '/promotions/popup', `guard next ${page.url()}`)
    await page.getByRole('button', { name: 'Masuk' }).click()
    const empty = await page.evaluate(() => [...document.querySelectorAll('[aria-invalid="true"]')].length)
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('type'))
    check(empty === 2 && focused === 'email', `empty submit invalid=${empty} focus=${focused}`)
    await page.getByLabel('Email').fill(CRED.email)
    await page.getByLabel('Password', { exact: true }).fill('salah-banget')
    await page.getByRole('button', { name: 'Masuk' }).click()
    await page.getByRole('alert').waitFor()
    const bad = await page.evaluate(() => ({ alert: document.querySelector('[role="alert"]')?.textContent, pw: document.querySelector('input[autocomplete="current-password"]').value, invalid: document.querySelectorAll('[aria-invalid="true"]').length }))
    check(bad.alert?.includes('Email atau password salah') && bad.pw === '' && bad.invalid === 0, `wrong password ${JSON.stringify(bad)}`)
    // show/hide password
    const pw = page.locator('input[autocomplete="current-password"]')
    await pw.fill('abc')
    await page.getByRole('button', { name: 'Tampilkan password' }).click()
    const shown = await pw.getAttribute('type')
    const pressed = await page.getByRole('button', { name: 'Sembunyikan password' }).getAttribute('aria-pressed')
    check(shown === 'text' && pressed === 'true', `password toggle type=${shown} pressed=${pressed}`)
    await page.getByRole('button', { name: 'Sembunyikan password' }).click()
    await pw.fill('')
    await login(page, '/promotions/popup')
    const h1 = await page.locator('main h1').textContent()
    check(h1 === 'Popup Booking', `after login landed on ${h1}`)
    await page.close()
  }

  // 2. Dashboard: stats, failed list, resend, badge, recent leads, shortcuts
  {
    const page = await open('/login')
    await login(page)
    await page.waitForSelector('text=Perlu tindakan')
    const d = await page.evaluate(() => ({
      title: document.title, h1: document.querySelector('main h1')?.textContent,
      stats: document.querySelectorAll('section[aria-label="Ringkasan"] > div').length,
      failed: document.querySelectorAll('main ul li button').length,
      badge: document.querySelector('nav[aria-label="Navigasi admin"] a[href="/leads"] span[aria-label]')?.textContent,
      rows: document.querySelectorAll('main tbody tr').length,
      current: document.querySelector('nav[aria-label="Navigasi admin"] a[aria-current="page"]')?.textContent,
      meter: document.querySelector('[role="meter"]')?.getAttribute('aria-valuenow'),
    }))
    out.dashboard = d
    check(d.title.startsWith('Dashboard') && /^Selamat (pagi|siang|sore|malam), Admin$/.test(d.h1), `title/h1 ${d.title} / ${d.h1}`)
    check(d.stats === 4 && d.failed === 3 && d.badge === '3' && d.rows === 5 && d.current === 'Dashboard' && d.meter === '18', `dashboard ${JSON.stringify(d)}`)
    await page.getByRole('button', { name: 'Kirim ulang pesan untuk Rani & Bagas' }).click()
    await page.getByText('terkirim ulang').waitFor()
    const after = await page.evaluate(() => ({
      failed: document.querySelectorAll('main ul li button').length,
      badge: document.querySelector('nav[aria-label="Navigasi admin"] a[href="/leads"] span[aria-label]')?.textContent,
      rani: [...document.querySelectorAll('main tbody tr')].find(r => r.textContent.includes('Rani'))?.textContent,
    }))
    out.resend = after
    check(after.failed === 2 && after.badge === '2' && after.rani?.includes('Baru'), `resend ${JSON.stringify(after)}`)
    // unbuilt module + breadcrumb + not found
    check(await page.locator('section[aria-label="Ringkasan"] a[href="/leads?status=gagal_kirim"]').count() === 1, 'failed stat links to filtered leads')
    check(await page.locator('main tbody a[href="/leads/l-100"]').count() === 1, 'recent lead links to detail')
    await page.getByRole('link', { name: 'Announcement Bar', exact: true }).click()
    await page.waitForURL('**/promotions/announcement')
    await page.locator('main h1', { hasText: 'Announcement Bar' }).waitFor()
    const soon = await page.evaluate(() => ({ h1: document.querySelector('main h1')?.textContent, crumb: document.querySelector('nav[aria-label="Breadcrumb"]')?.textContent, focus: document.activeElement?.id, text: document.querySelector('main')?.textContent }))
    check(soon.h1 === 'Announcement Bar' && soon.crumb === 'PromoAnnouncement Bar' && soon.focus === 'main' && soon.text.includes('sedang dibangun'), `coming soon ${JSON.stringify(soon).slice(0, 200)}`)
    await page.goto(URL + '/tidak-ada')
    await page.locator('main h1', { hasText: 'Halaman tidak ditemukan' }).waitFor({ timeout: 8000 })
    // account menu → logout
    await page.getByRole('button', { name: 'Menu akun' }).click()
    await page.getByRole('menuitem', { name: 'Keluar' }).click()
    await page.waitForURL(u => u.pathname === '/login')
    check(await page.getByText('Kamu sudah keluar.').isVisible(), 'logout notice')
    await page.goto(URL + '/dashboard')
    await page.waitForURL(/\/login/)
    await page.close()
  }

  // 3. Dashboard states via dev hooks
  for (const [hook, expect] of [['empty', 'Belum ada lead'], ['error', 'Coba lagi']]) {
    const page = await open('/login')
    await login(page)
    await page.goto(`${URL}/dashboard?mock=${hook}`)
    await page.getByText(expect).first().waitFor({ timeout: 8000 })
    const s = await page.evaluate(() => ({ badge: document.querySelector('a[href="/leads"] span[aria-label]')?.textContent ?? null, alert: document.querySelector('main [role="alert"]')?.textContent ?? null, empties: document.querySelectorAll('main p.font-semibold').length }))
    out[`state_${hook}`] = s
    if (hook === 'empty') check(s.badge === null && s.empties === 3, `empty ${JSON.stringify(s)}`)
    if (hook === 'error') check(s.alert?.includes('gagal dimuat'), `error ${JSON.stringify(s)}`)
    await page.close()
  }
  {
    const page = await open('/login')
    await login(page)
    await page.goto(`${URL}/dashboard?mock=slow`)
    await page.waitForSelector('.animate-skeleton', { timeout: 4000 })
    const sr = await page.getByRole('status').filter({ hasText: 'Memuat dashboard' }).count()
    check(sr === 1, 'loading status text')
    await page.close()
  }

  // 4. Forgot + reset flows
  {
    const page = await open('/forgot-password')
    await page.getByLabel('Email').fill('admin@diamengundang')
    await page.getByRole('button', { name: 'Kirim tautan reset' }).click()
    check(await page.getByText('Format email belum benar.').isVisible(), 'forgot invalid email')
    await page.getByLabel('Email').fill('siapa.saja@contoh.id')
    await page.getByRole('button', { name: 'Kirim tautan reset' }).click()
    await page.getByRole('heading', { name: 'Cek email kamu' }).waitFor()
    const cd = await page.getByRole('button', { name: /Kirim ulang dalam/ }).isDisabled()
    check(cd, 'resend cooldown disabled')
    await page.goto(URL + '/reset-password')
    check(await page.getByRole('heading', { name: 'Tautan sudah tidak berlaku' }).isVisible(), 'reset without token → invalid')
    await page.goto(URL + '/reset-password?token=abc&email=admin%40diamengundang.id')
    await page.getByLabel('Password baru', { exact: true }).fill('pendek')
    await page.getByLabel('Ulangi password baru').fill('beda')
    await page.getByRole('button', { name: 'Simpan password' }).click()
    const errs = await page.evaluate(() => [...document.querySelectorAll('[aria-invalid="true"]')].length)
    check(errs === 2, `reset validation ${errs}`)
    await page.getByLabel('Password baru', { exact: true }).fill('passwordbaru1')
    await page.getByLabel('Ulangi password baru').fill('passwordbaru1')
    await page.getByRole('button', { name: 'Simpan password' }).click()
    await page.getByRole('heading', { name: 'Password diperbarui' }).waitFor()
    await page.goto(URL + '/reset-password?token=expired&email=admin%40diamengundang.id')
    await page.getByLabel('Password baru', { exact: true }).fill('passwordbaru1')
    await page.getByLabel('Ulangi password baru').fill('passwordbaru1')
    await page.getByRole('button', { name: 'Simpan password' }).click()
    await page.getByRole('heading', { name: 'Tautan sudah tidak berlaku' }).waitFor()
    await page.close()
  }

  // 5. Mobile sheet: open, focus inside, Esc closes and returns focus, link navigates + closes
  {
    const page = await open('/login', { w: 390, h: 844 })
    await login(page)
    check(!(await page.locator('aside').isVisible()), 'desktop rail hidden on mobile')
    const btn = page.getByRole('button', { name: 'Buka menu' })
    await btn.click()
    const dlg = page.getByRole('dialog', { name: 'Menu navigasi' })
    await dlg.waitFor()
    const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'detached' })
    const back = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    check(inside && back === 'Buka menu', `sheet focus inside=${inside} back=${back}`)
    await btn.click()
    await dlg.getByRole('link', { name: 'FAQ' }).click()
    await page.waitForURL('**/content/faq')
    check(await dlg.count() === 0, 'sheet closes after navigation')
    await page.close()
  }

  // 6a. Leads list: filters in URL, search, pagination, row menu status + delete, CSV export, states
  {
    const page = await open('/login')
    await login(page)
    await page.getByRole('link', { name: 'Leads', exact: true }).click()
    await page.waitForURL(u => u.pathname === '/leads')
    await page.getByText('Menampilkan 1–20 dari').waitFor()
    const rows = () => page.locator('table[data-view="table"] tbody tr')
    const summary = () => page.locator('main [role="status"]', { hasText: 'Menampilkan' }).textContent()
    out.leads = { first: await summary(), rows: await rows().count() }
    check(out.leads.rows === 20 && /dari 62 lead/.test(out.leads.first), `leads first page ${JSON.stringify(out.leads)}`)
    check(await page.locator('.\\@container').first().evaluate(e => getComputedStyle(e).containerType) === 'inline-size', 'leads container query')
    await page.getByRole('group', { name: 'Filter status' }).getByRole('button', { name: /Gagal kirim/ }).click()
    await page.waitForURL(u => u.searchParams.get('status') === 'gagal_kirim')
    await page.getByText('dari 3 lead').waitFor()
    check(await rows().count() === 3 && await page.getByRole('button', { name: /Gagal kirim/ }).getAttribute('aria-pressed') === 'true', 'status filter')
    await page.getByRole('button', { name: 'Hapus filter' }).click()
    await page.waitForURL(u => u.pathname === '/leads' && !u.search)
    await page.getByLabel('Cari').fill('rani')
    await page.waitForURL(u => u.searchParams.get('q') === 'rani')
    await page.getByText('dari 1 lead').waitFor()
    await page.getByLabel('Cari').fill('0878-1234')
    await page.waitForURL(u => u.searchParams.get('q') === '0878-1234')
    await rows().first().filter({ hasText: 'Salsa & Rizky' }).waitFor({ timeout: 5000 }).catch(() => fail('search by WhatsApp number'))
    await page.getByLabel('Cari').fill('')
    await page.waitForURL(u => !u.searchParams.has('q'))
    await page.getByLabel('Masuk dari').fill('2026-12-20')
    await page.getByLabel('Sampai').fill('2026-12-01')
    await page.getByText('Tanggal akhir tidak boleh sebelum tanggal awal.').waitFor({ timeout: 5000 }).catch(() => fail('date range validation'))
    await page.getByRole('button', { name: 'Hapus filter' }).click()
    await page.waitForURL(u => !u.search)
    await page.getByText('dari 62 lead').waitFor()
    await page.getByRole('button', { name: 'Halaman berikutnya' }).click()
    await page.waitForURL(u => u.searchParams.get('page') === '2')
    await page.getByText('Menampilkan 21–40 dari 62 lead').waitFor()
    await page.goBack()
    await page.getByText('Menampilkan 1–20 dari 62 lead').waitFor()
    // row menu: status, then delete
    await page.getByRole('button', { name: 'Aksi untuk Putri Maharani' }).first().click()
    await page.getByRole('menuitem', { name: 'Tandai Dihubungi' }).click()
    await page.getByText('Putri Maharani ditandai "Dihubungi".').waitFor()
    await page.locator('table[data-view="table"] tbody tr', { hasText: 'Putri Maharani' }).getByText('Dihubungi').waitFor()
    await page.getByRole('button', { name: 'Aksi untuk Dimas Prakoso' }).first().click()
    await page.getByRole('menuitem', { name: 'Hapus' }).click()
    const dlg = page.getByRole('alertdialog', { name: 'Hapus lead ini?' })
    await dlg.waitFor()
    check(await page.evaluate(() => document.activeElement?.textContent) === 'Batal', 'delete dialog focuses Batal')
    await dlg.getByRole('button', { name: 'Hapus lead' }).click()
    await page.getByText('Lead Dimas Prakoso dihapus.').waitFor()
    await page.getByText('dari 61 lead').waitFor()
    // export (current filter = all) → .xlsx; mock writes stored (uncompressed) zip entries, so the XML is greppable
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Excel' }).click()])
    const buf = readFileSync(await dl.path())
    const raw = buf.toString('utf8')
    out.xlsx = { name: dl.suggestedFilename(), zip: buf.subarray(0, 2).toString() === 'PK', rows: (raw.match(/<row /g) ?? []).length }
    check(/^leads-diamengundang-\d{4}-\d{2}-\d{2}\.xlsx$/.test(out.xlsx.name) && out.xlsx.zip && out.xlsx.rows === 62
      && raw.includes('xl/worksheets/sheet1.xml') && raw.includes('<t xml:space="preserve">Nama</t>') && raw.includes('<t xml:space="preserve">081234567801</t>')
      && !raw.includes('Dimas Prakoso') && !/<f>/.test(raw), `xlsx ${JSON.stringify(out.xlsx)}`)
    await page.getByText('File Excel berisi 61 lead diunduh.').waitFor()
    await page.close()
  }
  for (const [hook, text] of [['empty', 'Belum ada lead'], ['error', 'Coba lagi']]) {
    const page = await open('/login')
    await login(page)
    await page.goto(`${URL}/leads?mock=${hook}`)
    await page.getByText(text).first().waitFor({ timeout: 8000 })
    if (hook === 'empty') check(await page.getByRole('button', { name: 'Export Excel' }).isDisabled(), 'export disabled when empty')
    await page.close()
  }

  // 6b. Lead detail: history, resend (success + failure), manual status, delete, not found
  {
    const page = await open('/login')
    await login(page)
    await page.goto(URL + '/leads/l-090')
    await page.getByText('Pesan WhatsApp gagal terkirim').waitFor()
    const hist = () => page.locator('main ol li').count()
    const before = await hist()
    const crumb = await page.locator('nav[aria-label="Breadcrumb"]').textContent()
    check(before === 4 && crumb === 'LeadsDetail lead' && (await page.title()).startsWith('Detail lead'), `detail history ${before} crumb ${crumb}`)
    await page.getByRole('button', { name: 'Kirim ulang' }).click()
    await page.getByText('Pesan terkirim ulang.').waitFor()
    const after = { hist: await hist(), alert: await page.getByText('Pesan WhatsApp gagal terkirim').count(), badge: await page.locator('main h1 + span').textContent() }
    check(after.hist === 6 && after.alert === 0 && after.badge === 'Baru', `resend detail ${JSON.stringify(after)}`)
    await page.getByRole('group', { name: 'Status follow-up' }).getByRole('button', { name: 'Selesai' }).click()
    await page.getByText('Status diubah ke "Selesai".').waitFor()
    check(await page.getByRole('button', { name: 'Selesai', exact: true }).getAttribute('aria-pressed') === 'true', 'manual status pressed')
    check(await page.getByRole('link', { name: /Chat WhatsApp/ }).getAttribute('href') === 'https://wa.me/6287812340090', 'wa link')
    await page.getByRole('button', { name: 'Hapus' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus lead' }).click()
    await page.waitForURL(u => u.pathname === '/leads')
    await page.getByText('Lead Salsa & Rizky dihapus.').waitFor()
    await page.goto(URL + '/leads/l-101?mock=resendfail')
    await page.getByText('Pesan WhatsApp gagal terkirim').waitFor()
    const h0 = await hist()
    await page.getByRole('button', { name: 'Kirim ulang' }).click()
    await page.getByText('Kirim ulang gagal').waitFor()
    await page.waitForFunction(n => document.querySelectorAll('main ol li').length === n + 1, h0)
    check(await page.getByText('Pesan WhatsApp gagal terkirim').isVisible(), 'failed resend keeps alert + logs attempt')
    await page.goto(URL + '/leads/tidak-ada')
    await page.getByText('Lead tidak ditemukan').first().waitFor()
    await page.close()
  }

  // 6c. Themes: list, filter, reorder (focus + announce), delete, create (validation, Aesthetic rule, cover, guard), edit
  {
    const page = await open('/login')
    await login(page)
    await page.getByRole('link', { name: 'Tema Undangan' }).click()
    await page.waitForURL(u => u.pathname === '/themes')
    const items = page.locator('ul[aria-label="Daftar tema"] > li')
    await items.first().waitFor()
    check(await items.count() === 10, `themes count ${await items.count()}`)
    await page.getByRole('group', { name: 'Filter kategori' }).getByRole('button', { name: /Platinum/ }).click()
    check(await items.count() === 3 && await page.getByRole('button', { name: 'Turunkan Aurora' }).isDisabled(), 'category filter disables reorder')
    await page.getByRole('button', { name: 'Hapus filter' }).click()
    await page.getByRole('button', { name: 'Turunkan Garden 001' }).click()
    await page.getByText('Garden 001 dipindah ke urutan 2 dari 10.').waitFor({ state: 'attached' })
    const order = await items.evaluateAll(li => li.slice(0, 2).map(l => l.querySelector('a')?.textContent))
    const focus = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    check(order.join() === 'Serene,Garden 001' && focus === 'Turunkan Garden 001', `reorder ${order} focus ${focus}`)
    await page.getByRole('button', { name: 'Aksi lain untuk Pesona Bali' }).click()
    await page.getByRole('menuitem', { name: 'Hapus' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus tema' }).click()
    await page.getByText('Tema Pesona Bali dihapus.').waitFor()
    check(await items.count() === 9, 'theme deleted')

    await page.getByRole('link', { name: 'Tambah tema' }).click()
    await page.waitForURL(u => u.pathname === '/themes/new')
    await page.getByRole('button', { name: 'Simpan tema' }).click()
    const inv = await page.evaluate(() => ({ n: document.querySelectorAll('main [aria-invalid="true"]').length, focus: document.activeElement?.closest('div.grid')?.querySelector('label')?.textContent }))
    check(inv.n === 5 && inv.focus === 'Nama tema', `new theme validation ${JSON.stringify(inv)}`)
    await page.getByLabel('Nama tema').fill('Garden 001')
    await page.getByLabel(/^Aesthetic/).check()
    await page.getByLabel('Deskripsi').fill('Tema lembut dengan galeri foto berdua.')
    check(await page.getByText('Tema Aesthetic tidak memakai foto mempelai.').isVisible(), 'Aesthetic photo warning')
    check(await page.getByRole('button', { name: 'Tambah fitur Galeri hingga 25 foto' }).count() === 0, 'Aesthetic hides photo suggestions')
    await page.getByLabel('Deskripsi').fill('Tema lembut bernuansa krem untuk akad pagi.')
    check(await page.getByText('Tema Aesthetic tidak memakai foto mempelai.').count() === 0, 'warning clears')
    await page.getByRole('button', { name: 'Tambah fitur RSVP tamu online' }).click()
    await page.getByRole('button', { name: 'Tambah fitur', exact: true }).click()
    await page.getByLabel('Fitur 2', { exact: true }).waitFor()
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Fitur 2', null, { timeout: 3000 }).catch(() => {})
    await page.keyboard.type('Musik latar pilihan')
    await page.waitForFunction(() => document.querySelectorAll('main ol input').length === 2 && document.activeElement?.getAttribute('aria-label') === 'Fitur 2', null, { timeout: 5000 }).catch(async () => fail(`feature editor add + focus ${await page.evaluate(() => JSON.stringify({ n: document.querySelectorAll('main ol input').length, vals: [...document.querySelectorAll('main ol input')].map(i => i.value), active: document.activeElement?.outerHTML.slice(0, 100) }))}`))
    await page.getByLabel('Harga normal').fill('250000')
    check(await page.getByLabel('Harga normal').inputValue() === '250.000', 'price grouping')
    await page.getByLabel(/^Harga diskon/).fill('300000')
    await page.getByLabel('URL checkout').fill('ftp://contoh')
    await page.getByRole('button', { name: 'Simpan tema' }).click()
    const e2 = await page.evaluate(() => [...document.querySelectorAll('main [aria-invalid="true"]')].length)
    check(e2 === 2, `discount + url errors ${e2}`)
    await page.getByLabel(/^Harga diskon/).fill('150000')
    await page.getByText('Hemat Rp 100.000').waitFor()
    check(await page.getByText('-40%').isVisible(), 'price preview discount chip')
    await page.getByLabel('URL checkout').fill('https://app.diamengundang.id/checkout/tema-uji/')
    await page.locator('input[type="file"]').setInputFiles({ name: 'cover.txt', mimeType: 'text/plain', buffer: Buffer.from('x') })
    check(await page.getByText('Format harus JPG, PNG, atau WebP.').isVisible(), 'cover type validation')
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
    await page.locator('input[type="file"]').setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: png })
    await page.getByAltText('Pratinjau cover').waitFor()
    // unsaved-changes guard
    await page.getByRole('navigation', { name: 'Navigasi admin' }).first().getByRole('link', { name: 'Dashboard' }).click()
    const guard = page.getByRole('alertdialog', { name: 'Buang perubahan?' })
    await guard.waitFor()
    await guard.getByRole('button', { name: 'Tetap di sini' }).click()
    check(new globalThis.URL(page.url()).pathname === '/themes/new', 'guard keeps the form')
    await page.getByRole('button', { name: 'Simpan tema' }).click()
    await page.getByText('Nama tema sudah dipakai tema lain.').waitFor()
    check(await page.evaluate(() => document.activeElement?.closest('div.grid')?.querySelector('label')?.textContent) === 'Nama tema', 'server error focuses name')
    await page.getByLabel('Nama tema').fill('Tema Uji')
    await page.getByRole('button', { name: 'Simpan tema' }).click()
    await page.waitForURL(u => u.pathname === '/themes')
    await page.getByText('Tema Tema Uji ditambahkan di urutan terakhir.').waitFor()
    const last = await items.last().evaluate(li => ({ name: li.querySelector('a')?.textContent, order: li.querySelector('[aria-label^="Urutan"]')?.textContent, img: !!li.querySelector('img') }))
    check(last.name === 'Tema Uji' && last.order === '10' && last.img, `created theme ${JSON.stringify(last)}`)
    // edit: clear the discount
    await page.getByRole('link', { name: 'Edit Aurora' }).click()
    await page.waitForURL(u => u.pathname === '/themes/t-aurora')
    await page.getByLabel(/^Harga diskon/).fill('')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.getByText('Perubahan tema Aurora disimpan.').waitFor()
    const aurora = await items.filter({ hasText: 'Aurora' }).first().evaluate(li => ({ strike: !!li.querySelector('s'), text: li.textContent }))
    check(!aurora.strike && aurora.text.includes('Rp 499.000'), `edit discount ${JSON.stringify(aurora)}`)
    await page.goto(URL + '/themes/tidak-ada')
    await page.getByText('Tema tidak ditemukan').first().waitFor()
    await page.close()
  }

  // 6d. Paket Bukutamu: modes in URL, reorder within mode, create (validation, duplicate, preview), move mode, Terlaris note, delete
  {
    const page = await open('/login')
    await login(page)
    await page.getByRole('link', { name: 'Paket Bukutamu', exact: true }).click()
    await page.waitForURL(u => u.pathname === '/guestbook-packages')
    const items = page.locator('main ul[aria-label^="Paket"] > li')
    const names = () => items.evaluateAll(li => li.map(l => l.querySelector('a')?.textContent))
    await items.first().waitFor()
    const modes = page.getByRole('group', { name: 'Mode usher' })
    check(await items.count() === 3 && await modes.getByRole('button', { name: /Tanpa Usher/ }).getAttribute('aria-pressed') === 'true', 'packages default mode tanpa')
    await modes.getByRole('button', { name: /Pakai Usher/ }).click()
    await page.waitForURL(u => u.searchParams.get('mode') === 'pakai')
    await page.locator('main ul[aria-label="Paket Pakai Usher"]').waitFor()
    check((await names()).join() === 'Usher Basic,Usher Gold,Usher Platinum', `pakai list ${await names()}`)
    await page.getByRole('button', { name: 'Turunkan Usher Basic' }).click()
    await page.getByText('Usher Basic dipindah ke urutan 2 dari 3.').waitFor({ state: 'attached' })
    const pf = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    check((await names()).slice(0, 2).join() === 'Usher Gold,Usher Basic' && pf === 'Turunkan Usher Basic', `package reorder focus ${pf}`)

    await page.getByRole('link', { name: 'Tambah paket' }).click()
    await page.waitForURL(u => u.pathname === '/guestbook-packages/new' && u.searchParams.get('mode') === 'pakai')
    check(await page.getByLabel(/^Pakai Usher/).isChecked(), 'new package inherits mode')
    await page.getByRole('button', { name: 'Simpan paket' }).click()
    const pinv = await page.evaluate(() => document.querySelectorAll('main [aria-invalid="true"]').length)
    check(pinv === 3 && await page.getByText('Isi minimal satu fitur.').isVisible(), `package validation ${pinv}`)
    await page.getByLabel('Nama paket').fill('Usher Gold')
    await page.getByLabel('Deskripsi singkat').fill('Contoh paket uji dengan usher.')
    await page.getByLabel('Harga normal').fill('1500000')
    await page.getByLabel(/^Harga diskon/).fill('1200000')
    await page.getByRole('button', { name: 'Tambah fitur Portal Usher' }).click()
    const prev = await page.getByLabel('Pratinjau kartu paket').textContent()
    check(prev.includes('Usher Gold') && prev.includes('Termasuk usher') && prev.includes('Rp 1.200.000') && prev.includes('Portal Usher'), `package preview ${prev}`)
    await page.getByRole('button', { name: 'Simpan paket' }).click()
    await page.getByText('Nama paket sudah dipakai di mode ini.').waitFor()
    await page.getByLabel('Nama paket').fill('Usher Silver')
    await page.getByRole('button', { name: 'Simpan paket' }).click()
    await page.waitForURL(u => u.pathname === '/guestbook-packages' && u.searchParams.get('mode') === 'pakai')
    await page.getByText('Paket Usher Silver ditambahkan di urutan terakhir Pakai Usher.').waitFor()
    await items.filter({ hasText: 'Usher Silver' }).waitFor()
    check((await names()).at(-1) === 'Usher Silver' && await page.getByText('Mode Pakai Usher berisi 4 paket.').isVisible(), `package created ${await names()}`)
    // move to the other mode
    await page.getByRole('link', { name: 'Edit Usher Silver' }).click()
    await page.getByLabel(/^Tanpa Usher/).check()
    check(await page.getByText('Paket akan dipindah ke urutan terakhir di mode Tanpa Usher.').isVisible(), 'mode move hint')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.waitForURL(u => u.pathname === '/guestbook-packages' && !u.searchParams.has('mode'))
    await page.locator('main ul[aria-label="Paket Tanpa Usher"]').waitFor()
    await items.filter({ hasText: 'Usher Silver' }).waitFor()
    check((await names()).join() === 'Basic,Gold,Platinum,Usher Silver' && (await modes.getByRole('button', { name: /Pakai Usher/ }).textContent()).endsWith('3'), `mode move ${await names()}`)
    // second "Terlaris" in a mode shows a note
    await page.getByRole('link', { name: 'Edit Basic' }).click()
    await page.getByRole('switch').check()
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.getByText('2 paket di mode ini ditandai Terlaris.').waitFor()
    // delete
    await page.getByRole('button', { name: 'Aksi lain untuk Usher Silver' }).click()
    await page.getByRole('menuitem', { name: 'Hapus' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus paket' }).click()
    await page.getByText('Paket Usher Silver dihapus.').waitFor()
    check(await items.count() === 3 && await page.getByText(/berisi \d paket/).count() === 0, 'package deleted, fan note gone')
    await page.goto(URL + '/guestbook-packages/tidak-ada')
    await page.getByText('Paket tidak ditemukan').first().waitFor()
    await page.goto(URL + '/guestbook-packages?mock=empty')
    await page.getByText('Belum ada paket Tanpa Usher').waitFor()
    await page.close()
  }

  // 6e. Konten: Aktivitas (reorder, active toggle, min-3 note, create), Testimoni (IG permalink, >6 note), Fitur (icon, mini-UI unique,
  //     "tanpa batas" warning), FAQ (context chips in URL, move context, duplicate), Footer (validation, reset, save, unsaved guard)
  {
    const page = await open('/login')
    await login(page)
    const items = page.locator('main ul[aria-label^="Daftar"] > li')
    const names = () => items.evaluateAll(li => li.map(l => l.querySelector('a')?.textContent))
    // lazy routes keep the previous page on screen until the chunk loads, so wait for this list's own label
    const go = async (nav, path, noun) => {
      await page.getByRole('link', { name: nav, exact: true }).click()
      await page.waitForURL(u => u.pathname === path)
      await page.locator(`main ul[aria-label^="Daftar ${noun}"] > li`).first().waitFor()
    }
    // focusFirstInvalid moves focus one frame after a failed submit; typing before that lands in the wrong field
    const settle = () => page.waitForFunction(() => document.activeElement?.getAttribute('aria-invalid') === 'true')
    const toggle = async (name, verb) => {
      await page.getByRole('button', { name: `Aksi lain untuk ${name}` }).click()
      await page.getByRole('menuitem', { name: verb === 'dinonaktifkan' ? 'Nonaktifkan' : 'Aktifkan' }).click()
      await page.getByText(`${name} ${verb}.`).waitFor()
    }

    // Aktivitas
    await go('Aktivitas Terkini', '/content/activity', 'aktivitas')
    check(await items.count() === 10 && await page.getByText(/Strip hanya tampil/).count() === 0 && await page.getByText(/sudah setuju/).isVisible(), 'activity list + consent note')
    await page.getByRole('button', { name: 'Turunkan Raka & Nadia' }).click()
    await page.getByText('Raka & Nadia dipindah ke urutan 2 dari 10.').waitFor({ state: 'attached' })
    check((await names()).slice(0, 2).join() === 'Bima & Sekar,Raka & Nadia', `activity reorder ${await names()}`)
    const off = (await names()).slice(0, 8)
    for (const n of off) await toggle(n, 'dinonaktifkan')
    check(await page.getByText('Sekarang 2 aktif, jadi strip tidak tampil di beranda.').isVisible() && await items.filter({ hasText: 'Nonaktif' }).count() === 8, 'activity min-3 note')
    await toggle(off[0], 'diaktifkan')
    check(await page.getByText(/Strip hanya tampil/).count() === 0, 'activity note gone at 3 active')
    await page.getByRole('link', { name: 'Tambah aktivitas' }).click()
    await page.waitForURL(u => u.pathname === '/content/activity/new')
    await page.getByRole('button', { name: 'Simpan aktivitas' }).waitFor()
    const acrumb = await page.locator('nav[aria-label="Breadcrumb"]').textContent()
    check(acrumb === 'KontenAktivitas TerkiniTambah aktivitas', `activity crumb ${acrumb}`)
    await page.getByRole('button', { name: 'Simpan aktivitas' }).click()
    check(await page.locator('main [aria-invalid="true"]').count() === 2, 'activity validation')
    await settle()
    await page.getByLabel('Nama mempelai').fill('Uji & Coba')
    await page.getByLabel('Nama tema').fill('Tema Uji 01')
    await page.getByLabel(/^Kategori tema/).selectOption('Platinum')
    await page.getByRole('button', { name: 'Simpan aktivitas' }).click()
    await page.getByText('Aktivitas Uji & Coba ditambahkan di urutan terakhir.').waitFor()
    await items.filter({ hasText: 'Uji & Coba' }).waitFor()
    check((await names()).at(-1) === 'Uji & Coba' && (await items.last().textContent()).includes('Platinum'), 'activity created')

    // Testimoni
    await go('Testimoni', '/content/testimonials', 'testimoni')
    check(await items.count() === 6 && await items.filter({ hasText: 'Tanpa video' }).count() === 6, 'testimonials list')
    await page.getByRole('link', { name: 'Edit Nadia & Raka' }).click()
    await page.getByText('Isi testimoni').waitFor()
    await page.getByLabel(/^Tautan Instagram/).fill('https://instagram.com/stories/abc')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    check(await page.getByText('Bukan tautan post atau reel Instagram.', { exact: false }).isVisible(), 'testimonial bad url')
    await page.getByLabel(/^Tautan Instagram/).fill('instagram.com/reels/ABC_123/?igsh=xyz')
    check(await page.getByText('https://www.instagram.com/reel/ABC_123/').isVisible(), 'testimonial url normalized hint')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.getByText('Perubahan testimoni Nadia & Raka disimpan.').waitFor()
    await items.first().waitFor()
    check((await items.first().textContent()).includes('Video Instagram'), 'testimonial saved with video')
    await page.getByRole('link', { name: 'Tambah testimoni' }).click()
    await page.waitForURL(u => u.pathname === '/content/testimonials/new')
    await page.getByRole('button', { name: 'Simpan testimoni' }).click()
    await page.getByText('Isi tautan Instagram, atau minimal nama atau kutipan.').waitFor()
    await settle()
    await page.getByLabel(/^Nama/).fill('Uji Testimoni')
    await page.getByLabel(/^Handle/).fill('akun.uji')
    await page.getByRole('button', { name: 'Simpan testimoni' }).click()
    await page.waitForURL(u => u.pathname === '/content/testimonials', { timeout: 8000 }).catch(async () => fail(`testimonial create stuck: ${JSON.stringify(await page.locator('main input, main textarea').evaluateAll(els => els.map(e => `${e.labels?.[0]?.textContent}=${e.value}`)))}`))
    await items.filter({ hasText: 'Uji Testimoni' }).waitFor()
    check(await page.getByText('Ada 7 testimoni aktif. Situs hanya menampilkan 6 yang pertama sesuai urutan.').isVisible() && (await items.last().textContent()).includes('@akun.uji'), 'testimonial >6 note + handle @')

    // Fitur
    await go('Fitur', '/content/features', 'fitur')
    check(await items.count() === 10 && await items.filter({ hasText: 'Tile besar' }).count() === 3, 'features list')
    await page.getByRole('link', { name: 'Edit Google Maps' }).click()
    await page.getByText('Isi fitur').waitFor()
    await page.getByLabel(/^Mini-UI/).selectOption('rsvp')
    await page.getByLabel('Deskripsi').fill('Lokasi acara tanpa batas.')
    check(await page.getByText(/Jangan tulis/).isVisible(), 'feature tanpa batas warning')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.getByText('Mini-UI ini sudah dipakai fitur RSVP & Ucapan.').waitFor()
    await page.getByRole('link', { name: 'Semua fitur' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Buang perubahan' }).click()
    await page.waitForURL(u => u.pathname === '/content/features')
    await page.getByRole('link', { name: 'Tambah fitur' }).click()
    await page.getByRole('button', { name: 'Simpan fitur' }).click()
    check(await page.locator('main [aria-invalid="true"]').count() === 3 && await page.getByText('Pilih ikon.').isVisible(), 'feature validation')
    await settle()
    await page.getByLabel('Judul').fill('Fitur Uji')
    await page.getByLabel('Deskripsi').fill('Deskripsi fitur uji.')
    await page.locator('main label', { hasText: /^Hadiah$/ }).click()
    check(await page.getByLabel('Hadiah', { exact: true }).isChecked(), 'feature icon picked')
    await page.getByRole('button', { name: 'Simpan fitur' }).click()
    await page.getByText('Fitur Fitur Uji ditambahkan di urutan terakhir.').waitFor()
    await items.filter({ hasText: 'Fitur Uji' }).waitFor()
    check((await names()).at(-1) === 'Fitur Uji', 'feature created')

    // FAQ
    await go('FAQ', '/content/faq', 'pertanyaan')
    const ctx = page.getByRole('group', { name: 'Halaman' })
    check(await items.count() === 9 && await ctx.getByRole('button', { name: /Beranda/ }).getAttribute('aria-pressed') === 'true', 'faq landing default')
    await ctx.getByRole('button', { name: /Halaman Tema/ }).click()
    await page.waitForURL(u => u.searchParams.get('context') === 'tema')
    await page.getByText('Belum ada pertanyaan untuk Halaman Tema').waitFor()
    check(await page.getByText(/Halaman \/tema tidak punya bagian FAQ/).isVisible(), 'faq tema note')
    await page.getByRole('link', { name: 'Tambah pertanyaan' }).click()
    await page.waitForURL(u => u.pathname === '/content/faq/new' && u.searchParams.get('context') === 'tema')
    check(await page.getByLabel(/^Halaman Tema/).isChecked(), 'faq new inherits context')
    await page.getByLabel('Pertanyaan', { exact: true }).fill('Apakah undangan bisa direvisi?')
    await page.getByLabel('Jawaban').fill('Jawaban uji.')
    await page.getByRole('button', { name: 'Simpan pertanyaan' }).click()
    await page.waitForURL(u => u.pathname === '/content/faq' && u.searchParams.get('context') === 'tema')
    await items.first().waitFor()
    check(await items.count() === 1, 'faq created in tema (same question allowed in another page)')
    await page.getByRole('link', { name: 'Edit Apakah undangan bisa direvisi?' }).click()
    await page.getByLabel(/^Beranda/).check()
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.getByText('Pertanyaan ini sudah ada di halaman yang sama.').waitFor()
    await page.getByLabel('Pertanyaan', { exact: true }).fill('Pertanyaan uji pindah halaman?')
    check(await page.getByText('Pertanyaan akan dipindah ke urutan terakhir di Beranda.').isVisible(), 'faq move hint')
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await page.waitForURL(u => u.pathname === '/content/faq' && !u.searchParams.has('context'))
    await items.filter({ hasText: 'Pertanyaan uji pindah halaman?' }).waitFor()
    check(await items.count() === 10 && (await names()).at(-1) === 'Pertanyaan uji pindah halaman?' && (await ctx.getByRole('button', { name: /Halaman Tema/ }).textContent()).endsWith('0'), 'faq moved context')

    // Footer
    await page.getByRole('link', { name: 'Footer', exact: true }).click()
    await page.waitForURL(u => u.pathname === '/content/footer')
    await page.getByText('Grup tautan').waitFor()
    const cancel = page.getByRole('button', { name: 'Batal', exact: true })
    check(await cancel.isDisabled() && await page.getByLabel('Teks tautan 1').count() === 3, 'footer loaded, cancel disabled')
    await page.getByLabel('Teks copyright').fill('Copyright Diamengundang')
    await page.getByLabel('WhatsApp', { exact: true }).fill('12345')
    await page.getByLabel('Alamat tautan 1').first().fill('tema')
    await page.getByRole('button', { name: 'Simpan footer' }).click()
    const finv = await page.locator('main [aria-invalid="true"]').count()
    check(finv === 3 && await page.getByText('Harus memuat {year} agar tahun terisi otomatis.').isVisible(), `footer validation ${finv}`)
    await cancel.click()
    check(await page.getByLabel('Teks copyright').inputValue() === 'Copyright ©{year} All rights reserved | Diamengundang' && await cancel.isDisabled(), 'footer reset')
    await page.getByLabel('Tagline').fill('Tagline uji footer.')
    await page.getByRole('link', { name: 'FAQ', exact: true }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap di sini' }).click()
    check(new globalThis.URL(page.url()).pathname === '/content/footer', 'footer unsaved guard')
    await page.getByRole('button', { name: 'Tambah grup' }).click()
    check(await page.evaluate(() => document.activeElement?.closest('fieldset')?.querySelector('legend')?.textContent) === 'Grup 4', 'footer new group focused')
    await page.getByLabel('Judul grup 4').fill('Bantuan')
    await page.getByRole('button', { name: 'Simpan footer' }).click()
    await page.getByText('Footer disimpan.').waitFor()
    check(await cancel.isDisabled() && await page.getByLabel('Tagline').inputValue() === 'Tagline uji footer.' && await page.getByRole('button', { name: 'Tambah grup' }).isDisabled(), 'footer saved, max groups')

    // Halaman Produk
    await page.getByRole('link', { name: 'Halaman Produk', exact: true }).click()
    await page.waitForURL(u => u.pathname === '/content/pages')
    await page.getByRole('link', { name: 'Edit halaman /bukutamu' }).click()
    await page.waitForURL(u => u.pathname === '/content/pages/bukutamu')
    await page.getByText('Pratinjau hasil Google (perkiraan)').waitFor()
    const pcrumb = await page.locator('nav[aria-label="Breadcrumb"]').textContent()
    const hero = page.getByLabel('Pratinjau hero')
    check(pcrumb === 'KontenHalaman ProdukEdit halaman' && await page.getByLabel('Judul baris 2').inputValue() === 'tamu datang tanpa antre'
      && await hero.locator('.bg-primary-soft').textContent() === 'tanpa antre', `page form seed ${pcrumb}`)
    await page.getByLabel(/^Kata yang disorot/).fill('tanpa ribet')
    await page.getByLabel('Judul SEO').fill('')
    await page.getByRole('button', { name: 'Simpan halaman' }).click()
    check(await page.locator('main [aria-invalid="true"]').count() === 2 && await page.getByText('Harus sama persis dengan kata di judul.').isVisible(), 'page validation')
    await settle()
    await page.getByLabel(/^Kata yang disorot/).fill('tamu datang')
    await page.getByLabel('Judul SEO').fill('Bukutamu digital uji | Diamengundang')
    await page.getByLabel(/^Deskripsi meta/).fill('Deskripsi pendek.')
    check(await page.getByText(/Agak pendek/).isVisible() && (await page.getByLabel('Pratinjau hasil Google').textContent()).includes('diamengundang.id/bukutamu'), 'page seo hints + preview')
    await page.locator('input[type="file"]').setInputFiles({ name: 'og.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') })
    await page.getByAltText('Pratinjau gambar share').waitFor()
    await page.getByRole('button', { name: 'Simpan halaman' }).click()
    await page.getByText('Halaman /bukutamu disimpan.').waitFor()
    check(await page.getByRole('button', { name: 'Batal', exact: true }).isDisabled() && await hero.locator('.bg-primary-soft').textContent() === 'tamu datang', 'page saved')
    await page.getByRole('link', { name: 'Semua halaman' }).click()
    await page.waitForURL(u => u.pathname === '/content/pages')
    await page.getByText('Bukutamu digital uji | Diamengundang').waitFor()

    await page.goto(URL + '/content/pages/tidak-ada')
    await page.getByText('Halaman tidak ditemukan').first().waitFor()
    await page.goto(URL + '/content/faq/tidak-ada')
    await page.getByText('Pertanyaan tidak ditemukan').first().waitFor()
    await page.goto(URL + '/content/testimonials?mock=empty')
    await page.getByText('Belum ada testimoni').waitFor()
    await page.goto(URL + '/content/footer?mock=error')
    await page.getByRole('button', { name: 'Coba lagi' }).waitFor()
    await page.close()
  }

  // 6. Widths: no overflow, targets, header fits (login + dashboard), plus reduced motion
  out.widths = []
  for (const [w, h] of WIDTHS) {
    const page = await open('/login', { w, h, rm: w === 390 })
    const lo = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    await login(page)
    await page.waitForSelector('text=Perlu tindakan')
    const m = await page.evaluate(() => {
      const main = document.querySelector('main')
      const small = [...document.querySelectorAll('header a, header button, main button, main a')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height < 32 }).map(e => `${e.textContent.trim().slice(0, 20)}:${Math.round(e.getBoundingClientRect().height)}`)
      const header = document.querySelector('header').getBoundingClientRect()
      const clipped = [...document.querySelectorAll('main h1, main h2, main b')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis').length
      return { overflow: document.documentElement.scrollWidth - innerWidth, mainOverflow: main.scrollWidth - main.clientWidth, small, headerH: Math.round(header.height), clipped }
    })
    out.widths.push({ w, loginOverflow: lo, ...m })
    check(lo <= 0 && m.overflow <= 0 && m.mainOverflow <= 0, `${w} overflow login=${lo} page=${m.overflow} main=${m.mainOverflow}`)
    check(!m.small.length, `${w} small targets ${m.small}`)
    check(m.headerH === 64 && m.clipped === 0, `${w} header ${m.headerH} clipped ${m.clipped}`)
    for (const [path, ready] of [['/leads', 'text=Menampilkan'], ['/leads/l-101', 'text=Riwayat WhatsApp'], ['/themes', 'ul[aria-label="Daftar tema"]'], ['/themes/t-aurora', 'text=Informasi tema'], ['/guestbook-packages', 'ul[aria-label="Paket Tanpa Usher"]'], ['/guestbook-packages/p-tanpa-gold', 'text=Informasi paket'],
      ['/content/activity', 'ul[aria-label="Daftar aktivitas"]'], ['/content/testimonials/t-1', 'text=Isi testimoni'], ['/content/features', 'ul[aria-label="Daftar fitur"]'],
      ['/content/faq/q-1', 'text=Isi pertanyaan'], ['/content/footer', 'text=Grup tautan'], ['/content/pages', 'text=Edit'], ['/content/pages/tema', 'text=Pratinjau hasil Google (perkiraan)']]) {
      await page.goto(URL + path)
      await page.waitForSelector(ready, { timeout: 8000 })
      const r = await page.evaluate(() => {
        const main = document.querySelector('main')
        const small = [...document.querySelectorAll('main button, main a, main input:not([type="file"]):not([type="radio"]):not([type="checkbox"])')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height && b.height < 32 }).map(e => `${(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 20)}:${Math.round(e.getBoundingClientRect().height)}`)
        const header = document.querySelector('header').getBoundingClientRect()
        const crumb = document.querySelector('nav[aria-label="Breadcrumb"]')
        return { overflow: document.documentElement.scrollWidth - innerWidth, mainOverflow: main.scrollWidth - main.clientWidth, small, headerH: Math.round(header.height), crumbOverflow: crumb.scrollWidth - crumb.clientWidth }
      })
      out.widths.push({ w, path, ...r })
      check(r.overflow <= 0 && r.mainOverflow <= 0 && r.crumbOverflow <= 1, `${w}${path} overflow page=${r.overflow} main=${r.mainOverflow} crumb=${r.crumbOverflow}`)
      check(!r.small.length && r.headerH === 64, `${w}${path} small ${r.small} header ${r.headerH}`)
    }
    await page.close()
  }

  // 7. Production bundle must not contain the dev mock or its credentials
  const dist = new globalThis.URL('../dist/assets/', import.meta.url)
  if (existsSync(dist)) {
    const leak = readdirSync(dist).filter(f => f.endsWith('.js')).some(f => /admin12345|Rani & Bagas/.test(readFileSync(new globalThis.URL(f, dist), 'utf8')))
    out.bundleMockLeak = leak
    check(!leak, 'production bundle contains mock data/credentials')
  } else out.bundleMockLeak = 'dist missing (run npm run build first)'
} catch (e) {
  fail(`crash: ${e.stack ?? e}`)
} finally {
  await browser.close()
}

console.log(JSON.stringify({ failures, errors, ...out }, null, 2))
process.exit(failures.length || errors.length ? 1 : 0)
