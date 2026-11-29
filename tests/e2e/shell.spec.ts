import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const ROUTES: readonly (readonly [path: string, heading: string])[] = [
  ['/dashboard', 'Dashboard'],
  ['/shipments', 'Shipments'],
  ['/bookings', 'Bookings'],
  ['/quotations', 'Quotations'],
  ['/tracking', 'Tracking'],
  ['/customers', 'Customers'],
  ['/partners', 'Partners'],
  ['/finance/invoices', 'Invoices'],
  ['/finance/payments', 'Payments'],
  ['/reports', 'Reports'],
  ['/warehouses', 'Warehouses'],
  ['/manifests', 'Manifests'],
  ['/settings/users', 'Users'],
  ['/settings/roles', 'Roles and Permissions'],
  ['/settings/integrations', 'Integrations'],
  ['/settings/organization', 'Organization Settings'],
];

/** Collects console errors and uncaught exceptions. CSP report-only notices are tracked separately. */
function watchConsole(page: Page) {
  const errors: string[] = [];
  const cspReports: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (text.includes('[Report Only]')) cspReports.push(text);
    else errors.push(text);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return { errors, cspReports };
}

test.describe('application shell', () => {
  test('dashboard renders with synthetic data labelling and no console errors', async ({ page }, testInfo) => {
    const consoleLog = watchConsole(page);
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Synthetic demonstration data', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: /Column chart of shipments created per day/ })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `/tmp/lmos-screens/${testInfo.project.name}-dashboard.png`, fullPage: true });
    if (consoleLog.cspReports.length > 0) console.log(`CSP report-only notices (${testInfo.project.name}):\n${consoleLog.cspReports.join('\n')}`);
    expect(consoleLog.errors).toEqual([]);
  });

  for (const [path, heading] of ROUTES) {
    test(`deep link ${path} renders "${heading}"`, async ({ page }) => {
      const consoleLog = watchConsole(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      expect(consoleLog.errors).toEqual([]);
    });
  }

  test('unknown routes render the not-found page', async ({ page }) => {
    await page.goto('/no/such/page');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });

  test('dashboard has no axe violations (including colour contrast)', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Synthetic demonstration data', { exact: true })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  test('placeholder page has no axe violations', async ({ page }) => {
    await page.goto('/settings/roles');
    await expect(page.getByRole('heading', { level: 1, name: 'Roles and Permissions' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  test('layout does not overflow horizontally', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Synthetic demonstration data', { exact: true })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('desktop navigation', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('sidebar navigates and collapses', async ({ page }, testInfo) => {
    await page.goto('/dashboard');
    const sidebar = page.getByRole('complementary', { name: 'Application sidebar' });
    await sidebar.getByRole('link', { name: /^Bookings\s*Planned$/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Bookings' })).toBeVisible();
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect(sidebar).toHaveAttribute('data-collapsed', 'true');
    await page.screenshot({ path: `/tmp/lmos-screens/${testInfo.project.name}-collapsed.png` });
    await page.reload();
    await expect(sidebar).toHaveAttribute('data-collapsed', 'true');
    await page.getByRole('button', { name: 'Expand sidebar' }).click();
    await expect(sidebar).toHaveAttribute('data-collapsed', 'false');
  });
});

test.describe('mobile navigation', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only');

  test('drawer opens, navigates and closes', async ({ page }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('complementary', { name: 'Application sidebar' })).toBeHidden();
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.getByRole('dialog', { name: 'Navigation' });
    await expect(drawer).toBeVisible();
    await page.screenshot({ path: `/tmp/lmos-screens/${testInfo.project.name}-drawer.png` });
    await drawer.getByRole('link', { name: /^Invoices\s*Planned$/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Invoices' })).toBeVisible();
    await expect(drawer).toBeHidden();
  });
});
