import { test, expect } from '@playwright/test'

test.describe('404 Not Found Page', () => {
  test('shows 404 page for unknown PT route', async ({ page }) => {
    const response = await page.goto('/pt/this-page-does-not-exist-xyz-abc')
    // Next.js app router returns 404 status for not-found pages
    expect(response?.status()).toBe(404)
    await expect(page.getByText('404')).toBeVisible()
    await expect(page.getByRole('heading', { name: /Página não encontrada/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /Voltar|Back/i })).toBeVisible()
  })

  test('shows 404 page for unknown EN route', async ({ page }) => {
    const response = await page.goto('/en/this-page-does-not-exist-xyz-abc')
    expect(response?.status()).toBe(404)
    await expect(page.getByText('404')).toBeVisible()
    await expect(page.getByRole('heading', { name: /Page not found/i })).toBeVisible()
  })

  test('404 page back link goes to homepage', async ({ page }) => {
    await page.goto('/pt/this-page-does-not-exist-xyz-abc')
    const backLink = page.getByRole('link', { name: /Início|Back/i })
    await backLink.click()
    await expect(page).toHaveURL(/\/pt/)
  })

  test('404 page still has site header', async ({ page }) => {
    await page.goto('/pt/this-page-does-not-exist-xyz-abc')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('link', { name: /fábio/i })).toBeVisible()
  })
})
