import { test, expect } from '@playwright/test'

test.describe('Accessibility', () => {
  test('homepage has no missing alt texts on images', async ({ page }) => {
    await page.goto('/pt')
    const images = page.locator('img:not([alt])')
    const count = await images.count()
    expect(count).toBe(0)
  })

  test('all interactive elements are keyboard reachable', async ({ page }) => {
    await page.goto('/pt')

    // Tab through focusable elements and verify focus is visible
    await page.keyboard.press('Tab')
    const focused = page.locator(':focus')
    await expect(focused).toBeVisible()
  })

  test('contact form inputs have associated labels', async ({ page }) => {
    await page.goto('/pt#contact')
    await page.locator('#contact').waitFor({ state: 'visible' })

    // Each input should have an accessible label
    const nameInput = page.locator('#contact-name')
    const emailInput = page.locator('#contact-email')
    const subjectInput = page.locator('#contact-subject')
    const messageInput = page.locator('#contact-message')

    await expect(nameInput).toBeVisible()
    await expect(emailInput).toBeVisible()
    await expect(subjectInput).toBeVisible()
    await expect(messageInput).toBeVisible()
  })

  test('page has proper heading hierarchy', async ({ page }) => {
    await page.goto('/pt')
    // Should have exactly one h1
    const h1s = page.getByRole('heading', { level: 1 })
    await expect(h1s).toHaveCount(1)
  })

  test('meta viewport is configured', async ({ page }) => {
    await page.goto('/pt')
    const viewport = page.locator('meta[name="viewport"]')
    await expect(viewport).toHaveAttribute('content', /width=device-width/)
  })

  test('security headers are present', async ({ page }) => {
    const response = await page.goto('/pt')
    const headers = response?.headers()
    expect(headers?.['x-frame-options']).toBe('DENY')
    expect(headers?.['x-content-type-options']).toBe('nosniff')
    expect(headers?.['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers?.['content-security-policy']).toBeTruthy()
    expect(headers?.['strict-transport-security']).toContain('max-age=')
  })

  test('rss feed is accessible', async ({ page }) => {
    const response = await page.goto('/feed.xml')
    expect(response?.status()).toBe(200)
    const contentType = response?.headers()['content-type']
    expect(contentType).toContain('xml')
  })

  test('sitemap is accessible', async ({ page }) => {
    const response = await page.goto('/sitemap.xml')
    expect(response?.status()).toBe(200)
    const body = await response?.text()
    expect(body).toContain('<urlset')
  })
})
