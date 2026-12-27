import type { Page, Route } from '@playwright/test'
import { expect, expectNoSidewaysScroll, test } from './test.ts'
import { FILMS } from './tmdb.ts'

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

// Saved films: 2 and 8 are on Reelflix, 3 is only for rent.
async function openList(page: Page, ids: number[], services: (number | string)[] = [8]) {
  await page.addInitScript(
    ([films, mine]) => {
      localStorage.setItem('movie-night-picker:favorites', films)
      localStorage.setItem('movie-night-picker:services', mine)
    },
    [
      JSON.stringify(
        FILMS.filter(film => ids.includes(film.id)).map(({ id, title, year, rating }) => ({
          id,
          title,
          overview: '',
          releaseDate: `${year}-05-01`,
          rating,
          posterPath: null,
          backdropPath: `/still-${id}.jpg`,
        })),
      ),
      JSON.stringify(services),
    ],
  )
  await page.goto('./watchlist')
}

test('the watchlist shows where each film is, and picks only from my services', async ({ page }) => {
  await openList(page, [2, 3])

  const rows = page.getByRole('main').getByRole('listitem')

  await expect(rows).toHaveText([/Paris.*Yours: Reelflix/, /Orbit of Glass.*Rent or buy/])
  await expectNoSidewaysScroll(page)

  await page.getByRole('button', { name: 'Only on my services' }).click()
  await expect(page.getByText('Choosing from 1 film', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Pick for me' }).click()

  const dialog = page.getByRole('dialog')

  await expect(dialog.getByRole('heading')).toHaveText('Paris at Half Past Nine')
  // The only film there is, so there is nothing to spin for.
  await expect(dialog.getByRole('button', { name: 'Spin again' })).toHaveCount(0)
})

test('the watchlist says so when none of its films are on my services', async ({ page }) => {
  await openList(page, [3])
  await page.getByRole('button', { name: 'Only on my services' }).click()

  await expect(page.getByText('None of your saved films')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pick for me' })).toBeDisabled()

  await page.getByRole('button', { name: 'Only on my services' }).click()
  await expect(page.getByRole('button', { name: 'Pick for me' })).toBeEnabled()
})

test('a film whose services did not load can be checked again', async ({ page }) => {
  const url = 'https://api.themoviedb.org/3/movie/8/watch/providers*'
  const fail = (route: Route) => route.fulfill({ status: 404 })

  await page.route(url, fail)
  await openList(page, [2, 8])
  await page.getByRole('button', { name: 'Only on my services' }).click()

  await expect(page.getByText('Choosing from 1 film', { exact: true })).toBeVisible()
  await expect(page.getByText('Some films could not be checked')).toBeVisible()

  await page.unroute(url, fail)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('Choosing from 2 films')).toBeVisible()
  await expect(page.getByText('Some films could not be checked')).toHaveCount(0)
})

for (const [name, services] of [
  ['without services', []],
  ['with services that have no data', ['MEGOGO']],
] as const) {
  test(`${name} the watchlist picks from every film`, async ({ page }) => {
    await openList(page, [2, 3], [...services])

    await expect(page.getByRole('button', { name: 'Pick for me' })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Only on my services' })).toHaveCount(0)
    await expect(page.getByText('Rent or buy')).toHaveCount(services.length)
  })
}
