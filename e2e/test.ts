import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { fakeInternet } from './tmdb.ts'

export { expect }

// Every page of every test: TMDB is the stand-in, and an error the site did not
// catch fails the test even when nothing looks wrong.
export const test = base.extend({
  page: async ({ page }, provide) => {
    const errors: Error[] = []

    page.on('pageerror', error => errors.push(error))
    await fakeInternet(page)
    await provide(page)
    expect(errors, 'uncaught errors on the page').toEqual([])
  },
})

// Nothing sticks out sideways, which on a phone makes the page wobble.
export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )

  expect(extra, 'pixels past the right edge').toBeLessThanOrEqual(0)
}
