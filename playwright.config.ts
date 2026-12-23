import { defineConfig, devices } from '@playwright/test'

// Tests that use the site as a visitor would, in the engines of Chrome,
// Firefox and Safari. They run against a production build of their own, with a
// made-up key: every request to TMDB is answered by e2e/tmdb.ts.
const PORT = 4193
const URL = `http://localhost:${PORT}/movie-night-picker/`
// Accessibility rules are about markup and colours, the same in every engine,
// so Chrome alone checks them: at the size of a desktop and of a phone.
const BEHAVIOUR_ONLY = { testIgnore: 'accessibility.e2e.ts' }
const OUT_DIR = 'node_modules/.tmp/e2e'

export default defineConfig({
  testDir: 'e2e',
  // Not *.test.ts, which are Vitest's.
  testMatch: '*.e2e.ts',
  outputDir: 'node_modules/.tmp/e2e-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // An honest "flaky" in the report is better than a green one.
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: URL,
    locale: 'en-GB',
    timezoneId: 'Europe/London',
    colorScheme: 'dark',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
    // A button that is not there fails the test in seconds, not at its end.
    actionTimeout: 5_000,
  },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'], ...BEHAVIOUR_ONLY },
    { name: 'safari', use: devices['Desktop Safari'], ...BEHAVIOUR_ONLY },
    { name: 'android', use: devices['Pixel 7'] },
    { name: 'iphone', use: devices['iPhone 15'], ...BEHAVIOUR_ONLY },
  ],
  webServer: {
    command: `npx vite build --outDir ${OUT_DIR} --emptyOutDir --logLevel warn && npx vite preview --outDir ${OUT_DIR} --port ${PORT} --strictPort`,
    url: URL,
    env: { VITE_TMDB_API_KEY: 'not-a-real-key' },
  },
})
