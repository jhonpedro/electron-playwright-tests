import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when there are todos with distinctive titles and descriptions', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Buy groceries', description: 'Eggs and milk' }),
        buildTodo({ title: 'Schedule dentist appointment', description: 'Annual checkup' }),
        buildTodo({ title: 'Renew library books' }),
      ],
    },
  });

  test('all three todos are visible by default', async ({ page }) => {
    await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(3);
  });

  test.describe('and the user searches by title fragment', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('search-input').fill('groceries');
    });

    test('only the matching todo is visible', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(1);
      await expect(page.getByText('Buy groceries')).toBeVisible();
    });
  });

  test.describe('and the user searches by description fragment', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('search-input').fill('annual');
    });

    test('the description-matching todo is visible', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(1);
      await expect(page.getByText('Schedule dentist appointment')).toBeVisible();
    });
  });

  test.describe('and the search is case insensitive', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('search-input').fill('LIBRARY');
    });

    test('the matching todo is found regardless of case', async ({ page }) => {
      await expect(page.getByText('Renew library books')).toBeVisible();
    });
  });

  test.describe('and the search has no matches', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('search-input').fill('zzz');
    });

    test('the empty state is shown', async ({ page }) => {
      await expect(page.getByTestId('empty-state')).toBeVisible();
    });
  });

  test.describe('and the search is cleared', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('search-input').fill('groceries');
      await page.getByTestId('search-input').fill('');
    });

    test('all todos are visible again', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(3);
    });
  });
});
