import { defineConfig } from '@playwright/test';

// npm run test:e2e: pehle build, phir built site (out/) par test.
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  webServer: { command: 'node e2e/serve.mjs', url: 'http://localhost:3100', reuseExistingServer: false },
});
