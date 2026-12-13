import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const AXE_ROUTES = [
  '/',
  '/projects/',
  '/category/health/',
  '/projects/wayfinder-travel/',
  '/lab-notes/',
  '/styleguide/',
];

test.describe('Personal AI Project Hub — Core UX & Architecture', () => {
  test('Home page renders identity, computed stats, featured cards, and 9 categories including Riyaaz', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Product mind, builder’s hands');
    await expect(page.getByLabel('Portfolio summary statistics')).toContainText('9');
    await expect(page.locator('#categories')).toContainText('Riyaaz');
    await expect(page.locator('#categories')).toContainText('Everyday Life');
    await expect(page.locator('#categories')).toContainText('Spirituality');

    await page.goto('/category/riyaaz/');
    await expect(page.locator('h1')).toContainText('Riyaaz');
    await expect(page.locator('main')).toContainText(
      'Hindustani Classical Vocal Practice'
    );
  });

  test('Excludes draft projects from production build and directory', async ({
    page,
  }) => {
    await page.goto('/projects/');
    await expect(page.locator('body')).not.toContainText(
      'Neighborhood Commute Trade-Off Explorer'
    );
    const draftRes = await page.goto('/projects/commute-tradeoff-draft/');
    expect(draftRes?.status()).toBe(404);
  });

  test('Multi-facet filter bar syncs with URL query parameters and switches Grid/List/Board views', async ({
    page,
  }) => {
    await page.goto('/projects/?category=riyaaz');
    await expect(page.locator('#filter-results-count')).toContainText(
      'Showing 1 of 9 projects'
    );

    await page.locator('[data-view-btn="board"]').click();
    await expect(page).toHaveURL(/view=board/);
    await expect(page.locator('#projects-board-view')).toBeVisible();

    await page.locator('#filter-reset-btn').click();
    await expect(page.locator('#filter-results-count')).toContainText(
      'Showing 9 of 9 projects'
    );
  });

  test('SearchDialog opens and queries static Pagefind index', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-open-search]').first().click();
    const dialog = page.locator('#site-search-dialog');
    await expect(dialog).toBeVisible();

    await page.locator('#global-search-input').fill('Wayfinder');
    await expect(page.locator('#global-search-results')).toContainText(
      'Wayfinder Travel Studio',
      { timeout: 10000 }
    );
  });

  test('Project detail page enforces safe external links and Honest-AI health disclaimer', async ({
    page,
  }) => {
    await page.goto('/projects/visit-prep-brief/');
    const openAgentBtn = page.getByRole('link', { name: /Open agent/i }).first();
    await expect(openAgentBtn).toHaveAttribute('target', '_blank');
    await expect(openAgentBtn).toHaveAttribute('rel', 'noopener noreferrer');

    await expect(page.locator('article')).toContainText('Not medical advice');
    await expect(page.locator('article')).toContainText('Agent Spec Sheet');
    await expect(page.locator('article')).toContainText('Project Update Timeline');
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`WCAG 2.2 AA axe-core audit passes with 0 violations in ${theme} theme`, async ({
      browser,
    }) => {
      const context = await browser.newContext();
      await context.addInitScript((t) => {
        try {
          localStorage.setItem('vimal-hub-theme', t);
        } catch {}
      }, theme);
      const page = await context.newPage();

      for (const route of AXE_ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(
          results.violations,
          `Accessibility violations on ${route} (${theme}): ${JSON.stringify(
            results.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes.map((n) => n.html),
            })),
            null,
            2
          )}`
        ).toEqual([]);
      }

      await context.close();
    });
  }
});
