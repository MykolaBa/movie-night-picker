import { expect, expectNoSidewaysScroll, test } from './test.ts'

test('marked services show what can be watched, and are remembered', async ({ page }) => {
  await page.goto('./')

  const section = page.locator('section').filter({ hasText: 'On my services' })
  const service = section.getByRole('button', { name: 'Reelflix' })

  await expect(service).toHaveAttribute('aria-pressed', 'false')
  await expect(section.getByRole('article')).toHaveCount(0)

  await service.click()
  await expect(section.getByRole('article')).toHaveCount(6)
  await expect(section.getByText('Yours: Reelflix')).toHaveCount(6)
  // Only for rent, which no subscription covers.
  await expect(page.getByRole('article').filter({ hasText: 'Orbit of Glass' })).toContainText(
    'Rent or buy',
  )
  await expectNoSidewaysScroll(page)

  await section.getByRole('button', { name: 'Pick for me' }).click()
  await expect(page.getByRole('link', { name: 'Watch this tonight' })).toBeVisible()
  await page.keyboard.press('Escape')

  await page.goto('./movie/2')
  await expect(page.getByRole('link', { name: 'Reelflix' })).toContainText('yours')

  await page.goto('./')
  await expect(service).toHaveAttribute('aria-pressed', 'true')
  await service.click()
  await expect(section.getByRole('article')).toHaveCount(0)
  await expect(page.getByText('Rent or buy')).toHaveCount(0)
})

test('services without data only get a search link', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: /^Country/ }).click()
  await page.getByRole('option', { name: 'Ukraine' }).click()
  await page.getByRole('button', { name: 'MEGOGO' }).click()

  const link = page.getByRole('link', { name: 'Search MEGOGO for “Orbit of Glass”' })

  await expect(link).toHaveAttribute('href', /megogo\.net.*q=Orbit%20of%20Glass$/)
  await expect(page.getByText('There is no data on what MEGOGO has')).toBeVisible()
  await expectNoSidewaysScroll(page)
})
