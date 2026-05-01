import path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';

import { test, expect, type ElectronApplication } from '@playwright/test';
import { _electron as electron } from 'playwright';

const projectRoot = path.resolve(__dirname, '../../..');
const electronEntry = path.join(projectRoot, 'dist/main/index.js');

const launch = async (userDataPath: string, { purge }: { purge: boolean }): Promise<ElectronApplication> =>
  electron.launch({
    args: [
      electronEntry,
      '--no-sandbox',
      '--start-page=/',
      ...(purge ? ['--purge-database'] : []),
    ],
    env: {
      ...process.env,
      USER_DATA_PATH: userDataPath,
      HEADLESS: 'true',
      ELECTRON_DISABLE_SECURITY_WARNINGS: 'true',
      NODE_ENV: 'test',
    },
  });

test.describe('persistence across app restarts', () => {
  let userDataPath: string;

  test.beforeAll(async () => {
    userDataPath = await mkdtemp(path.join(tmpdir(), 'epw-persist-'));
  });

  test.afterAll(async () => {
    await rm(userDataPath, { recursive: true, force: true }).catch(() => {});
  });

  test('a todo created on first launch is still present after a restart', async () => {
    const app1 = await launch(userDataPath, { purge: true });
    try {
      const page = await app1.firstWindow();
      await page.waitForLoadState('domcontentloaded');
      await page.getByTestId('add-title').fill('Persistent task');
      await page.getByTestId('add-tags').fill('long-term');
      await page.getByTestId('add-submit').click();
      await expect(page.getByTestId('todo-list').getByText('Persistent task')).toBeVisible();
    } finally {
      await app1.close();
    }

    const app2 = await launch(userDataPath, { purge: false });
    try {
      const page = await app2.firstWindow();
      await page.waitForLoadState('domcontentloaded');

      await expect(page.getByTestId('todo-list').getByText('Persistent task')).toBeVisible();
      await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('1');

      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Persistent task' });
      await expect(item.getByText('#long-term')).toBeVisible();
    } finally {
      await app2.close();
    }
  });

  test('purging the database wipes all stored todos', async () => {
    const app1 = await launch(userDataPath, { purge: false });
    try {
      const page = await app1.firstWindow();
      await page.waitForLoadState('domcontentloaded');
      await page.getByTestId('add-title').fill('Soon to vanish');
      await page.getByTestId('add-submit').click();
      await expect(page.getByTestId('todo-list').getByText('Soon to vanish')).toBeVisible();
    } finally {
      await app1.close();
    }

    const app2 = await launch(userDataPath, { purge: true });
    try {
      const page = await app2.firstWindow();
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByTestId('empty-state')).toBeVisible();
      await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('0');
    } finally {
      await app2.close();
    }
  });
});
