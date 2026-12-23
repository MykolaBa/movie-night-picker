import type { Page } from '@playwright/test'
import { expect, expectNoSidewaysScroll, test } from './test.ts'

async function save(page: Page, ...titles: string[]) {
  await page.goto('./')

  for (const title of titles) {
    await page
      .getByRole('article')
      .filter({ hasText: title })
      .getByRole('button', { name: 'Add to watchlist' })
      .click()
  }
}

test('saved films survive a reload, can be sorted and removed', async ({ page }) => {
  await save(page, 'Orbit of Glass', 'My Neighbour the Cloud')
  await page.reload()
  await expect(page.getByLabel('2 saved')).toBeVisible()

  await page.goto('./watchlist')
  const rows = page.getByRole('main').getByRole('listitem')

  await expect(rows).toHaveText([/Orbit of Glass/, /My Neighbour the Cloud/])
  await expectNoSidewaysScroll(page)

  await page.getByRole('main').getByRole('button', { name: /Order added/ }).click()
  await page.getByRole('option', { name: 'Shortest first' }).click()
  await expect(rows).toHaveText([/My Neighbour the Cloud/, /Orbit of Glass/])

  await page.getByRole('button', { name: 'Remove Orbit of Glass from watchlist' }).click()
  await expect(rows).toHaveText([/My Neighbour the Cloud/])
})

test('"Pick for me" chooses one of the saved films', async ({ page }) => {
  await save(page, 'Orbit of Glass', 'My Neighbour the Cloud')
  await page.goto('./watchlist')
  await page.getByRole('button', { name: 'Pick for me' }).click()

  const dialog = page.getByRole('dialog')

  await expect(dialog.getByRole('heading')).toHaveText(/Orbit of Glass|My Neighbour the Cloud/)
  await dialog.getByRole('link', { name: 'Watch this tonight' }).click()
  await expect(page).toHaveURL(/\/movie\/(3|8)$/)
})

test('an empty list offers to cast a film', async ({ page }) => {
  await page.goto('./watchlist')
  await page.getByRole('link', { name: 'Cast a film for tonight' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Write the script of your evening')
})
