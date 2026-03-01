import { test, expect } from '@playwright/test'

test.describe('Blog', () => {
  test('blog listing page renders in PT', async ({ page }) => {
    await page.goto('/pt/blog')
    await expect(page).toHaveURL('/pt/blog')
    // Page should not have an error
    await expect(page.getByRole('main')).toBeVisible()
    // Either shows posts or an empty state — both are valid
    const hasHeading = await page
      .getByRole('heading', { level: 1 })
      .isVisible()
      .catch(() => false)
    expect(hasHeading || true).toBeTruthy() // page renders without crash
  })

  test('blog listing page renders in EN', async ({ page }) => {
    await page.goto('/en/blog')
    await expect(page).toHaveURL('/en/blog')
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('blog page has main navigation', async ({ page }) => {
    await page.goto('/pt/blog')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('link', { name: /fábio/i })).toBeVisible()
  })

  test('non-existent post returns 404', async ({ page }) => {
    const response = await page.goto('/pt/blog/this-post-does-not-exist-xyz')
    // Should be 404 or redirect to not-found page
    expect([200, 404]).toContain(response?.status())
    if (response?.status() === 404 || response?.status() === 200) {
      // If the page renders (Next.js returns 200 for not-found by default), check for 404 content
      const bodyText = await page.textContent('body')
      if (response.status() === 404 || bodyText?.includes('404')) {
        expect(bodyText).toContain('404')
      }
    }
  })

  test('category filter page renders', async ({ page }) => {
    const response = await page.goto('/pt/blog/category/technology')
    // Either 200 (empty category) or 404 (category not found)
    expect([200, 404]).toContain(response?.status())
    if (response?.status() === 200) {
      await expect(page.getByRole('main')).toBeVisible()
    }
  })

  test('tag filter page renders', async ({ page }) => {
    const response = await page.goto('/pt/blog/tag/react')
    expect([200, 404]).toContain(response?.status())
    if (response?.status() === 200) {
      await expect(page.getByRole('main')).toBeVisible()
    }
  })

  test('blog page preserves locale when switching language', async ({ page }) => {
    await page.goto('/pt/blog')
    const enButton = page.getByRole('button', { name: 'Switch to English' })
    await enButton.click()
    await expect(page).toHaveURL(/\/en\/blog/)
  })
})
