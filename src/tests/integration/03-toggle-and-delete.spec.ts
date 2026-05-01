import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when there are seeded todos', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Buy groceries', priority: 'medium' }),
        buildTodo({ title: 'Renew passport', priority: 'high' }),
      ],
    },
  });

  test('both seeded todos are visible', async ({ page }) => {
    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('Renew passport')).toBeVisible();
  });

  test.describe('and the user toggles "Buy groceries" complete', () => {
    test.beforeEach(async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Buy groceries' });
      await item.locator('input[type="checkbox"]').check();
    });

    test('its checkbox is checked', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Buy groceries' });
      await expect(item.locator('input[type="checkbox"]')).toBeChecked();
    });

    test('the item is marked completed visually', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Buy groceries' });
      await expect(item).toHaveAttribute('data-completed', 'true');
    });

    test('the active counter drops to 1', async ({ page }) => {
      await expect(page.getByTestId('stat-active').locator('.stat__value')).toHaveText('1');
    });

    test('the completed counter rises to 1', async ({ page }) => {
      await expect(page.getByTestId('stat-completed').locator('.stat__value')).toHaveText('1');
    });

    test.describe('and toggles it back to active', () => {
      test.beforeEach(async ({ page }) => {
        const item = page.getByTestId('todo-list').locator('li', { hasText: 'Buy groceries' });
        await item.locator('input[type="checkbox"]').uncheck();
      });

      test('the active counter returns to 2', async ({ page }) => {
        await expect(page.getByTestId('stat-active').locator('.stat__value')).toHaveText('2');
      });
    });
  });

  test.describe('and the user deletes "Renew passport"', () => {
    test.beforeEach(async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Renew passport' });
      await item.getByRole('button', { name: /Delete/ }).click();
    });

    test('the deleted item is no longer in the list', async ({ page }) => {
      await expect(page.getByText('Renew passport')).toHaveCount(0);
    });

    test('the remaining item is still visible', async ({ page }) => {
      await expect(page.getByText('Buy groceries')).toBeVisible();
    });

    test('the total counter drops to 1', async ({ page }) => {
      await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('1');
    });

    test('a deletion toast appears', async ({ page }) => {
      await expect(page.getByTestId('toast')).toHaveText('Todo deleted');
    });
  });
});
