import test, { expect } from '../support/playwrightTest';
import { buildTodo } from '../support/seedFactories';

test.describe('when todos have different tags', () => {
  test.use({
    args: {
      seedTodos: [
        buildTodo({ title: 'Reply to email', tags: ['work'] }),
        buildTodo({ title: 'Fix kitchen sink', tags: ['home'] }),
        buildTodo({ title: 'Submit report', tags: ['work', 'urgent'] }),
      ],
    },
  });

  test('the tag filter dropdown contains every distinct tag', async ({ page }) => {
    const optionTexts = await page.getByTestId('filter-tag').locator('option').allTextContents();
    expect(new Set(optionTexts)).toEqual(new Set(['All tags', 'work', 'home', 'urgent']));
  });

  test('each todo renders its own tag chips', async ({ page }) => {
    const reply = page.getByTestId('todo-list').locator('li', { hasText: 'Reply to email' });
    await expect(reply.getByText('#work')).toBeVisible();

    const submit = page.getByTestId('todo-list').locator('li', { hasText: 'Submit report' });
    await expect(submit.getByText('#work')).toBeVisible();
    await expect(submit.getByText('#urgent')).toBeVisible();
  });

  test.describe('and the user filters by the "work" tag', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-tag').selectOption('work');
    });

    test('only work-tagged todos are visible', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(2);
      await expect(page.getByText('Reply to email')).toBeVisible();
      await expect(page.getByText('Submit report')).toBeVisible();
    });

    test('home-tagged todos are hidden', async ({ page }) => {
      await expect(page.getByText('Fix kitchen sink')).toHaveCount(0);
    });
  });

  test.describe('and the user filters by the "urgent" tag', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('filter-tag').selectOption('urgent');
    });

    test('only the urgent todo is visible', async ({ page }) => {
      await expect(page.getByTestId('todo-list').getByRole('listitem')).toHaveCount(1);
      await expect(page.getByText('Submit report')).toBeVisible();
    });
  });
});

test.describe('when adding a todo with messy tag input', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByTestId('add-title').fill('Tag normalisation test');
    await page.getByTestId('add-tags').fill('  Work , URGENT, work,, ');
    await page.getByTestId('add-submit').click();
  });

  test('tags are deduplicated and lower-cased', async ({ page }) => {
    const item = page.getByTestId('todo-list').locator('li', { hasText: 'Tag normalisation test' });
    await expect(item.getByText('#work')).toBeVisible();
    await expect(item.getByText('#urgent')).toBeVisible();
    await expect(item.locator('.todo__tag')).toHaveCount(2);
  });
});
