import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when there is a mix of active, completed, and high-priority todos', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Low priority active', priority: 'low' }),
        buildTodo({ title: 'Medium priority active', priority: 'medium' }),
        buildTodo({ title: 'High priority active', priority: 'high' }),
      ],
    },
  });

  test.beforeEach(async ({ page }) => {
    const lowItem = page.getByTestId('todo-list').locator('li', { hasText: 'Low priority active' });
    await lowItem.locator('input[type="checkbox"]').check();
    await expect(lowItem).toHaveAttribute('data-completed', 'true');
  });

  test('all three todos are visible by default', async ({ page }) => {
    await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(3);
  });

  test.describe('and the user clicks the "Active" filter', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-status-active').click();
    });

    test('only the two active todos are shown', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(2);
    });

    test('the completed todo is hidden', async ({ page }) => {
      await expect(page.getByText('Low priority active')).toHaveCount(0);
    });

    test('the active filter button is pressed', async ({ page }) => {
      await expect(page.getByTestId('filter-status-active')).toHaveAttribute('aria-pressed', 'true');
    });
  });

  test.describe('and the user clicks the "Completed" filter', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-status-completed').click();
    });

    test('only the completed todo is shown', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(1);
      await expect(page.getByText('Low priority active')).toBeVisible();
    });
  });

  test.describe('and the user filters by high priority', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-priority').selectOption('high');
    });

    test('only the high-priority todo is visible', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(1);
      await expect(page.getByText('High priority active')).toBeVisible();
    });

    test.describe('and switches priority back to "Any"', () => {
      test.beforeEach(async ({ page }) => {
        await page.getByTestId('filter-priority').selectOption('all');
      });

      test('all three todos are visible again', async ({ page }) => {
        await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(3);
      });
    });
  });
});

test.describe('when no todos match the filter', () => {
  test.use({
    args: {
      seedTodos: [buildTodo({ title: 'Lonely todo', priority: 'low' })],
    },
  });

  test.beforeEach(async ({ page }) => {
    await page.getByTestId('filter-priority').selectOption('high');
  });

  test('the empty state is shown', async ({ page }) => {
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });
});
