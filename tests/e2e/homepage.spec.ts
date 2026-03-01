import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('loads in Portuguese (default locale)', async ({ page }) => {
    await page.goto('/pt')
    await expect(page).toHaveURL(/\/pt/)
    // Header logo
    await expect(page.getByRole('link', { name: /fábio/i })).toBeVisible()
    // Nav items in PT
    await expect(page.getByRole('link', { name: 'Casos de Estudo' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Blog' }).first()).toBeVisible()
    // Hero section
    const hero = page.getByRole('region', { name: 'Hero' })
    await expect(hero).toBeVisible()
    await expect(hero).toContainText('Senior Software Engineer')
    // CTA buttons
    await expect(page.getByRole('link', { name: 'Ver Casos de Estudo' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Entrar em contacto' })).toBeVisible()
  })

  test('loads in English', async ({ page }) => {
    await page.goto('/en')
    await expect(page).toHaveURL(/\/en/)
    // Nav items in EN
    await expect(page.getByRole('link', { name: 'Case Studies' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Blog' }).first()).toBeVisible()
    // Hero section
    const hero = page.getByRole('region', { name: 'Hero' })
    await expect(hero).toBeVisible()
    await expect(hero).toContainText('Senior Software Engineer')
    // CTA buttons in EN
    await expect(page.getByRole('link', { name: 'View Case Studies' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Get in touch' })).toBeVisible()
  })

  test('redirects / to /pt (default locale)', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/pt/)
  })

  test('contains structured data JSON-LD', async ({ page }) => {
    await page.goto('/pt')
    const jsonLd = page.locator('script[type="application/ld+json"]')
    await expect(jsonLd).toHaveCount(1)
    const content = await jsonLd.textContent()
    expect(content).toBeTruthy()
    const data = JSON.parse(content!)
    expect(data['@type']).toBe('Person')
  })

  test('has accessible page structure', async ({ page }) => {
    await page.goto('/pt')
    // Header landmark
    await expect(page.getByRole('banner')).toBeVisible()
    // Main content area
    await expect(page.getByRole('main')).toBeVisible()
    // Footer
    await expect(page.getByRole('contentinfo')).toBeVisible()
    // Skip-to-content or main nav
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
  })

  test('contact section is reachable via anchor link', async ({ page }) => {
    await page.goto('/pt')
    const contactSection = page.locator('#contact')
    await expect(contactSection).toBeVisible()
    await expect(contactSection).toContainText('Vamos conversar')
  })
})
