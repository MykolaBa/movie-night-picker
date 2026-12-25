import { expect, expectNoSidewaysScroll, test } from './test.ts'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T20:40:00Z'))
  // The bill is cast at random from those that fit; here, in TMDB's order.
  await page.addInitScript(() => {
    Math.random = () => 0
  })
})

test('the answers write the script', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Fall in love' }).click()

  const script = page.getByRole('region', { name: 'The script' })
  const slider = page.getByRole('slider', { name: 'How much time is there?' })

  await expect(page.getByRole('radio', { name: 'Fall in love' })).toBeChecked()
  await expect(script).toContainText('INT. LIVING ROOM — EVENING')
  await expect(script).toContainText('The clock says 20:40')
  await expect(script).toContainText('no later than 22:40')
  await expectNoSidewaysScroll(page)

  await page.getByRole('radio', { name: 'With kids' }).check()
  await expect(script).toContainText('Grown-ups and children')
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuetext', '2h 5m, over by 22:45')
  await page.keyboard.press('Home')
  await expect(script).toContainText('There is only time for a short.')
})

test('from the script to the bill, the duel and the winner', async ({ page }) => {
  await page.goto('./pick?after=love')
  await page.getByRole('button', { name: 'Make the bill' }).click()

  // One film fits each role, but for the ones TMDB should not have offered.
  const main = page.getByRole('main')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paris at Half Past Nine')
  await expect(main.getByRole('article')).toHaveText([
    /Dark horseLetters to the Lighthouse/,
    /ClassicA Waltz in the Rain/,
    /Short and sweetCoffee for Two/,
    /The gambleOrbit of Glass/,
  ])
  await expect(main).toContainText('good for two. Credits at 22:24')
  await expect(main).toContainText('68 years old and still rated 7.9')
  await expect(main).not.toContainText('The Endless Wedding')
  await expectNoSidewaysScroll(page)

  await page.getByRole('button', { name: 'Start the duel' }).click()
  await expect(main).toContainText('Duel 1 of 4')
  await expectNoSidewaysScroll(page)
  await page.getByRole('button', { name: 'This one: Coffee for Two' }).click()
  await expect(main).toContainText('Duel 2 of 4')
  await expect(main).toContainText('Winner of the last duel')

  // Back takes the choice back.
  await page.goBack()

  for (const round of [1, 2, 3, 4]) {
    await expect(main).toContainText(`Duel ${round} of 4`)
    await page.getByRole('button', { name: 'This one: Orbit of Glass' }).click()
  }

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orbit of Glass')
  await expect(main).toContainText('The gamble wins with 4 duels.')

  // The whole game is in the address.
  await page.reload()
  await expect(main).toContainText('The gamble wins with 4 duels.')

  await page.getByRole('link', { name: 'Where to watch' }).click()
  await expect(page.getByRole('heading', { name: 'Where to watch' })).toBeInViewport()
  await page.goBack()
  await expect(main).toContainText('The gamble wins with 4 duels.')
})

test('the tab is named after the screen', async ({ page }) => {
  await page.goto('./pick?after=love')
  await expect(page).toHaveTitle(/^Write the script of your evening/)
  await page.getByRole('button', { name: 'Make the bill' }).click()
  await expect(page).toHaveTitle(/^Tonight's bill/)
  await page.getByRole('button', { name: 'Start the duel' }).click()

  for (const round of [1, 2, 3, 4]) {
    await expect(page).toHaveTitle(new RegExp(`^Duel ${round} of 4`))
    await page.getByRole('button', { name: 'This one: Orbit of Glass' }).click()
  }

  await expect(page).toHaveTitle(/^Orbit of Glass/)
})

test('the lights go down while the bill is cast, and Back returns to the answers', async ({
  page,
}) => {
  await page.goto('./pick')
  await page.getByRole('radio', { name: 'Surprise me' }).check()
  await page.getByRole('radio', { name: 'Fall in love' }).check()
  await page.getByRole('button', { name: 'Make the bill' }).click()

  // At once, in place of the script, and from its top.
  await expect(page.getByRole('heading', { name: 'Casting…' })).toBeInViewport()
  await expect(page.getByRole('slider')).toBeHidden()

  await expect(page.getByRole('button', { name: 'Start the duel' })).toBeVisible()

  // The bill must not scroll to where the script was while it is still shown.
  await page.evaluate(() => {
    addEventListener('scroll', () => {
      if (scrollY > 0) {
        document.documentElement.dataset.jumped = 'yes'
      }
    })
  })
  await page.goBack()
  await expect(page.getByRole('radio', { name: 'Surprise me' })).toBeChecked()
  await expect(page.locator('html')).not.toHaveAttribute('data-jumped')
})

test('the time stays in place while the slider moves', async ({ page }) => {
  await page.goto('./pick')

  const slider = page.getByRole('slider')
  const end = page.getByText('over by').first()

  await slider.focus()
  await page.keyboard.press('Home')
  await page.evaluate(() => document.fonts.ready)

  const before = await end.boundingBox()

  // From 30 minutes past the hour, where the words get longer.
  for (let step = 0; step < 8; step++) {
    await page.keyboard.press('ArrowRight')

    const now = await end.boundingBox()

    expect(now?.y).toBe(before?.y)
    expect(Math.abs((now?.x ?? 0) - (before?.x ?? 0))).toBeLessThan(2)
  }
})

test('a film can be replaced until nobody is left', async ({ page }) => {
  await page.goto('./pick?after=love')
  await page.getByRole('button', { name: 'Make the bill' }).click()

  const dark = page.getByRole('article').first()
  const before = await dark.getByRole('heading').innerText()

  await dark.getByRole('button', { name: /^Replace/ }).click()
  await expect(dark.getByRole('heading')).not.toHaveText(before, { ignoreCase: true })
  await dark.getByRole('button', { name: /^Replace/ }).click()
  await expect(dark.getByRole('button', { name: 'Nobody else to cast' })).toBeVisible()
})

test('offers more time when nothing is short enough', async ({ page }) => {
  await page.goto('./pick?after=love&time=30')
  await page.getByRole('button', { name: 'Make the bill' }).click()
  await expect(page.getByRole('heading', { name: 'The script does not fit in 30m' })).toBeVisible()
  await page.getByRole('button', { name: 'Give it 45m' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One Stop Romance')
})

test.describe('with motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('the duel keeps up with quick choices', async ({ page }) => {
    await page.goto('./pick?films=lead-2_dark-4_classic-5_short-6_wild-3&duel=')

    // Without waiting for the films to finish moving.
    for (const round of [1, 2, 3, 4]) {
      await expect(page.getByRole('main')).toContainText(`Duel ${round} of 4`)
      await page.getByRole('button', { name: 'This one: Orbit of Glass' }).click()
    }

    await expect(page.getByRole('main')).toContainText('The gamble wins with 4 duels.')
  })
})
