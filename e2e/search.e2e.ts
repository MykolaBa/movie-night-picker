import { expect, expectNoSidewaysScroll, test } from './test.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Search and filter movies' }).click()
})

test('finds a film by name and keeps the results for the way back', async ({ page }) => {
  const dialog = page.getByRole('dialog')

  await expect(dialog.getByRole('searchbox')).toBeFocused()
  await dialog.getByRole('searchbox').fill('station')
  await expect(dialog.getByRole('listitem')).toHaveCount(1)
  await expectNoSidewaysScroll(page)

  await dialog.getByRole('link', { name: /Moonlight Station/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Moonlight Station')

  await page.goBack()
  await expect(dialog.getByRole('searchbox')).toHaveValue('station')
  await expect(dialog.getByRole('link', { name: /Moonlight Station/ })).toBeVisible()
})

test('filters by genre with the keyboard alone', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  const genre = dialog.getByRole('button', { name: /^Genre/ })

  await expect(dialog.getByRole('link', { name: /Coffee for Two/ })).toBeVisible()
  // The options are there once the genres have loaded.
  await genre.focus()
  await page.keyboard.press('Enter')
  await expect(dialog.getByRole('option')).toHaveCount(6)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')

  await expect(genre).toHaveAccessibleName('Genre: Comedy')
  await expect(genre).toBeFocused()
  await expect(dialog.getByRole('listitem')).toHaveCount(2)
  await expect(page).toHaveURL(/genre=35/)
})

test('says when nothing is found, and Escape closes it', async ({ page }) => {
  const dialog = page.getByRole('dialog')

  await dialog.getByRole('searchbox').fill('zzz')
  await expect(dialog.getByText('No movies found')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Search and filter movies' })).toBeFocused()
})
