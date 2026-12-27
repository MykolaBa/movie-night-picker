import { AxeBuilder } from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, test } from './test.ts'

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const BILL = 'lead-2_dark-4_classic-5_short-6_wild-3'

// `shows` is on screen once the page is ready: an empty page breaks no rules.
const SCREENS: {
  name: string
  path: string
  shows: string
  act?: (page: Page) => Promise<void>
}[] = [
  { name: 'home', path: './', shows: 'Orbit of Glass' },
  {
    name: 'home with services',
    path: './',
    shows: 'Reelflix',
    act: async page => {
      await page.getByRole('button', { name: 'Reelflix' }).click()
      await expect(page.getByText('Yours: Reelflix').first()).toBeVisible()
      await page.waitForLoadState('networkidle')
    },
  },
  { name: 'film', path: './movie/2', shows: 'Max Aperture' },
  { name: 'search', path: './?search=open', shows: 'Coffee for Two' },
  {
    name: 'open menu',
    path: './?search=open',
    shows: 'Coffee for Two',
    act: page => page.getByRole('button', { name: /^Genre/ }).click(),
  },
  { name: 'empty watchlist', path: './watchlist', shows: 'Cast a film for tonight' },
  { name: 'evening script', path: './pick', shows: 'INT. LIVING ROOM' },
  {
    name: 'evening script with services',
    path: './pick?where=mine',
    shows: 'Reelflix',
    act: async page => {
      await page.getByRole('button', { name: 'Reelflix' }).click()
      await expect(page.locator('body')).toContainText('We look here first')
    },
  },
  {
    name: 'evening bill with services',
    path: './pick?where=mine',
    shows: 'Reelflix',
    act: async page => {
      await page.getByRole('button', { name: 'Reelflix' }).click()
      await page.getByRole('button', { name: 'Make the bill' }).click()
      await expect(page.getByText('Yours: Reelflix').first()).toBeVisible()
      await page.waitForLoadState('networkidle')
    },
  },
  { name: 'evening without films', path: './pick?after=love&time=30&films=', shows: 'does not fit' },
  { name: 'evening bill', path: `./pick?films=${BILL}`, shows: 'Orbit of Glass' },
  { name: 'evening duel', path: `./pick?films=${BILL}&duel=1`, shows: 'Duel 2 of 4' },
  { name: 'evening winner', path: `./pick?films=${BILL}&duel=0000`, shows: 'wins with 4 duels' },
  { name: 'page not found', path: './no-such-page', shows: 'Page not found' },
]

for (const colorScheme of ['dark', 'light'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const { name, path, shows, act } of SCREENS) {
      test(`${name} meets WCAG AA`, async ({ page }) => {
        await page.goto(path)
        await expect(page.locator('body')).toContainText(shows)
        await page.waitForLoadState('networkidle')
        await act?.(page)
        // Colours are measured once everything has faded in.
        await page.evaluate(() =>
          Promise.all(
            document
              .getAnimations()
              .filter(({ effect }) => effect?.getComputedTiming().iterations !== Infinity)
              .map(({ finished }) => finished.catch(() => undefined)),
          ),
        )

        const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze()

        expect(
          violations.map(({ id, help, nodes }) => ({
            id,
            help,
            nodes: nodes.map(({ html, failureSummary }) => `${html}\n${failureSummary}`),
          })),
        ).toEqual([])
      })
    }
  })
}
