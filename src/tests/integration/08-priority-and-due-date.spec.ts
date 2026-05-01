import test, { expect } from '../support/playwrightTest';
import { buildTodo, NEXT_WEEK, TOMORROW, YESTERDAY } from '../support/seedFactories';

const PRIORITIES: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];

PRIORITIES.forEach((priority) => {
  test.describe(`when a ${priority}-priority todo is seeded`, () => {
    test.use({
      args: {
        seedTodos: [buildTodo({ title: `${priority} item`, priority })],
      },
    });

    test('its left border colour matches its priority', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: `${priority} item` });
      await expect(item).toHaveClass(new RegExp(`todo--${priority}`));
    });

    test('its priority chip carries the priority modifier class', async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: `${priority} item` });
      await expect(item.locator(`.todo__priority--${priority}`)).toBeVisible();
    });
  });
});

test.describe('when there is an overdue todo', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Overdue item', dueDate: YESTERDAY, priority: 'high' }),
        buildTodo({ title: 'Future item', dueDate: NEXT_WEEK }),
        buildTodo({ title: 'Tomorrow item', dueDate: TOMORROW }),
      ],
    },
  });

  test('the overdue stat counts it', async ({ page }) => {
    await expect(page.getByTestId('stat-overdue').locator('.stat__value')).toHaveText('1');
  });

  test('the overdue todo is flagged with data-overdue', async ({ page }) => {
    const item = page.getByTestId('todo-list').locator('li', { hasText: 'Overdue item' });
    await expect(item).toHaveAttribute('data-overdue', 'true');
  });

  test('non-overdue todos are not flagged', async ({ page }) => {
    const future = page.getByTestId('todo-list').locator('li', { hasText: 'Future item' });
    await expect(future).toHaveAttribute('data-overdue', 'false');
  });

  test.describe('and the user marks the overdue todo complete', () => {
    test.beforeEach(async ({ page }) => {
      const item = page.getByTestId('todo-list').locator('li', { hasText: 'Overdue item' });
      await item.locator('input[type="checkbox"]').check();
    });

    test('the overdue counter drops to 0', async ({ page }) => {
      await expect(page.getByTestId('stat-overdue').locator('.stat__value')).toHaveText('0');
    });

    test('the high priority active counter drops to 0', async ({ page }) => {
      await expect(page.getByTestId('stat-high-priority').locator('.stat__value')).toHaveText('0');
    });
  });
});
