import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4173'
const SHOTS = '/tmp/claude-0/-home-user-skillconnect-/c48740fc-75db-511f-9073-becde8060d2a/scratchpad/shots'
const errors = []
const log = (...a) => console.log('•', ...a)

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)))
page.on('pageerror', (e) => errors.push(`pageerror: ${String(e).slice(0, 160)}`))
const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` })

// ---- sign in as an existing customer (Priya) -------------------------------
await page.goto(`${BASE}/signin`, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.locator('input[type="tel"]').fill('9840099001')
await shot('20-signin')
await page.getByRole('button', { name: 'Send OTP' }).click()
await page.waitForTimeout(1600)
const code = (await page.locator('.font-mono').first().innerText()).replace(/\D/g, '').slice(0, 6)
const boxes = page.locator('input[inputmode="numeric"][maxlength="1"]')
for (let i = 0; i < 6; i += 1) await boxes.nth(i).fill(code[i])
await page.waitForTimeout(2400)
log('after signin url:', page.url())
await shot('21-customer-dashboard')

// ---- post a job ------------------------------------------------------------
await page.goto(`${BASE}/customer/post-job`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
await page.getByLabel('Job title').fill('Bathroom tap dripping badly')
await page.getByRole('radio', { name: 'Plumber', exact: true }).click()
await page.getByLabel('Describe the work').fill('The bathroom tap drips constantly and the washer looks worn. Needs replacing today if possible.')
await page.locator('select').nth(0).selectOption({ index: 1 })
await page.locator('input[type="date"]').fill(new Date(Date.now() + 86400000).toISOString().slice(0, 10))
await page.getByLabel('Budget').fill('850')
await page.waitForTimeout(400)
await shot('22-post-job')
await page.getByRole('button', { name: 'Post Job' }).click()
await page.waitForTimeout(1300)
await shot('23-job-posted-modal')
await page.waitForTimeout(2400)
log('after post url:', page.url())

const jobs = await fetch('http://localhost:5000/api/jobs').then((r) => r.json())
log('job persisted to API:', jobs.jobs.some((j) => j.title === 'Bathroom tap dripping badly'))

// ---- matching screen -------------------------------------------------------
await page.waitForTimeout(3000)
await shot('24-matching')
log('matching worker cards:', await page.locator('article').count())
const sendReq = page.getByRole('button', { name: /Send request/ })
log('send-request buttons:', await sendReq.count())

if (await sendReq.count()) {
  await sendReq.first().click()
  await page.waitForTimeout(2800)
  log('after hire url:', page.url())
  await shot('25-bookings')
}

// ---- discovery + worker profile -------------------------------------------
await page.goto(`${BASE}/customer/find-workers`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1300)
await shot('26-find-workers')
await page.locator('a[href^="/customer/worker/"]').first().click()
await page.waitForTimeout(1800)
log('worker profile url:', page.url())
await shot('27-worker-profile-view')

// ---- review a completed job ------------------------------------------------
await page.goto(`${BASE}/customer/bookings`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1400)
await shot('25b-bookings')
const rate = page.getByRole('button', { name: 'Rate worker' })
log('rate buttons in bookings:', await rate.count())
if (await rate.count()) {
  await rate.first().click()
  await page.waitForTimeout(900)
  await page.getByRole('radio', { name: '5 stars' }).first().click()
  await page.waitForTimeout(400)
  await shot('28-review-modal')
  await page.getByRole('button', { name: 'Submit review' }).click()
  await page.waitForTimeout(2200)
  await shot('29-review-success')
  const reviews = await fetch('http://localhost:5000/api/reviews').then((r) => r.json())
  log('reviews on API now:', reviews.count)
}

// ---- notifications ---------------------------------------------------------
await page.goto(`${BASE}/notifications`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1300)
await shot('30-notifications')

// ---- role guards -----------------------------------------------------------
await page.goto(`${BASE}/worker/dashboard`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1300)
log('customer visiting /worker/dashboard lands on:', page.url())
await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1300)
log('customer visiting /admin lands on:', page.url())

// ---- admin console ---------------------------------------------------------
await page.goto(`${BASE}/signin`, { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.getByRole('button', { name: /admin console/i }).click()
await page.waitForTimeout(2600)
log('admin url:', page.url())
await shot('31-admin-dashboard')
await page.goto(`${BASE}/admin/analytics`, { waitUntil: 'networkidle' })
await page.waitForTimeout(2400)
await shot('32-admin-analytics')

// ---- mobile, signed in -----------------------------------------------------
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
log('mobile bottom nav present:', (await page.locator('nav[aria-label="Primary"]').count()) > 0)
await shot('33-mobile-admin')
log('mobile overflow px:', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))

const real = errors.filter((e) => !/ERR_CONNECTION_RESET|fonts\.googleapis/.test(e))
console.log('\nCONSOLE ERRORS (excluding blocked google-fonts):', real.length)
real.slice(0, 10).forEach((e) => console.log('  !', e))

await browser.close()
