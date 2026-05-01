import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('keyboard shortcuts', () => {
  test.use({
    args: {
      seedTodos: [buildTodo({ title: 'Some todo' })],
    },
  });

  test.describe('when Ctrl+A is pressed outside the edit dialog', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('body').click({ position: { x: 1, y: 1 } });
      await page.keyboard.press('Control+a');
    });

    test('the title input gains focus', async ({ page }) => {
      await expect(page.getByTestId('add-title')).toBeFocused();
    });
  });

  test.describe('when the edit dialog is open and Escape is pressed', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('button', { name: /Edit "Some todo"/ }).click();
      await expect(page.getByTestId('edit-dialog')).toBeVisible();
      await page.keyboard.press('Escape');
    });

    test('the dialog closes', async ({ page }) => {
      await expect(page.getByTestId('edit-dialog')).toHaveCount(0);
    });
  });

  test.describe('when typing then pressing Enter inside the title field', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('add-title').focus();
      await page.keyboard.type('Typed via keyboard');
      await page.keyboard.press('Enter');
    });

    test('a new todo is created', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByText('Typed via keyboard')).toBeVisible();
    });
  });
});
