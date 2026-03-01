import { test, expect } from '@playwright/test'

test.describe('Command Palette', () => {
  test('trigger button is visible on desktop', async ({ page }) => {
    await page.goto('/pt')
    // CommandPaletteTrigger renders as a button with aria-label from t('trigger') = "Pesquisar"/"Search"
    const trigger = page
      .getByRole('button', { name: /Pesquisar|Search/i })
      .or(page.locator('button[aria-keyshortcuts]'))
    await expect(trigger).toBeVisible()
  })

  test('opens with ⌘K keyboard shortcut', async ({ page }) => {
    await page.goto('/pt')

    // Open command palette with Ctrl+K (Meta+K on Mac)
    await page.keyboard.press('Control+k')

    // Dialog/combobox should appear
    const dialog = page
      .getByRole('dialog')
      .or(page.locator('[role="combobox"]'))
      .or(page.locator('input[placeholder*="Pesquisar"], input[placeholder*="Search"]'))
    await expect(dialog.first()).toBeVisible({ timeout: 2000 })
  })

  test('closes with Escape key', async ({ page }) => {
    await page.goto('/pt')
    await page.keyboard.press('Control+k')

    // Wait for palette to open
    const input = page.locator('input[placeholder*="Pesquisar"], input[placeholder*="Search"]')
    await expect(input.first()).toBeVisible({ timeout: 2000 })

    // Press Escape to close
    await page.keyboard.press('Escape')

    // Palette should no longer be visible
    await expect(input.first()).not.toBeVisible({ timeout: 1000 })
  })

  test('opens via trigger button click', async ({ page }) => {
    await page.goto('/pt')

    const trigger = page
      .getByRole('button', { name: /Pesquisar|Search/i })
      .or(page.locator('button[aria-keyshortcuts]'))
    await trigger.first().click()

    // Command palette input should appear
    const paletteInput = page.locator(
      'input[placeholder*="Pesquisar"], input[placeholder*="Search"]',
    )
    await expect(paletteInput.first()).toBeVisible({ timeout: 2000 })
  })

  test('shows navigation items when opened', async ({ page }) => {
    await page.goto('/pt')
    await page.keyboard.press('Control+k')

    // Should show navigation group
    const navGroup = page.getByText(/Navegação|Navigation/i)
    await expect(navGroup.first()).toBeVisible({ timeout: 2000 })
  })

  test('command palette trigger has keyboard shortcut hint', async ({ page }) => {
    await page.goto('/pt')
    const trigger = page.locator('button[aria-keyshortcuts]')
    await expect(trigger).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Meta+k Control+k')
  })
})
