// tests/edge-cases.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Edge Cases and Error Handling', () => {
  
  test.describe('Network Failure Simulation', () => {
    test('should handle network failure gracefully', async ({ page, loginPage }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      // Simulate network failure for image requests
      await page.route('**/*.jpg', (route) => route.abort());
      await page.route('**/*.png', (route) => route.abort());

      // Reload page - should still function without images
      await page.reload();
      
      // Page should still be navigable
      const productCount = await page.locator('.inventory_item').count();
      expect(productCount).toBeGreaterThan(0);
    });

    test('should handle API failure', async ({ page, loginPage }) => {
      // Abort inventory API call
      await page.route('**/inventory.html', (route) => {
        if (route.request().resourceType() === 'xhr' || 
            route.request().resourceType() === 'fetch') {
          route.abort();
        } else {
          route.continue();
        }
      });

      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      
      // Should still navigate (static site)
      await expect(page).toHaveURL(/inventory\.html/);
    });
  });

  test.describe('Performance Glitch User', () => {
    test('should handle slow loading pages', async ({ loginPage, page }) => {
      // Increase timeout for this specific test
      test.setTimeout(60000);

      await loginPage.navigate();
      await loginPage.login('performance_glitch_user', 'secret_sauce');
      
      // Should eventually load, even if slow
      await expect(page).toHaveURL(/inventory\.html/, { timeout: 30000 });
    });
  });

  test.describe('Mobile Viewport', () => {
    test('should display properly on mobile viewport', async ({ page, loginPage }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      // Verify key elements are visible
      await expect(page.locator('.inventory_item').first()).toBeVisible();
      await expect(page.locator('.shopping_cart_link')).toBeVisible();
    });

    test('burger menu should work on mobile', async ({ page, loginPage }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      // Open burger menu
      await page.locator('#react-burger-menu-btn').click();
      await expect(page.locator('.bm-menu')).toBeVisible();
    });
  });

  test.describe('Security - Input Sanitization', () => {
    test('should handle script injection in login', async ({ loginPage }) => {
      await loginPage.navigate();
      await loginPage.login('<script>alert("xss")</script>', 'password');
      
      // Should show error, not execute script
      await expect(loginPage.errorMessage).toBeVisible();
      
      // Page should not have been compromised
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).not.toContain('<script>');
    });

    test('should handle script injection in checkout', async ({ 
      loginPage, inventoryPage, cartPage, checkoutPage, page 
    }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.checkout();

      // Try XSS in form fields
      await checkoutPage.fillShippingInfo(
        '<script>alert("xss")</script>',
        '<img onerror="alert(1)" src="x">',
        '"><script>alert("xss")</script>'
      );
      await checkoutPage.continue();

      // Should either show error or sanitize input
      const url = page.url();
      expect(url).toMatch(/checkout-step-(one|two)\.html/);
    });
  });

  test.describe('Visual Smoke Tests', () => {
    test('inventory page should render all key elements', async ({ loginPage, page }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      await expect(page.locator('.inventory_list')).toBeVisible();
      await expect(page.locator('.shopping_cart_link')).toBeVisible();
      await expect(page.locator('.product_sort_container')).toBeVisible();
      await expect(page.locator('#react-burger-menu-btn')).toBeVisible();
    });

    test('cart page should render key elements', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
      await inventoryPage.goToCart();

      await expect(page.locator('.cart_list')).toBeVisible();
      await expect(page.locator('[data-test="checkout"]')).toBeVisible();
      await expect(page.locator('[data-test="continue-shopping"]')).toBeVisible();
    });

    test('checkout page should render key elements', async ({ 
      loginPage, inventoryPage, cartPage, page 
    }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.checkout();

      await expect(page.locator('[data-test="firstName"]')).toBeVisible();
      await expect(page.locator('[data-test="lastName"]')).toBeVisible();
      await expect(page.locator('[data-test="postalCode"]')).toBeVisible();
      await expect(page.locator('[data-test="continue"]')).toBeVisible();
    });
  });

  test.describe('Accessibility Basics', () => {
    test('login page inputs should have labels', async ({ page }) => {
      await page.goto('/');

      // Check that inputs have associated labels or aria-labels
      const usernameInput = page.locator('[data-test="username"]');
      const passwordInput = page.locator('[data-test="password"]');

      const usernamePlaceholder = await usernameInput.getAttribute('placeholder');
      const passwordPlaceholder = await passwordInput.getAttribute('placeholder');

      expect(usernamePlaceholder || await usernameInput.getAttribute('aria-label')).toBeTruthy();
      expect(passwordPlaceholder || await passwordInput.getAttribute('aria-label')).toBeTruthy();
    });

    test('product images should have alt text', async ({ loginPage, page }) => {
      await loginPage.navigate();
      await loginPage.login('standard_user', 'secret_sauce');
      await page.waitForURL('**/inventory.html');

      const images = page.locator('.inventory_item_img img');
      const count = await images.count();

      for (let i = 0; i < count; i++) {
        const alt = await images.nth(i).getAttribute('alt');
        expect(alt).toBeTruthy();
      }
    });
  });
});
