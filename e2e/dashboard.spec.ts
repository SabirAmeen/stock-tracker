import { expect, test } from '@playwright/test';

test.describe('Dashboard', () => {
  const errors: string[] = [];

  test.beforeEach(async ({ page }) => {
    errors.length = 0;
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.getByTestId('stock-card').first()).toBeVisible();
  });

  test.afterEach(() => {
    expect(errors).toEqual([]);
  });

  test('renders header and all signals, BUY first', async ({ page }) => {
    await expect(page.getByText('SwingTracker')).toBeVisible();
    await expect(page.getByText('4 signals loaded')).toBeVisible();

    const cards = page.getByTestId('stock-card');
    await expect(cards).toHaveCount(4);
    await expect(cards.nth(0)).toContainText('ALPHA');
    await expect(cards.nth(1)).toContainText('BETA');
    await expect(cards.nth(0)).toContainText('BUY SETUP');
  });

  test('stock dropdown filters to one symbol and reset restores all', async ({ page }) => {
    await page.locator('#stock-select').selectOption('BETA');
    const cards = page.getByTestId('stock-card');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('BETA');

    await page.locator('#filter-reset').click();
    await expect(cards).toHaveCount(4);
    await expect(page.locator('#stock-select')).toHaveValue('ALL');
  });

  test('signal chips filter by BUY and NO_SETUP', async ({ page }) => {
    const cards = page.getByTestId('stock-card');

    await page.locator('#filter-buy').click();
    await expect(cards).toHaveCount(2);
    await expect(cards.filter({ hasText: 'NO SETUP' })).toHaveCount(0);

    await page.locator('#filter-no_setup').click();
    await expect(cards).toHaveCount(2);
    await expect(cards.filter({ hasText: 'BUY SETUP' })).toHaveCount(0);

    await page.locator('#filter-all').click();
    await expect(cards).toHaveCount(4);
  });

  test('min score slider hides low scores and shows empty state', async ({ page }) => {
    const cards = page.getByTestId('stock-card');
    const slider = page.locator('#min-score-slider');

    await slider.fill('50');
    await expect(cards).toHaveCount(2); // ALPHA (90), BETA (60)

    await slider.fill('95');
    await expect(cards).toHaveCount(0);
    await expect(page.getByText('No trades match your current filters.')).toBeVisible();
  });

  test('stats bar reflects the filtered set', async ({ page }) => {
    const buyTile = page.getByText('BUY Setups').locator('..');
    await expect(buyTile).toContainText('2');

    await page.locator('#stock-select').selectOption('GAMMA');
    await expect(buyTile).toContainText('0');
  });

  test('null-valued signal renders placeholders without crashing', async ({ page }) => {
    await page.locator('#stock-select').selectOption('DELTA');
    const card = page.getByTestId('stock-card');
    await expect(card).toHaveCount(1);
    await expect(card).toContainText('DELTA');
    await expect(card).toContainText('—');
  });

  test('clicking a card expands its details', async ({ page }) => {
    const card = page.getByTestId('stock-card').first();
    await expect(page.getByTestId('checks-grid')).toHaveCount(0);
    await card.click();
    await expect(card.getByTestId('metrics-strip')).toBeVisible();
  });
});
