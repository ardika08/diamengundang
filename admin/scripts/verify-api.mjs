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

  // 6. Delete the test lead, then logout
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
