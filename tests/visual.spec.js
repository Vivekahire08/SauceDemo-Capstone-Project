// tests/visual.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Visual Regression', () => {
  test('login page visual snapshot', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffPixels: 100,
    });
  });

  test('inventory page visual snapshot', async ({ loginPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
    
    // Wait for all images to load
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot('inventory-page.png', {
      maxDiffPixels: 200,
    });
  });

  test('cart page visual snapshot', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
    
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    
    await expect(page).toHaveScreenshot('cart-page.png', {
      maxDiffPixels: 100,
    });
  });
});
