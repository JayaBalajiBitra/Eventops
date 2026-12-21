import { defineConfig } from '@playwright/test';

const database = process.env.MONGODB_TEST_URI;
if (!database || database !== 'mongodb://127.0.0.1:27018/eventops_test') {
  throw new Error('Browser tests require the isolated local eventops_test database on port 27018.');
}

const apiOrigin = 'http://127.0.0.1:3001';
const browserOrigin = 'http://127.0.0.1:5174';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: 45_000,
  use: {
    baseURL: browserOrigin,
    browserName: 'chromium',
    channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      name: 'Test API',
      command: 'tsx server/src/main.ts',
      url: `${apiOrigin}/api/health`,
      reuseExistingServer: false,
      env: {
        HOST: '127.0.0.1',
        PORT: '3001',
        NODE_ENV: 'test',
        CLIENT_ORIGIN: browserOrigin,
        MONGODB_TEST_URI: database,
      },
    },
    {
      name: 'Test client',
      command: 'npm run dev --workspace @eventops/client',
      url: browserOrigin,
      reuseExistingServer: false,
      env: { VITE_PORT: '5174', VITE_API_TARGET: apiOrigin },
    },
  ],
});
