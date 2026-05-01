import test, { expect } from '../support/playwrightTest';

test.describe('when adding a todo via the form', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByTestId('add-title').fill('Write integration tests');
    await page.getByTestId('add-submit').click();
  });

  test('the new todo is rendered in the list', async ({ page }) => {
    await expect(page.getByTestId('todo-list').getByText('Write integration tests')).toBeVisible();
  });

  test('the empty state is hidden', async ({ page }) => {
    await expect(page.getByTestId('empty-state')).toHaveCount(0);
  });

  test('the total stat increments to 1', async ({ page }) => {
    await expect(page.getByTestId('stat-total').locator('.stat__value')).toHaveText('1');
  });

  test('the active stat increments to 1', async ({ page }) => {
    await expect(page.getByTestId('stat-active').locator('.stat__value')).toHaveText('1');
  });

  test('the title input clears for the next entry', async ({ page }) => {
    await expect(page.getByTestId('add-title')).toHaveValue('');
  });

  test('a creation toast appears', async ({ page }) => {
    await expect(page.getByTestId('toast')).toContainText('Added "Write integration tests"');
  });

  test.describe('and a second todo is added with high priority and a tag', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('add-title').fill('Ship release notes');
      await page.getByTestId('add-priority').selectOption('high');
      await page.getByTestId('add-tags').fill('work, urgent');
      await page.getByTestId('add-submit').click();
    });

    test('both todos appear in the list', async ({ page }) => {
      const list = page.getByTestId('todo-list');
      await expect(list.getByText('Write integration tests')).toBeVisible();
      await expect(list.getByText('Ship release notes')).toBeVisible();
    });

    test('the high-priority stat increments to 1', async ({ page }) => {
      await expect(page.getByTestId('stat-high-priority').locator('.stat__value')).toHaveText('1');
    });

    test('the new todo carries the high priority chip', async ({ page }) => {
      const newTodo = page.getByTestId('todo-list').locator('li', { hasText: 'Ship release notes' });
      await expect(newTodo.locator('.todo__priority--high')).toBeVisible();
    });

    test('both tags appear on the new todo', async ({ page }) => {
      const newTodo = page.getByTestId('todo-list').locator('li', { hasText: 'Ship release notes' });
      await expect(newTodo.getByText('#work')).toBeVisible();
      await expect(newTodo.getByText('#urgent')).toBeVisible();
    });
  });
});

test.describe('when the title is empty', () => {
  test('the submit button is disabled', async ({ page }) => {
    await expect(page.getByTestId('add-submit')).toBeDisabled();
  });
});

test.describe('when only whitespace is typed', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByTestId('add-title').fill('   ');
  });

  test('the submit button stays disabled', async ({ page }) => {
    await expect(page.getByTestId('add-submit')).toBeDisabled();
  });
});

test.describe('when Enter is pressed inside the title field', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByTestId('add-title').fill('Quick add via keyboard');
    await page.getByTestId('add-title').press('Enter');
  });

  test('the form submits and the todo appears', async ({ page }) => {
    await expect(page.getByTestId('todo-list').getByText('Quick add via keyboard')).toBeVisible();
  });
});
