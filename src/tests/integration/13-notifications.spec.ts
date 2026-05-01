import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('IPC notifications: the main process pushes events to the renderer', () => {
  test.use({
    args: {
      seedTodos: [buildTodo({ title: 'Existing todo' })],
    },
  });

  test('a todo created via the form dispatches an onTodoCreated notification', async ({ page }) => {
    const captured = page.evaluate<string>(
      () =>
        new Promise<string>((resolve) => {
          window.electronAPI.onTodoCreated((todo) => resolve(todo.title));
        }),
    );

    await page.getByTestId('add-title').fill('Notification target');
    await page.getByTestId('add-submit').click();

    expect(await captured).toBe('Notification target');
  });

  test('a todo created via IPC also pushes an onTodoCreated notification', async ({ page }) => {
    const captured = page.evaluate<string>(
      () =>
        new Promise<string>((resolve) => {
          window.electronAPI.onTodoCreated((todo) => resolve(todo.title));
        }),
    );

    await page.evaluate(() => window.electronAPI.createTodo({ title: 'IPC-pushed' }));

    expect(await captured).toBe('IPC-pushed');
  });

  test('onTodosChanged fires whenever any mutation happens', async ({ page }) => {
    const counter = page.evaluate<number>(
      () =>
        new Promise<number>((resolve) => {
          let count = 0;
          window.electronAPI.onTodosChanged(() => {
            count += 1;
            if (count === 3) resolve(count);
          });
        }),
    );

    await page.evaluate(() => window.electronAPI.createTodo({ title: 'Change 1' }));
    await page.evaluate(() => window.electronAPI.createTodo({ title: 'Change 2' }));
    await page.evaluate(() => window.electronAPI.createTodo({ title: 'Change 3' }));

    expect(await counter).toBe(3);
  });
});
