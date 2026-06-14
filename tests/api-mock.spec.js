// tests/api-mock.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('API Mocking', () => {
  test('should mock product data', async ({ page }) => {
    // Intercept and modify responses
    await page.route('**/inventory.html', async (route) => {
      const response = await route.fetch();
      let body = await response.text();
      
      // You could modify the response here if it were a JSON API
      // For static HTML, we'll just verify the route works
      await route.fulfill({ response });
    });

    await page.goto('/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();

    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('should handle mocked error response', async ({ page }) => {
    // Simulate server error for specific requests
    let requestCount = 0;
    await page.route('**/*.jpg', (route) => {
      requestCount++;
      if (requestCount <= 2) {
        route.abort('failed');
      } else {
        route.continue();
      }
    });

    await page.goto('/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();

    // Page should still function
    await expect(page.locator('.inventory_item').first()).toBeVisible();
  });

  test('should fulfill with custom response', async ({ page }) => {
    await page.route('**/api/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ mocked: true, products: [] }),
      });
    });

    // This demonstrates the pattern even though SauceDemo is static
    await page.goto('/');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });
});
