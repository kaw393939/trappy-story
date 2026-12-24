import { defineConfig } from '@playwright/test'
const baseURL = process.env.SITE_URL || 'http://localhost:3117/trappy-story/'
export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: { baseURL, channel: 'chrome', reducedMotion: 'reduce', actionTimeout: 7000 },
  webServer: process.env.SITE_URL
    ? undefined
    : { command: 'npm run dev -- -p 3117', url: baseURL, reuseExistingServer: true },
})
