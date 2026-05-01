import test, { expect } from '../support/playwrightTest';
import { buildTodo, NEXT_WEEK, TOMORROW, YESTERDAY } from '../support/seedFactories';

test.describe('when there are todos with different priorities, due dates and titles', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Bravo task', priority: 'low', dueDate: NEXT_WEEK }),
        buildTodo({ title: 'Alpha task', priority: 'high', dueDate: TOMORROW }),
        buildTodo({ title: 'Charlie task', priority: 'medium', dueDate: YESTERDAY }),
      ],
    },
  });

  test('they appear in seed (manual position) order by default', async ({ page }) => {
    const titles = await page.getByTestId('todo-list').locator('.todo__title').allTextContents();
    expect(titles).toEqual(['Bravo task', 'Alpha task', 'Charlie task']);
  });

  test.describe('and the user sorts by title ascending', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-sort-by').selectOption('title');
    });

    test('todos appear in alphabetical order', async ({ page }) => {
      const titles = await page.getByTestId('todo-list').locator('.todo__title').allTextContents();
      expect(titles).toEqual(['Alpha task', 'Bravo task', 'Charlie task']);
    });

    test.describe('and the user toggles the sort direction to descending', () => {
      test.beforeEach(async ({ page }) => {
        await page.getByTestId('filter-sort-dir').click();
      });

      test('todos appear in reverse alphabetical order', async ({ page }) => {
        const titles = await page
          .getByTestId('todo-list')
          .locator('.todo__title')
          .allTextContents();
        expect(titles).toEqual(['Charlie task', 'Bravo task', 'Alpha task']);
      });
    });
  });

  test.describe('and the user sorts by priority', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-sort-by').selectOption('priority');
    });

    test('high priority appears first', async ({ page }) => {
      const titles = await page.getByTestId('todo-list').locator('.todo__title').allTextContents();
      expect(titles[0]).toBe('Alpha task');
    });

    test('low priority appears last', async ({ page }) => {
      const titles = await page.getByTestId('todo-list').locator('.todo__title').allTextContents();
      expect(titles[titles.length - 1]).toBe('Bravo task');
    });
  });

  test.describe('and the user sorts by due date', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-sort-by').selectOption('dueDate');
    });

    test('the earliest due date is first', async ({ page }) => {
      const titles = await page.getByTestId('todo-list').locator('.todo__title').allTextContents();
      expect(titles[0]).toBe('Charlie task');
    });
  });
});
