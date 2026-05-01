import test, { expect } from '../support/playwrightTest';

test.describe('when the app launches with an empty database', () => {
  test('the title bar shows "Todos"', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Todos' })).toBeVisible();
  });

  test('the empty state is shown', async ({ page }) => {
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  test('the active count is 0 active', async ({ page }) => {
    await expect(page.getByTestId('active-count')).toHaveText(/0 active/);
  });

  test('all stat counters start at 0', async ({ page }) => {
    await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('0');
    await expect(page.getByTestId('stat-active').locator('.stat__value')).toHaveText('0');
    await expect(page.getByTestId('stat-completed').locator('.stat__value')).toHaveText('0');
    await expect(page.getByTestId('stat-overdue').locator('.stat__value')).toHaveText('0');
  });

  test('the bulk action buttons are disabled', async ({ page }) => {
    await expect(page.getByTestId('bulk-complete-all')).toBeDisabled();
    await expect(page.getByTestId('bulk-clear-completed')).toBeDisabled();
  });
});
