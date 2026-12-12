import { test, expect } from '@playwright/test';

const SCREENSHOT_DIR = 'test-results/audit-screenshots';

test.describe('Ndemy Backend Resilience & Calm Editorial Learning Verification', () => {
  test.use({ baseURL: 'http://localhost:3000' });

  test('Paused-backend simulation: zero Loading stall, status banner + retry recovery, and interactive learning flows', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    let isBackendPaused = true;
    await page.route('**/api/health*', async (route) => {
      if (isBackendPaused) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 'paused',
            backendConfigured: true,
            httpStatus: 503,
            latencyMs: 22,
            message:
              'Live backend service appears paused or waking up. Showing instant local catalog & interactive preview.',
            checkedAt: new Date().toISOString(),
          }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 'connected',
            backendConfigured: true,
            httpStatus: 200,
            latencyMs: 14,
            message: 'Live backend connected.',
            checkedAt: new Date().toISOString(),
          }),
        });
      }
    });

    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    // 1. Immediate editorial UI without any blocking Loading... shell
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Learn skills that');

    // 2. Non-blocking paused-backend banner visible with Retry connection button
    const statusBanner = page.getByRole('status').filter({
      hasText: 'paused or waking up',
    });
    await expect(statusBanner).toBeVisible();

    const retryBtn = page.getByRole('button', { name: /Retry connection/i });
    await expect(retryBtn).toBeVisible();

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/desktop-paused-banner.png`,
      fullPage: false,
    });

    // 3. Open Syllabus slide-over drawer while backend is paused
    const syllabusBtn = page.locator('.course-card button:has-text("Syllabus")').first();
    await expect(syllabusBtn).toBeVisible();
    await syllabusBtn.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText('What you will learn')).toBeVisible();
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/desktop-syllabus-drawer.png`,
      fullPage: false,
    });
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);

    // 4. Retry connection recovers to live connected state
    isBackendPaused = false;
    await retryBtn.click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Live backend connection restored' }),
    ).toBeVisible({ timeout: 5000 });

    // 5. Navigate to Course Studio & test notes + completion persistence while paused
    isBackendPaused = true;
    await page.goto('/courses/business-strategy-financial-modeling');
    await expect(page.locator('h1')).toContainText('Business Strategy');
    await expect(
      page.getByRole('status').filter({ hasText: 'paused or waking up' }),
    ).toBeVisible();

    // Toggle completion locally
    const completeBtn = page.getByRole('button', { name: /Mark complete/i });
    await expect(completeBtn).toBeVisible();
    await completeBtn.click();
    await expect(page.getByRole('button', { name: /Completed/i })).toBeVisible();

    // Save lesson note locally
    await page.getByRole('tab', { name: /Lesson notes/i }).click();
    const notesTextarea = page.locator('#lesson-notes-textarea');
    await expect(notesTextarea).toBeVisible();
    await notesTextarea.fill('LTV:CAC >= 3.0x is the target benchmark for sustainable growth.');
    await expect(page.getByText('Saved locally')).toBeVisible();

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/desktop-course-studio.png`,
      fullPage: false,
    });

    expect(pageErrors).toEqual([]);
  });

  test('Healthy flow & visual audit across Desktop (1440x900), Mobile (390x844), and reduced-motion', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    // Desktop 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toBeVisible();
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family);
    });
    expect(loadedFonts.join(' ')).toMatch(/Plus[_\s]Jakarta[_\s]Sans/i);
    expect(loadedFonts.join(' ')).toMatch(/Inter/i);
    expect(loadedFonts.join(' ')).toMatch(/JetBrains[_\s]Mono/i);

    // Confirm zero broken images & zero horizontal overflow on desktop
    const desktopMetrics = await page.evaluate(() => {
      const brokenImages = Array.from(document.querySelectorAll('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        brokenImages,
      };
    });
    expect(desktopMetrics.scrollWidth).toBeLessThanOrEqual(desktopMetrics.clientWidth);
    expect(desktopMetrics.brokenImages).toEqual([]);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/desktop-homepage.png`,
      fullPage: false,
    });

    // Catalog page on desktop
    await page.goto('/courses', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('Ndemy Course Catalog');
    await expect(page.locator('.course-card').first()).toBeVisible();

    // Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const mobileScroll = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(mobileScroll.scrollWidth).toBeLessThanOrEqual(mobileScroll.clientWidth);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/mobile-homepage.png`,
      fullPage: false,
    });

    await page.goto('/courses/business-strategy-financial-modeling', { waitUntil: 'networkidle' });
    const mobileStudioScroll = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(mobileStudioScroll.scrollWidth).toBeLessThanOrEqual(mobileStudioScroll.clientWidth);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/mobile-course-studio.png`,
      fullPage: false,
    });

    // Reduced-motion mode
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();
    const h1Opacity = await page
      .locator('h1')
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(h1Opacity)).toBe(1);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });
});
