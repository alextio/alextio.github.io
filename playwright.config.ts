import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
const MOBILE_SPEC = /mobile\.spec\.ts$/;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    actionTimeout: 5_000,
  },
  projects: [
    { name: 'chromium', testIgnore: MOBILE_SPEC, use: { ...devices['Desktop Chrome'] } },
    // iPhones use WebKit in every browser; Pixel is Chromium at phone size with touch.
    { name: 'mobile-safari', testMatch: MOBILE_SPEC, use: { ...devices['iPhone 14'] } },
    { name: 'mobile-chrome', testMatch: MOBILE_SPEC, use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
