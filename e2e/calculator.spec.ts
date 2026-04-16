import { test, expect } from '@playwright/test';

test.describe('Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display initial state', async ({ page }) => {
    await expect(page.getByTestId('current-display')).toHaveText('0');
    await expect(page.getByTestId('previous-display')).toHaveText('');
  });

  test('should perform addition', async ({ page }) => {
    await page.getByTestId('btn-1').click();
    await page.getByTestId('btn-+').click();
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('3');
  });

  test('should perform subtraction', async ({ page }) => {
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn--').click();
    await page.getByTestId('btn-3').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('2');
  });

  test('should perform multiplication', async ({ page }) => {
    await page.getByTestId('btn-4').click();
    await page.getByTestId('btn-*').click();
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('8');
  });

  test('should perform division', async ({ page }) => {
    await page.getByTestId('btn-8').click();
    await page.getByTestId('btn-/').click();
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('4');
  });

  test('should handle division by zero', async ({ page }) => {
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn-/').click();
    await page.getByTestId('btn-0').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('Error');
  });

  test('should clear all', async ({ page }) => {
    await page.getByTestId('btn-1').click();
    await page.getByTestId('btn-+').click();
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-clear').click();
    await expect(page.getByTestId('current-display')).toHaveText('0');
    await expect(page.getByTestId('previous-display')).toHaveText('');
  });

  test('should handle decimal input', async ({ page }) => {
    await page.getByTestId('btn-1').click();
    await page.getByTestId('btn-.').click();
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn-+').click();
    await page.getByTestId('btn-0').click();
    await page.getByTestId('btn-.').click();
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('2');
  });

  test('should chain calculations', async ({ page }) => {
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn-+').click();
    await page.getByTestId('btn-3').click();
    await page.getByTestId('btn-*').click();
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-equals').click();
    await expect(page.getByTestId('current-display')).toHaveText('16');
  });

  test('should support keyboard input', async ({ page }) => {
    await page.locator('.display').click();
    await page.keyboard.type('7+3', { delay: 30 });
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('current-display')).toHaveText('10');

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('current-display')).toHaveText('0');

    await page.keyboard.press('9');
    await page.keyboard.press('Backspace');
    await expect(page.getByTestId('current-display')).toHaveText('0');
  });

  test('should show history and allow reuse', async ({ page }) => {
    await page.getByTestId('btn-2').click();
    await page.getByTestId('btn-*').click();
    await page.getByTestId('btn-3').click();
    await page.getByTestId('btn-equals').click();

    const historyList = page.getByTestId('history-list');
    await expect(historyList).toBeVisible();
    await expect(historyList.locator('li').first()).toContainText('2 * 3');
    await expect(historyList.locator('li').first()).toContainText('= 6');

    await historyList.locator('li').first().click();
    await expect(page.getByTestId('current-display')).toHaveText('6');
  });

  test('should persist history across reloads', async ({ page }) => {
    await page.getByTestId('btn-4').click();
    await page.getByTestId('btn-+').click();
    await page.getByTestId('btn-5').click();
    await page.getByTestId('btn-equals').click();

    await expect(page.getByTestId('history-list')).toBeVisible();
    await expect(page.getByTestId('history-list').locator('li').first()).toContainText('4 + 5');

    await page.reload();

    await expect(page.getByTestId('history-list')).toBeVisible();
    await expect(page.getByTestId('history-list').locator('li').first()).toContainText('4 + 5');
    await expect(page.getByTestId('history-list').locator('li').first()).toContainText('= 9');
  });

  test('should toggle theme', async ({ page }) => {
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');
    const oppositeTheme = initialTheme === 'dark' ? 'light' : 'dark';

    await page.getByTestId('theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme', oppositeTheme);

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', oppositeTheme);

    await page.getByTestId('theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme', initialTheme);
  });
});
