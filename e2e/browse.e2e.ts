import { expect, expectNoSidewaysScroll, test } from './test.ts'
import { breakTmdb } from './tmdb.ts'

test('the home page leads to a film, and Back returns', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Last Projectionist')
  await expectNoSidewaysScroll(page)

  await page.getByRole('article').filter({ hasText: 'Orbit of Glass' }).getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orbit of Glass')
  await expect(page).toHaveTitle(/Orbit of Glass/)
  await expectNoSidewaysScroll(page)

  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Last Projectionist')
})

test('scrolling down loads more films', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('article').first()).toBeVisible()
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
  // On the second page of the list.
  await expect(page.getByRole('article').filter({ hasText: 'The Night Cinema' })).toBeVisible()
})

test('a film page shows its facts and where to watch it', async ({ page }) => {
  await page.goto('./movie/2')
  await expect(page.getByRole('main')).toContainText('Max Aperture')
  await expect(page.getByRole('main')).toContainText('1h 44m')
  await expect(page.getByRole('link', { name: 'Reelflix' })).toBeVisible()

  await page.getByRole('button', { name: /^Country/ }).click()
  await page.getByRole('option', { name: 'Ukraine' }).click()
  await expect(page.getByRole('link', { name: 'Reelflix' })).toBeHidden()
  await expect(page.getByText('It is available in: United Kingdom')).toBeVisible()
})

test('unknown films and pages say so', async ({ page }) => {
  await page.goto('./movie/999')
  await expect(page.getByRole('heading', { name: 'Movie not found' })).toBeVisible()
  await page.goto('./no-such-page')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})

test('when TMDB is down, trying again helps', async ({ page }) => {
  const repair = await breakTmdb(page)

  await page.goto('./movie/2')
  // The site tries three times on its own first.
  await expect(page.getByRole('alert').first()).toBeVisible({ timeout: 15_000 })
  await repair()
  await page.getByRole('button', { name: 'Try again' }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paris at Half Past Nine')
})

test('the language and the theme survive a reload', async ({ page }) => {
  await page.goto('./movie/2')
  await page.getByRole('button', { name: 'UA — українською' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Париж о пів на десяту')
  await page.getByRole('button', { name: 'Увімкнути світлу тему' }).click()

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Париж о пів на десяту')
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test.describe('with motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('the theme changes through a shutter, however fast it is pressed', async ({ page }) => {
    const html = page.locator('html')

    await page.goto('./watchlist')
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await expect(html).toHaveAttribute('data-theme', 'light')
    // The shutter is put away once it has opened.
    await expect(page.locator('[data-shutter]')).not.toBeAttached()
    await expect(html).not.toHaveAttribute('data-shutter-opens')

    await page.getByRole('button', { name: 'Switch to dark theme' }).dblclick()
    await expect(page.locator('[data-shutter]')).not.toBeAttached()
    await expect(html).toHaveAttribute('data-theme', 'light')
  })
})

test.describe('for a visitor from Ukraine', () => {
  test.use({ locale: 'uk-UA', timezoneId: 'Europe/Kyiv' })

  test('the site starts in Ukrainian, with English where there is no translation', async ({
    page,
  }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Популярне зараз' })).toBeVisible()
    await page.goto('./movie/12')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Night Cinema')
    await expect(page.getByRole('button', { name: 'Країна: Україна' })).toBeVisible()
  })
})
