import os from 'node:os';

import { defineConfig } from '@playwright/test';

const localWorkers = Math.max(2, Math.floor(os.cpus().length / 2));

export default defineConfig({
  globalSetup: './src/tests/support/globalSetup.ts',
  testDir: './src/tests/integration',
  testMatch: '*.spec.ts',
  outputDir: './tmp/test-results',
  forbidOnly: process.env.CI !== undefined,
  reporter:
    process.env.CI !== undefined
      ? [['dot'], ['html', { open: 'never', outputFolder: 'tmp/playwright-report' }]]
      : [['list'], ['html', { open: 'never', outputFolder: 'tmp/playwright-report' }]],
  fullyParallel: true,
  workers: process.env.CI !== undefined ? 2 : localWorkers,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
});
