import path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';

import { test as baseTest, type ElectronApplication, type Page } from '@playwright/test';
import { _electron as electron } from 'playwright';

import type { CreateTodoInput } from '@shared/types';

export interface LaunchArgs {
  startPage?: string;
  seedTodos?: CreateTodoInput[];
  purgeDatabase?: boolean;
  reuseUserDataPath?: string;
}

const projectRoot = path.resolve(__dirname, '../../..');
const electronEntry = path.join(projectRoot, 'dist/main/index.js');

const buildAppArgs = (args: LaunchArgs): string[] => {
  const cli = [
    electronEntry,
    '--no-sandbox',
    `--start-page=${args.startPage ?? '/'}`,
  ];
  if (args.purgeDatabase !== false) {
    cli.push('--purge-database');
  }
  if (args.seedTodos !== undefined && args.seedTodos.length > 0) {
    cli.push(`--seed-todos=${JSON.stringify(args.seedTodos)}`);
  }
  return cli;
};

export interface TestFixtures {
  args: LaunchArgs;
  app: ElectronApplication;
  page: Page;
  takeScreenshot: (name?: string) => Promise<void>;
}

const test = baseTest.extend<TestFixtures>({
  args: [{}, { option: true }],

  app: async ({ args }, use, testInfo) => {
    const userDataPath =
      args.reuseUserDataPath ?? (await mkdtemp(path.join(tmpdir(), 'epw-test-')));

    const app = await electron.launch({
      args: buildAppArgs(args),
      env: {
        ...process.env,
        USER_DATA_PATH: userDataPath,
        ELECTRON_DISABLE_SECURITY_WARNINGS: 'true',
        NODE_ENV: 'test',
      },
    });

    if (process.env.CI === undefined) {
      app.process().stdout?.on('data', (chunk) => {
        process.stdout.write(`[electron stdout] ${chunk}`);
      });
      app.process().stderr?.on('data', (chunk) => {
        process.stderr.write(`[electron stderr] ${chunk}`);
      });
    }

    await use(app);

    await app.close().catch(() => {});

    if (args.reuseUserDataPath === undefined) {
      await rm(userDataPath, { recursive: true, force: true }).catch(() => {});
    }

    if (testInfo.status !== testInfo.expectedStatus) {
      console.error(`[test failure] ${testInfo.title}`);
    }
  },

  page: async ({ app }, use, testInfo) => {
    const page = await app.firstWindow();
    await page.waitForLoadState('domcontentloaded');
    try {
      await use(page);
    } finally {
      try {
        await testInfo.attach('end-of-test', {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
      } catch {
        // ignore — page may already be closed
      }
    }
  },

  takeScreenshot: async ({ page }, use, testInfo) => {
    const takeScreenshot = async (name = 'screenshot'): Promise<void> => {
      await testInfo.attach(name, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    };
    await use(takeScreenshot);
  },
});

export default test;
export { expect } from '@playwright/test';
