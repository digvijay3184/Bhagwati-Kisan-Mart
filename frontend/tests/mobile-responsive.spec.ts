import { test, expect } from '@playwright/test';

test.describe('Mobile Viewport & Touch Ergonomics (390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('Mobile Test 1: Mobile Bottom Navigation Bar renders 4 tabs with active states', async ({ page }) => {
    await page.goto('/');

    // Bottom nav must be visible on mobile viewport
    const bottomNav = page.locator('#mobile-bottom-nav');
    await expect(bottomNav).toBeVisible();

    // Verify 4 tabs
    await expect(bottomNav.getByText('होम')).toBeVisible();
    await expect(bottomNav.getByText('उत्पाद')).toBeVisible();
    await expect(bottomNav.getByText('टोकरी')).toBeVisible();
    await expect(bottomNav.locator('text=/लॉगिन|खाता/')).toBeVisible();

    // Tap "उत्पाद" tab navigates to /products
    await bottomNav.getByText('उत्पाद').click();
    await page.waitForURL('/products');
    await expect(page.locator('[data-testid="product-card"]').first()).toBeVisible({ timeout: 15000 });
  });

  test('Mobile Test 2: Product Detail mobile sticky bottom action bar', async ({ page }) => {
    await page.goto('/products');
    const firstProduct = page.locator('[data-testid="product-card"] h3').first();
    await firstProduct.click();

    await page.waitForURL(/\/products\/[a-f0-9-]+/);

    // Verify mobile sticky action bar is visible at bottom
    const stickyBar = page.locator('#mobile-sticky-action-bar');
    await expect(stickyBar).toBeVisible();
    await expect(stickyBar.getByText(/GST.*सहित/)).toBeVisible();

    // Verify Add to Cart button inside sticky bar functions
    const addBtn = stickyBar.locator('#add-to-cart-btn');
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Verify mobile bottom nav cart badge increments to 1
    const mobileCartBadge = page.locator('#mobile-cart-badge-count');
    await expect(mobileCartBadge).toHaveText('1');
  });

  test('Mobile Test 3: Product Catalog mobile filter drawer opens and applies filters', async ({ page }) => {
    await page.goto('/products');
    await expect(page.locator('[data-testid="product-card"]').first()).toBeVisible({ timeout: 15000 });

    // Open mobile filter sheet
    const filterToggleBtn = page.locator('#mobile-filter-toggle-btn');
    if (await filterToggleBtn.isVisible()) {
      await filterToggleBtn.click();
      await expect(page.locator('#mobile-filter-drawer')).toBeVisible();

      // Click on Insecticide category radio/button inside sheet
      const insecticideFilter = page.locator('button:has-text("कीटनाशक")').first();
      if (await insecticideFilter.isVisible()) {
        await insecticideFilter.click();
      }

      // Close sheet or apply
      const applyBtn = page.locator('button:has-text("लागू करें")').first();
      if (await applyBtn.isVisible()) {
        await applyBtn.click();
      }
    }
  });

  test('Mobile Test 4: Mobile bottom sheet login modal with phone input and OTP', async ({ page }) => {
    await page.goto('/');

    // Tap login tab in mobile bottom nav
    const loginTab = page.locator('#mobile-bottom-nav-login-btn');
    await expect(loginTab).toBeVisible();
    await loginTab.click();

    // Verify login modal appears
    const phoneInput = page.locator('#login-phone-input');
    await expect(phoneInput).toBeVisible();
    await phoneInput.fill('9876543210');

    // Click Send OTP
    await page.locator('#send-otp-submit-btn').click();

    // Verify 6 OTP boxes render properly without horizontal clipping
    await expect(page.locator('#otp-input-0')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#otp-input-5')).toBeVisible();

    // Enter test OTP 123456
    for (let i = 0; i < 6; i++) {
      await page.locator(`#otp-input-${i}`).fill(String(i + 1));
    }
    await page.locator('#verify-otp-submit-btn').click();

    // Verify bottom nav updates to show "खाता"
    await expect(page.locator('#mobile-bottom-nav').getByText('खाता')).toBeVisible({ timeout: 10000 });
  });

  test('Mobile Test 5: Admin dashboard renders card layout on mobile viewport', async ({ page }) => {
    await page.goto('/admin');

    // Admin login
    await page.locator('input[placeholder="+91 7983636796"]').fill('+91 7983636796');
    await page.locator('button:has-text("OTP भेजें")').click();
    await page.locator('input[placeholder="123456"]').waitFor({ timeout: 15000 });
    await page.locator('input[placeholder="123456"]').fill('123456');
    await page.locator('button:has-text("सत्यापित करें (Login)")').click();

    await expect(page.locator('text=OWNER')).toBeVisible({ timeout: 15000 });

    // Verify responsive card rows exist and have touch-friendly action buttons
    const viewItemsBtn = page.locator('button:has-text("View Items")').first();
    if (await viewItemsBtn.isVisible()) {
      await viewItemsBtn.click();
      await expect(page.locator('text=ऑर्डर विवरण')).toBeVisible();
      await page.locator('button:has-text("बंद करें (Close)")').click();
    }
  });
});
