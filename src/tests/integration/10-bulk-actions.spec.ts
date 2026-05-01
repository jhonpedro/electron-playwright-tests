import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when there are several seeded todos', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'First' }),
        buildTodo({ title: 'Second' }),
        buildTodo({ title: 'Third' }),
      ],
    },
  });

  test.describe('and the user clicks "Complete all active"', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('bulk-complete-all').click();
    });

    test('all three todos are marked complete', async ({ page }) => {
      await expect(page.getByTestId('stat-completed').locator('.stat__value')).toHaveText('3');
    });

    test('the active counter drops to 0', async ({ page }) => {
      await expect(page.getByTestId('stat-active').locator('.stat__value')).toHaveText('0');
    });

    test('the bulk complete-all button becomes disabled', async ({ page }) => {
      await expect(page.getByTestId('bulk-complete-all')).toBeDisabled();
    });

    test('a toast announces the count', async ({ page }) => {
      await expect(page.getByTestId('toast')).toContainText('Completed 3 todos');
    });

    test.describe('and "Clear completed" is clicked', () => {
      test.beforeEach(async ({ page }) => {
        await page.getByTestId('bulk-clear-completed').click();
      });

      test('the list is empty', async ({ page }) => {
        await expect(page.getByTestId('empty-state')).toBeVisible();
      });

      test('the total counter drops to 0', async ({ page }) => {
        await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('0');
      });
    });
  });
});
