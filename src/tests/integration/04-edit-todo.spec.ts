import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when a todo is seeded and the user opens the edit dialog', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({
          title: 'Original title',
          description: 'Original description',
          priority: 'low',
          tags: ['draft'],
        }),
      ],
    },
  });

  test.beforeEach(async ({ page }) => {
    await page.getByRole('button', { name: /Edit "Original title"/ }).click();
  });

  test('the edit dialog is visible', async ({ page }) => {
    await expect(page.getByTestId('edit-dialog')).toBeVisible();
  });

  test('the form pre-fills the existing title', async ({ page }) => {
    await expect(page.getByTestId('edit-title')).toHaveValue('Original title');
  });

  test('the form pre-fills the existing description', async ({ page }) => {
    await expect(page.getByTestId('edit-description')).toHaveValue('Original description');
  });

  test('the form pre-fills the existing tags as a CSV', async ({ page }) => {
    await expect(page.getByTestId('edit-tags')).toHaveValue('draft');
  });

  test.describe('and the user updates the title and saves', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('edit-title').fill('Updated title');
      await page.getByTestId('edit-priority').selectOption('high');
      await page.getByTestId('edit-tags').fill('work, urgent');
      await page.getByTestId('edit-save').click();
    });

    test('the dialog closes', async ({ page }) => {
      await expect(page.getByTestId('edit-dialog')).toHaveCount(0);
    });

    test('the list shows the new title', async ({ page }) => {
      await expect(page.getByText('Updated title')).toBeVisible();
    });

    test('the list no longer shows the old title', async ({ page }) => {
      await expect(page.getByText('Original title')).toHaveCount(0);
    });

    test('the priority chip switches to high', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Updated title' });
      await expect(item.locator('.todo__priority--high')).toBeVisible();
    });

    test('the new tags appear', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Updated title' });
      await expect(item.getByText('#work')).toBeVisible();
      await expect(item.getByText('#urgent')).toBeVisible();
    });

    test('the old tag is removed', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Updated title' });
      await expect(item.getByText('#draft')).toHaveCount(0);
    });
  });

  test.describe('and the user presses Escape', () => {
    test.beforeEach(async ({ page }) => {
      await page.keyboard.press('Escape');
    });

    test('the dialog closes without saving changes', async ({ page }) => {
      await expect(page.getByTestId('edit-dialog')).toHaveCount(0);
      await expect(page.getByText('Original title')).toBeVisible();
    });
  });

  test.describe('and the user clicks the backdrop', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('.dialog__backdrop').click({ position: { x: 5, y: 5 } });
    });

    test('the dialog closes without saving changes', async ({ page }) => {
      await expect(page.getByTestId('edit-dialog')).toHaveCount(0);
      await expect(page.getByText('Original title')).toBeVisible();
    });
  });

  test.describe('and the user clears the title', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('edit-title').fill('');
    });

    test('the save button is disabled', async ({ page }) => {
      await expect(page.getByTestId('edit-save')).toBeDisabled();
    });
  });
});
