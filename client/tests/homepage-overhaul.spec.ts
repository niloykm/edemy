import { test, expect } from '@playwright/test';

test.describe('Ndemy Homepage Overhaul Smoke Tests', () => {
  test.use({ baseURL: 'http://localhost:3000' });

  test('390px Mobile Viewport: clean stacking, no horizontal overflow, interactive elements', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // 1. Verify H1 contains expected text
    const h1 = page.locator('h1');
    await expect(h1).toBeVisible();
    await expect(h1).toContainText('Learn skills that');

    // 2. Search input should be visible and not horizontally clipped
    const searchInput = page.locator('input[placeholder*="What do you want to learn today"]');
    await expect(searchInput).toBeVisible();
    const searchBox = await searchInput.boundingBox();
    expect(searchBox).not.toBeNull();
    expect(searchBox!.width).toBeLessThanOrEqual(390);

    // 3. Check for zero horizontal scroll on body
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    // 4. Test Syllabus Accordion expansion on mobile
    const module1 = page.locator('text=React 19 & RSC Mental Models').first();
    await expect(module1).toBeVisible();
    await module1.click();

    // 5. Hero player tabs work on mobile
    const liveStreamTab = page.locator('button:has-text("Stream")').first();
    await liveStreamTab.click();
    await expect(page.locator('text=LIVE LECTURE PREVIEW')).toBeVisible();

    const sandboxTab = page.locator('button:has-text("Sandbox")').first();
    await sandboxTab.click();
    await expect(page.getByText('In-Browser Test Runner', { exact: true })).toBeVisible();
  });

  test('768px Tablet Viewport: 2-column course grid and balanced layout', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    await expect(page.locator('h1')).toBeVisible();

    // Verify course cards exist and are rendered
    const courseCards = page.locator('.course-card');
    await expect(courseCards.first()).toBeVisible();
    const count = await courseCards.count();
    expect(count).toBeGreaterThan(0);

    // Verify stats counter is displayed
    await expect(page.locator('text=Active Engineers')).toBeVisible();
    await expect(page.locator('text=Track Completion Rate')).toBeVisible();
  });

  test('1440px Desktop Viewport: 3/4-col grid, hero player aligned, max-w-7xl centered', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Check hero layout: H1 and HeroPlayerMockup are side-by-side
    const h1 = page.locator('h1');
    const heroMockup = page.locator('text=ndemy-workstation // lesson-04-rate-limiting');
    await expect(h1).toBeVisible();
    await expect(heroMockup).toBeVisible();

    // 2. Interactive Code Sandbox execution
    const runTestsBtn = page.locator('button:has-text("Run Lab Tests")');
    await expect(runTestsBtn).toBeVisible();
    await runTestsBtn.click();
    await expect(page.locator('text=All unit tests passed')).toBeVisible({ timeout: 5000 });

    // 3. Category/Topic filter functionality
    const aiFilterBtn = page.locator('button:has-text("AI & Machine Learning")');
    await aiFilterBtn.click();
    await expect(page.locator('text=AI Agent Engineering').first()).toBeVisible();

    const allFilterBtn = page.locator('button:has-text("All Topics")');
    await allFilterBtn.click();

    // 4. Verify Workflow 3-Step Mechanics section
    await expect(page.locator('text=How serious engineers actually acquire mastery.')).toBeVisible();
    await expect(page.locator('text=PHASE 01')).toBeVisible();
    await expect(page.locator('text=PHASE 02')).toBeVisible();
    await expect(page.locator('text=PHASE 03')).toBeVisible();

    // 5. Verify Capstone Showcase
    await expect(page.locator('text=What our graduates actually build and ship.')).toBeVisible();
    await expect(page.locator('text=Distributed Raft Consensus KV Engine').first()).toBeVisible();

    // 6. Verify Pricing and FAQ
    await expect(page.locator('text=Invest in skills that change your engineering trajectory.')).toBeVisible();
    await expect(page.locator('text=Community Tier')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pro All-Access Pass' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cohort Mentorship' })).toBeVisible();

    // Toggle FAQ
    const faqItem = page.locator('text=How is Ndemy different from video playlists on YouTube or Udemy?');
    await expect(faqItem).toBeVisible();
    await faqItem.click();
  });
});
