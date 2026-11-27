import { test, expect, type Locator, type Page } from '@playwright/test';

const dashboardUrl = process.env.FINANCE_DASHBOARD_URL ?? '';

function metrics(page: Page): Locator {
  return page.locator('[data-metric-id]');
}

function citationFor(metric: Locator): Locator {
  return metric.locator('[data-citation-badge]');
}

test.describe('Finance Dashboard source citations', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!dashboardUrl, 'FINANCE_DASHBOARD_URL is required for dashboard validation');
    await page.goto(dashboardUrl, { waitUntil: 'domcontentloaded' });
  });

  test('every numerical metric has a visible, accessible citation', async ({ page }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = await metric.getAttribute('data-metric-id');
      expect(metricId, `Metric ${index} is missing data-metric-id`).toBeTruthy();

      const citation = citationFor(metric);
      await expect(citation, `Metric ${metricId} citation badge`).toHaveCount(1);
      await expect(citation).toBeVisible();

      const link = citation.locator('a');
      await expect(link, `Metric ${metricId} citation link`).toHaveCount(1);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', /\S+/);
      await expect(link).toHaveAttribute('aria-label', /\S+/);
      await expect(link).toBeEnabled();
      await link.focus();
      await expect(link).toBeFocused();
    }
  });

  test('every citation resolves to an Excel source matching its metric', async ({ page, request }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = await metric.getAttribute('data-metric-id');
      const expectedSource = await metric.getAttribute('data-source-file');
      const href = await citationFor(metric).locator('a').getAttribute('href');
      expect(expectedSource, `Metric ${metricId} must declare its source file`).toMatch(/\.xlsx?$/i);
      expect(href, `Metric ${metricId} must declare a citation URL`).toBeTruthy();

      const sourceUrl = new URL(href as string, page.url());
      expect(sourceUrl.pathname, `Metric ${metricId} citation must target Excel`).toMatch(/\.xlsx?$/i);
      expect(sourceUrl.pathname.endsWith(expectedSource as string), `Metric ${metricId} citation target mismatch`).toBeTruthy();

      const response = await request.get(sourceUrl.toString());
      expect(response.ok(), `Metric ${metricId} source returned ${response.status()}`).toBeTruthy();
      expect(response.headers()['content-type'] ?? '').toMatch(/spreadsheet|excel|octet-stream/i);
    }
  });

  test('reports missing or malformed citations across every section', async ({ page }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    const failures: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = (await metric.getAttribute('data-metric-id')) ?? `index-${index}`;
      const citation = citationFor(metric);
      if (await citation.count() !== 1) {
        failures.push(`${metricId}: expected exactly one citation badge`);
        continue;
      }
      const href = await citation.locator('a').getAttribute('href');
      if (!href || !/\.xlsx?/i.test(href)) failures.push(`${metricId}: missing Excel citation URL`);
    }
    expect(failures, 'Missing or broken citations detected').toEqual([]);
  });
});



import { test, expect, type Locator, type Page } from '@playwright/test';

const dashboardUrl = process.env.FINANCE_DASHBOARD_URL ?? '';

function metrics(page: Page): Locator {
  return page.locator('[data-metric-id]');
}

function citationFor(metric: Locator): Locator {
  return metric.locator('[data-citation-badge]');
}

test.describe('Finance Dashboard source citations', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!dashboardUrl, 'FINANCE_DASHBOARD_URL is required for dashboard validation');
    await page.goto(dashboardUrl, { waitUntil: 'domcontentloaded' });
  });

  test('every numerical metric has a visible, accessible citation', async ({ page }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = await metric.getAttribute('data-metric-id');
      expect(metricId, `Metric ${index} is missing data-metric-id`).toBeTruthy();

      const citation = citationFor(metric);
      await expect(citation, `Metric ${metricId} citation badge`).toHaveCount(1);
      await expect(citation).toBeVisible();

      const link = citation.locator('a');
      await expect(link, `Metric ${metricId} citation link`).toHaveCount(1);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', /\S+/);
      await expect(link).toHaveAttribute('aria-label', /\S+/);
      await expect(link).toBeEnabled();
      await link.focus();
      await expect(link).toBeFocused();
    }
  });

  test('every citation resolves to an Excel source matching its metric', async ({ page, request }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = await metric.getAttribute('data-metric-id');
      const expectedSource = await metric.getAttribute('data-source-file');
      const href = await citationFor(metric).locator('a').getAttribute('href');
      expect(expectedSource, `Metric ${metricId} must declare its source file`).toMatch(/\.xlsx?$/i);
      expect(href, `Metric ${metricId} must declare a citation URL`).toBeTruthy();

      const sourceUrl = new URL(href as string, page.url());
      expect(sourceUrl.pathname, `Metric ${metricId} citation must target Excel`).toMatch(/\.xlsx?$/i);
      expect(sourceUrl.pathname.endsWith(expectedSource as string), `Metric ${metricId} citation target mismatch`).toBeTruthy();

      const response = await request.get(sourceUrl.toString());
      expect(response.ok(), `Metric ${metricId} source returned ${response.status()}`).toBeTruthy();
      expect(response.headers()['content-type'] ?? '').toMatch(/spreadsheet|excel|octet-stream/i);
    }
  });

  test('reports missing or malformed citations across every section', async ({ page }) => {
    const allMetrics = metrics(page);
    const count = await allMetrics.count();
    expect(count, 'Dashboard must expose at least one metric').toBeGreaterThan(0);

    const failures: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const metric = allMetrics.nth(index);
      const metricId = (await metric.getAttribute('data-metric-id')) ?? `index-${index}`;
      const citation = citationFor(metric);
      if (await citation.count() !== 1) {
        failures.push(`${metricId}: expected exactly one citation badge`);
        continue;
      }
      const href = await citation.locator('a').getAttribute('href');
      if (!href || !/\.xlsx?/i.test(href)) failures.push(`${metricId}: missing Excel citation URL`);
    }
    expect(failures, 'Missing or broken citations detected').toEqual([]);
  });
});