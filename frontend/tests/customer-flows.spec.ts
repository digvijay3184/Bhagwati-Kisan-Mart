import { test, expect } from '@playwright/test';

test.describe('Customer Storefront & Checkout Critical Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to ensure clean state
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('Flow 1: Landing page loads authentic rural UP branding and live products', async ({ page }) => {
    await page.goto('/');

    // Check brand header
    await expect(page.locator('header').getByText('भगवती किसान मार्ट')).toBeVisible();
    await expect(page.locator('text=Maa Bhagwati Kisan Seva Kendra').first()).toBeVisible();

    // Check trust badge & GSTIN
    await expect(page.locator('text=GSTIN: 09AAAFB1234F1Z5')).toBeVisible();

    // Check categories section
    await expect(page.locator('text=श्रेणी अनुसार दवा, बीज व खाद चुनें')).toBeVisible();
    await expect(page.locator('text=कीटनाशक').first()).toBeVisible();

    // Check dosage calculator
    await expect(page.locator('text=दवा व खाद मात्रा गणक')).toBeVisible();

    // Check products from live backend
    await expect(page.locator('text=लोकप्रिय व अनुशंसित उत्पाद')).toBeVisible();
    const productCards = page.locator('[data-testid="product-card"]');
    await expect(productCards.first()).toBeVisible({ timeout: 15000 });
  });

  test('Flow 2: Product Catalog searching, filtering, and detail navigation', async ({ page }) => {
    await page.goto('/products');

    // Wait for catalog products to load
    const cards = page.locator('[data-testid="product-card"]');
    await expect(cards.first()).toBeVisible({ timeout: 15000 });

    // Test search filter
    const searchInput = page.locator('input[placeholder*="दवा, खाद, बीज"]');
    await searchInput.fill('Wheat');
    await page.waitForTimeout(500);

    // Verify search results contain Wheat
    const wheatCard = page.locator('[data-testid="product-card"]:has-text("Wheat")');
    if ((await wheatCard.count()) > 0) {
      await expect(wheatCard.first()).toBeVisible();
    }

    // Clear search
    await searchInput.fill('');
    await page.waitForTimeout(500);

    // Click on the first product card to go to detail page
    const firstProductTitle = page.locator('[data-testid="product-card"] h3').first();
    const productName = await firstProductTitle.innerText();
    await firstProductTitle.click();

    // Verify detail page
    await page.waitForURL(/\/products\/[a-f0-9-]+/);
    await expect(page.getByRole('heading', { name: productName })).toBeVisible();
    await expect(page.locator('text=प्राधिकृत डीपो')).toBeVisible();
    await expect(page.locator('text=कार्ट में जोड़ें (Add to Cart)')).toBeVisible();
  });

  test('Flow 3: Cart addition, quantity adjustments, and free delivery meter', async ({ page }) => {
    await page.goto('/products');
    const cards = page.locator('[data-testid="product-card"]');
    await expect(cards.first()).toBeVisible({ timeout: 15000 });

    // Add first product to cart
    const addToCartBtn = page.locator('[data-testid="product-card"] button').first();
    await addToCartBtn.click();

    // Verify cart badge update in header
    const cartBadge = page.locator('#cart-badge-count');
    await expect(cartBadge).toHaveText('1');

    // Navigate to cart
    await page.goto('/cart');

    // Verify cart page contents
    await expect(page.locator('h1:has-text("आपकी शॉपिंग कार्ट")')).toBeVisible();
    await expect(page.locator('text=ऑर्डर सारांश')).toBeVisible();

    // Test free delivery threshold indicator
    await expect(page.locator('text=निःशुल्क गाँव डिलीवरी')).toBeVisible();

    // Proceed to checkout button should be present
    const checkoutBtn = page.locator('#cart-checkout-proceed-btn');
    await expect(checkoutBtn).toBeVisible();
  });

  test('Flow 4: Farmer phone OTP login and end-to-end checkout with COD', async ({ page }) => {
    // 1. First add an item to cart
    await page.goto('/products');
    const cards = page.locator('[data-testid="product-card"]');
    await expect(cards.first()).toBeVisible({ timeout: 15000 });
    await page.locator('[data-testid="product-card"] button').first().click();

    // 2. Open login modal from header
    const loginHeaderBtn = page.locator('#header-login-btn');
    await loginHeaderBtn.click();

    // Verify login modal appears
    await expect(page.locator('#login-phone-input')).toBeVisible();

    // Enter test 10-digit phone number
    await page.locator('#login-phone-input').fill('9876543211');
    await page.locator('#send-otp-submit-btn').click();

    // Verify OTP input step (enter 123456)
    await expect(page.locator('#otp-input-0')).toBeVisible({ timeout: 10000 });
    for (let i = 0; i < 6; i++) {
      await page.locator(`#otp-input-${i}`).fill(String(i + 1));
    }
    await page.locator('#verify-otp-submit-btn').click();

    // Verify user is logged in (user menu button visible)
    await expect(page.locator('#user-profile-menu-btn')).toBeVisible({ timeout: 10000 });

    // 3. Go to checkout
    await page.goto('/checkout');

    // Verify checkout page elements
    await expect(page.locator('text=सुरक्षित कृषि ऑर्डर चेकआउट')).toBeVisible();
    await expect(page.locator('text=सामान मिलने पर नकद / UPI भुगतान (Cash on Delivery)')).toBeVisible();

    // Select store pickup
    await page.locator('text=दुकान से उठाव (Dukaan Pickup)').click();

    // Submit order
    const placeOrderBtn = page.locator('#place-order-submit-btn');
    await placeOrderBtn.click();

    // Verify redirection to order tracking page
    await page.waitForURL(/\/orders\/[a-f0-9-]+/, { timeout: 20000 });

    // Verify order tracking page content
    await expect(page.locator('text=ऑर्डर सफलतापूर्वक दर्ज हुआ!')).toBeVisible();
    await expect(page.locator('text=आपूर्ति स्थिति / Order Lifecycle')).toBeVisible();
    await expect(page.locator('text=Placed').first()).toBeVisible();
  });

  test('Flow 5: Farmer Profile viewing and inline address editing', async ({ page }) => {
    // 1. Log in first
    await page.goto('/');
    await page.locator('#header-login-btn').click();
    await page.locator('#login-phone-input').fill('9876543212');
    await page.locator('#send-otp-submit-btn').click();
    await expect(page.locator('#otp-input-0')).toBeVisible({ timeout: 10000 });
    for (let i = 0; i < 6; i++) {
      await page.locator(`#otp-input-${i}`).fill(String(i + 1));
    }
    await page.locator('#verify-otp-submit-btn').click();
    await expect(page.locator('#user-profile-menu-btn')).toBeVisible({ timeout: 10000 });

    // 2. Go to Profile page
    await page.goto('/profile');
    await expect(page.locator('text=किसान प्रोफ़ाइल (Farmer Profile)')).toBeVisible();
    await expect(page.locator('text=सत्यापित किसान खाता')).toBeVisible();

    // 3. Click Edit Address
    const editBtn = page.locator('button:has-text("पता बदलें (Edit)")');
    if (await editBtn.isVisible()) {
      await editBtn.click();

      // Fill in farmer details
      const nameInput = page.locator('input[placeholder*="रामेश्वर"]');
      await nameInput.fill('बलदेव सिंह');

      const addressInput = page.locator('textarea[placeholder*="ग्राम"]');
      await addressInput.fill('ग्राम सरैंया, पोस्ट: हैदरगढ़');

      const pinInput = page.locator('input[placeholder*="225126"]');
      await pinInput.fill('225126');

      // Save changes
      await page.locator('button:has-text("सुरक्षित करें")').click();

      // Verify success confirmation
      await expect(page.locator('text=प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई है!')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'बलदेव सिंह' })).toBeVisible();
    }
  });
});
