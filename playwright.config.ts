import { defineConfig, devices } from '@playwright/test';

// Browser smoke tests. By default they start the Vite dev server. Set
// PLAYWRIGHT_BASE_URL to test another target (for example `netlify dev` on
// http://localhost:8889 or a deploy preview URL) without starting a server.
const externalBaseUrl = process.env['PLAYWRIGHT_BASE_URL'];
const baseURL = externalBaseUrl ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'off',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
  ...(externalBaseUrl
    ? {}
    : {
        webServer: {
          command: 'npx vite --port 5173 --strictPort',
          url: 'http://localhost:5173',
          reuseExistingServer: true,
          timeout: 60_000,
        },
      }),
});
