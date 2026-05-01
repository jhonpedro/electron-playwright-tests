import test, { expect } from '../support/playwrightTest';
import type { ApiResponse, Todo, TodoStats } from '@shared/types';
import { buildTodo } from '../support/seedFactories';

test.describe('IPC bridge: invoking electronAPI directly from the renderer', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Seeded via CLI', priority: 'medium', tags: ['ipc'] }),
      ],
    },
  });

  test('listTodos returns the seeded todo', async ({ page }) => {
    const response = await page.evaluate<ApiResponse<Todo[]>>(() =>
      window.electronAPI.listTodos(undefined),
    );
    expect(response.ok).toBe(true);
    if (!response.ok) return;
    expect(response.data).toHaveLength(1);
    expect(response.data[0]?.title).toBe('Seeded via CLI');
    expect(response.data[0]?.tags).toEqual(['ipc']);
  });

  test('createTodo via IPC adds a row that the UI then renders', async ({ page }) => {
    const response = await page.evaluate<ApiResponse<Todo>>(() =>
      window.electronAPI.createTodo({
        title: 'Created via IPC',
        priority: 'high',
        tags: ['ipc', 'fast'],
      }),
    );
    expect(response.ok).toBe(true);

    await expect(page.getByTestId('todo-list').getByText('Created via IPC')).toBeVisible();
    const item = page.getByTestId('todo-list').locator('li', { hasText: 'Created via IPC' });
    await expect(item.getByText('#fast')).toBeVisible();
  });

  test('createTodo with empty title returns a structured failure', async ({ page }) => {
    const response = await page.evaluate<ApiResponse<Todo>>(() =>
      window.electronAPI.createTodo({ title: '   ' }),
    );
    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.error).toMatch(/title is required/i);
  });

  test('getStats reflects the seeded data', async ({ page }) => {
    const response = await page.evaluate<ApiResponse<TodoStats>>(() => window.electronAPI.getStats());
    expect(response.ok).toBe(true);
    if (!response.ok) return;
    expect(response.data.total).toBe(1);
    expect(response.data.active).toBe(1);
    expect(response.data.completed).toBe(0);
  });

  test('toggleTodo flips completed state via IPC', async ({ page }) => {
    const list = await page.evaluate<ApiResponse<Todo[]>>(() =>
      window.electronAPI.listTodos(undefined),
    );
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    const id = list.data[0]?.id;
    expect(typeof id).toBe('number');
    if (id === undefined) return;

    const toggle = await page.evaluate<ApiResponse<Todo>, number>(
      (todoId) => window.electronAPI.toggleTodo(todoId),
      id,
    );
    expect(toggle.ok).toBe(true);
    if (!toggle.ok) return;
    expect(toggle.data.completed).toBe(true);

    await expect(page.getByTestId('stat-completed').locator('.stat__value')).toHaveText('1');
  });

  test('getTestInitialisation returns the start page and seed config', async ({ page }) => {
    const response = await page.evaluate(() => window.electronAPI.getTestInitialisation());
    expect(response.ok).toBe(true);
    if (!response.ok) return;
    expect(response.data.startPage).toBe('/');
    expect(response.data.seedTodos).toEqual([
      expect.objectContaining({ title: 'Seeded via CLI', priority: 'medium' }),
    ]);
  });
});
