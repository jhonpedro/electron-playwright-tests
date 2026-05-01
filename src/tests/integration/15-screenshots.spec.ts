import test, { expect } from '../support/playwrightTest';
import { buildTodo, NEXT_WEEK, YESTERDAY } from '../support/seedFactories';

test.describe('artefacts: screenshots and HTML snapshots', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Pay overdue bill', priority: 'high', dueDate: YESTERDAY }),
        buildTodo({ title: 'Plan weekend trip', priority: 'low', dueDate: NEXT_WEEK }),
        buildTodo({ title: 'Long-running chore', priority: 'medium' }),
      ],
    },
  });

  test('attaches a full-page screenshot of the populated list', async ({ page, takeScreenshot }) => {
    await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(3);
    await takeScreenshot('populated-list');
  });

  test('attaches a screenshot of the open edit dialog', async ({ page, takeScreenshot }) => {
    await page.getByRole('button', { name: /Edit "Pay overdue bill"/ }).click();
    await expect(page.getByTestId('edit-dialog')).toBeVisible();
    await takeScreenshot('edit-dialog-open');
  });

  test('attaches the rendered HTML of a single todo', async ({ page }, testInfo) => {
    const item = page.getByTestId('todo-list').locator('li', { hasText: 'Pay overdue bill' });
    const html = await item.evaluate((node) => node.outerHTML);
    await testInfo.attach('overdue-todo.html', { body: html, contentType: 'text/html' });
    expect(html).toContain('Pay overdue bill');
    expect(html).toContain('todo--high');
    expect(html).toContain('todo--overdue');
  });
});
