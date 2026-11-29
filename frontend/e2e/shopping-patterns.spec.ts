import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { test, expect, csrfToken } from './fixtures'

// Store-wide shopping patterns: mega menu, card hover image, product photo grid,
// and the home product rail. Runs against the disposable E2E stack.
const here = path.dirname(fileURLToPath(import.meta.url))
const json = { Accept: 'application/json', 'Content-Type': 'application/json' }

/** Creates a published product with two uploaded photos, as staff would. */
async function productWithTwoPhotos(page: Page): Promise<{ id: string; name: string }> {
  await page.goto('/login')
  let csrf = await csrfToken(page)
  const login = await page.request.post('/staff/dispatch-login', {
    headers: { ...json, 'X-CSRF-TOKEN': csrf },
    data: { email: 'e2e-admin@example.test', password: 'E2e-test-password-123!' },
  })
  csrf = (await login.json()).csrf
  const urls: string[] = []
  for (const file of ['men@640.webp', 'tees@640.webp']) {
    const upload = await page.request.post('/staff/media', {
      headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf },
      multipart: {
        image: { name: file, mimeType: 'image/webp', buffer: fs.readFileSync(path.join(here, '..', 'public', 'reference', file)) },
      },
    })
    expect(upload.status(), await upload.text()).toBe(201)
    urls.push((await upload.json()).url)
  }
  const catalog = await (await page.request.get('/staff/catalog', { headers: json })).json()
  const categoryId = catalog.categories.find((c: any) => c.slug === 'tees')?.slug ?? catalog.categories[0].slug
  const colorId = crypto.randomUUID()
  const name = `Two Photo Tee ${Date.now()}`
  const save = await page.request.post('/staff/products', {
    headers: { ...json, 'X-CSRF-TOKEN': csrf },
    data: {
      id: null, name, description: 'Gallery check', categoryId, price: 49900, published: true,
      colorOptions: [{ id: colorId, name: 'Black', hex: '#111111', images: urls }],
      sizeOptions: ['M'], variants: [{ colorId, size: 'M', stock: 4 }], originalVariants: [],
    },
  })
  expect(save.status(), await save.text()).toBe(200)
  // Sign out so the storefront renders as a shopper sees it.
  await page.request.post('/staff/logout', { headers: { ...json, 'X-CSRF-TOKEN': csrf } })
  await page.evaluate(() => sessionStorage.removeItem('studioactive_catalog_cache'))
  return { id: (await save.json()).id, name }
}

test.describe('mega menu', () => {
  test('department link goes to its page; hover or focus opens the panel', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const trigger = page.locator('.mega-trigger').first()
    await expect(trigger).toHaveAttribute('href', /\/shop\?category=/)

    await trigger.hover()
    const panel = page.locator('.mega-menu')
    await expect(panel).toBeVisible()
    // Regression: the trigger used to be a toggle, so clicking after hovering closed the panel.
    await expect(panel.locator('.mega-heading').first()).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)

    await trigger.focus()
    await expect(panel).toBeVisible()

    const href = await trigger.getAttribute('href')
    await trigger.click()
    await expect(page).toHaveURL(new RegExp(href!.replace('?', '\\?')))
  })
})

test.describe('home product rail', () => {
  test('arrows appear only when there is more to see, and scroll in reading direction', async ({ page }) => {
    await productWithTwoPhotos(page) // guarantees more products than fit in three columns
    await page.setViewportSize({ width: 1000, height: 800 })

    for (const lang of ['en', 'ar'] as const) {
      await page.goto('/')
      await page.waitForLoadState('networkidle')
      if ((await page.locator('html').getAttribute('lang')) !== lang) {
        await page.locator('.language-button').click()
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
      }
      const home = page.locator('.sport-home')
      await expect(home, 'home page direction follows the language').toHaveAttribute('dir', lang === 'en' ? 'ltr' : 'rtl')

      const rail = page.locator('.product-rail')
      await rail.scrollIntoViewIfNeeded()
      expect(await page.locator('.rail-item').count()).toBeGreaterThan(3)
      await expect(page.locator('.rail-back')).toBeHidden()
      await expect(page.locator('.rail-forward')).toBeVisible()

      await page.locator('.rail-forward').click()
      await expect.poll(async () => Math.abs(await rail.evaluate((el) => el.scrollLeft)), { message: `${lang}: rail scrolled` }).toBeGreaterThan(50)
      await expect(page.locator('.rail-back')).toBeVisible()
    }
  })
})

test.describe('product photos', () => {
  test('card fades to the second photo on hover; product page shows every photo', async ({ page, problems }) => {
    const product = await productWithTwoPhotos(page)

    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    const card = page.locator('.product-card-adv', { hasText: product.name.toUpperCase() }).or(
      page.locator('.product-card-adv', { hasText: product.name })
    ).first()
    await expect(card).toBeVisible()
    const alt = card.locator('.product-photo-alt')
    await expect(alt).toHaveCount(1)
    await expect(alt).toHaveCSS('opacity', '0')
    await card.locator('.card-media-stage').hover()
    await expect(alt).toHaveClass(/shown/)

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/product/${product.id}`)
    await page.waitForLoadState('networkidle')
    const grid = page.locator('.gallery-grid')
    await expect(grid).toBeVisible()
    await expect(grid.locator('.gallery-grid-item')).toHaveCount(2)
    await grid.locator('.gallery-grid-item').nth(1).click()
    await expect(page.locator('.gallery-lightbox')).toBeVisible()
    expect(problems.console).toEqual([])
  })

  test('product photos are cacheable and cards load thumbnails', async ({ page }) => {
    // Refresh behaviour itself was verified in a normal Chrome (photos served from
    // cache with 0 bytes on reload). Playwright's test browser does not reuse its
    // HTTP cache between navigations here, so this test checks the headers that
    // make caching happen, plus the thumbnail sizes, rather than the reload.
    const product = await productWithTwoPhotos(page)
    const media: { url: string; cacheControl: string; status: number }[] = []
    page.on('response', (res) => {
      if (res.url().includes('/media/')) media.push({ url: res.url(), cacheControl: res.headers()['cache-control'] || '', status: res.status() })
    })

    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    const card = page.locator('.product-card-adv', { hasText: product.name }).first()
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('.product-photo-main')).toBeVisible()
    await page.waitForLoadState('networkidle')

    expect(media.length, 'card photos requested').toBeGreaterThan(0)
    for (const m of media) {
      // A ~300px card asks for the 480px copy, not the 1600px upload.
      expect(m.url, 'card photo is a thumbnail').toMatch(/[?&]w=(480|960)/)
      // Used to be "private, no-store": every refresh re-downloaded every photo.
      expect(m.cacheControl, `cache header for ${m.url}`).toMatch(/public/)
      expect(m.cacheControl).toMatch(/max-age=\d{6,}/)
      expect(m.cacheControl).not.toMatch(/no-store/)
    }
    // No fade-in on cards: a cached photo must show at once, not animate in.
    await expect(card).not.toHaveClass(/reveal-pending/)
  })

  test('phones keep the single swipeable photo with position dots @responsive', async ({ page }) => {
    const product = await productWithTwoPhotos(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/product/${product.id}`)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.gallery-grid')).toBeHidden()
    await expect(page.locator('.gallery-dots span')).toHaveCount(2)
  })
})
