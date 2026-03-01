import { test, expect } from '@playwright/test'

test.describe('Navigation and Locale Switching', () => {
  test('switches from Portuguese to English', async ({ page }) => {
    await page.goto('/pt')
    // Verify we are in PT
    await expect(page.getByRole('link', { name: 'Casos de Estudo' })).toBeVisible()

    // Click EN locale button
    const enButton = page.getByRole('button', { name: 'Switch to English' })
    await enButton.click()

    // Should navigate to /en
    await expect(page).toHaveURL(/\/en/)
    await expect(page.getByRole('link', { name: 'Case Studies' })).toBeVisible()
  })

  test('switches from English to Portuguese', async ({ page }) => {
    await page.goto('/en')
    await expect(page.getByRole('link', { name: 'Case Studies' })).toBeVisible()

    const ptButton = page.getByRole('button', { name: 'Switch to Português' })
    await ptButton.click()

    await expect(page).toHaveURL(/\/pt/)
    await expect(page.getByRole('link', { name: 'Casos de Estudo' })).toBeVisible()
  })

  test('locale switcher buttons reflect current locale', async ({ page }) => {
    await page.goto('/pt')
    const ptButton = page.getByRole('button', { name: 'Switch to Português' })
    const enButton = page.getByRole('button', { name: 'Switch to English' })

    // PT button should be "pressed"
    await expect(ptButton).toHaveAttribute('aria-pressed', 'true')
    await expect(enButton).toHaveAttribute('aria-pressed', 'false')

    await enButton.click()

    await expect(enButton).toHaveAttribute('aria-pressed', 'true')
    await expect(ptButton).toHaveAttribute('aria-pressed', 'false')
  })

  test('navigates to blog page', async ({ page }) => {
    await page.goto('/pt')
    await page.getByRole('link', { name: 'Blog' }).first().click()
    await expect(page).toHaveURL(/\/pt\/blog/)
    await expect(page).toHaveTitle(/Blog|Fábio/)
  })

  test('navigates to case studies page', async ({ page }) => {
    await page.goto('/pt')
    await page.getByRole('link', { name: 'Casos de Estudo' }).click()
    await expect(page).toHaveURL(/\/pt\/cases/)
  })

  test('navigates to contact section from header CTA', async ({ page }) => {
    await page.goto('/pt')
    // The header "Contacto" link points to /#contact
    const contactLink = page.getByRole('link', { name: 'Contacto' }).first()
    await contactLink.click()
    // Should stay on homepage and scroll to #contact
    await expect(page).toHaveURL(/\/pt.*#contact/)
    await expect(page.locator('#contact')).toBeInViewport()
  })

  test('logo link navigates to homepage', async ({ page }) => {
    await page.goto('/pt/blog')
    await page.getByRole('link', { name: /fábio/i }).click()
    await expect(page).toHaveURL(/\/pt$|\/pt\/$/)
  })
})
