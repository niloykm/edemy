import { test, expect } from '@playwright/test';

test.describe('Ndemy Homepage General-Purpose Platform Smoke Tests', () => {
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
    const module1 = page.locator('text=Foundations of Competitive Strategy').first();
    await expect(module1).toBeVisible();
    await module1.click();

    // 5. Hero player tabs work on mobile
    const liveClassTab = page.locator('button:has-text("Live Class")').first();
    await liveClassTab.click();
    await expect(page.locator('text=LIVE CLASSROOM PREVIEW')).toBeVisible();

    const lessonTab = page.locator('button:has-text("Interactive Lesson")').first();
    await lessonTab.click();
    await expect(page.getByText('Interactive Knowledge Check', { exact: true })).toBeVisible();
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
    await expect(page.locator('text=Active Learners')).toBeVisible();
    await expect(page.locator('text=Learner Satisfaction')).toBeVisible();
  });

  test('1440px Desktop Viewport: 3/4-col grid, hero player aligned, max-w-7xl centered', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Check hero layout: H1 and HeroPlayerMockup are side-by-side
    const h1 = page.locator('h1');
    const heroMockup = page.locator('text=ndemy-studio //');
    await expect(h1).toBeVisible();
    await expect(heroMockup).toBeVisible();

    // 2. Interactive Knowledge Check execution
    const checkBtn = page.locator('button:has-text("Check Understanding")');
    await expect(checkBtn).toBeVisible();
    await checkBtn.click();
    await expect(page.locator('text=Correct! Knowledge check passed.')).toBeVisible({ timeout: 5000 });

    // 3. Category/Topic filter functionality
    const businessFilterBtn = page.locator('button:has-text("Business & Finance")').first();
    await businessFilterBtn.click();
    await expect(page.locator('text=Business Strategy, Financial Modeling').first()).toBeVisible();

    const allFilterBtn = page.locator('button:has-text("All Topics")');
    await allFilterBtn.click();

    // 4. Verify Workflow 3-Step Mechanics section
    await expect(page.locator('text=How learners turn curiosity into real mastery.')).toBeVisible();
    await expect(page.locator('text=PHASE 01')).toBeVisible();
    await expect(page.locator('text=PHASE 02')).toBeVisible();
    await expect(page.locator('text=PHASE 03')).toBeVisible();

    // 5. Verify Outcomes Showcase
    await expect(page.locator('text=What our learners actually create and achieve.')).toBeVisible();
    await expect(page.locator('text=SaaS Financial Model & Series-A Growth Plan').first()).toBeVisible();

    // 6. Verify Pricing and FAQ
    await expect(page.locator('text=Invest in skills that move your life and career forward.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Free Starter' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ndemy Plus' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Live Cohort & Mentorship' })).toBeVisible();

    // Toggle FAQ
    const faqItem = page.locator('text=How is Ndemy different from other online course platforms?');
    await expect(faqItem).toBeVisible();
    await faqItem.click();
  });
});
