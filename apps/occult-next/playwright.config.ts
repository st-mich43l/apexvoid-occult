import { defineConfig, devices } from '@playwright/test';
const previewCommand = process.env.PLAYWRIGHT_PREBUILT === '1'
  ? 'npm run preview -- --host 127.0.0.1'
  : 'VITE_ENABLE_DESIGN_SYSTEM=true npm run build && npm run preview -- --host 127.0.0.1';
export default defineConfig({
  testDir: './tests/e2e', testMatch: '**/*.pw.ts', timeout: 45000,
  use: { baseURL: 'http://127.0.0.1:5175' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ],
  webServer: { command: previewCommand, url: 'http://127.0.0.1:5175', reuseExistingServer: true, timeout: 120000 }
});
