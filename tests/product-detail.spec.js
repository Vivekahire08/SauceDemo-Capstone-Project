// tests/product-detail.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Product Detail Page', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
  });

  test('should open product detail page', async ({ inventoryPage, productDetailPage }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    
    const name = await productDetailPage.getName();
    expect(name).toBe('Sauce Labs Backpack');
  });

  test('should display product description on detail page', async ({ inventoryPage, productDetailPage }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    
    const description = await productDetailPage.getDescription();
    expect(description).toBeTruthy();
    expect(description.length).toBeGreaterThan(10);
  });

  test('should display product price on detail page', async ({ inventoryPage, productDetailPage }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    
    const price = await productDetailPage.getPrice();
    expect(price).toBe(29.99);
  });

  test('should add product to cart from detail page', async ({ inventoryPage, productDetailPage, page }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    await productDetailPage.addToCart();
    
    const cartBadge = page.locator('.shopping_cart_badge');
    await expect(cartBadge).toHaveText('1');
  });

  test('should remove product from cart on detail page', async ({ inventoryPage, productDetailPage, page }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    await productDetailPage.addToCart();
    await productDetailPage.removeFromCart();
    
    const cartBadge = page.locator('.shopping_cart_badge');
    await expect(cartBadge).not.toBeVisible();
  });

  test('should navigate back to products from detail page', async ({ inventoryPage, productDetailPage, page }) => {
    await inventoryPage.openProductByName('Sauce Labs Backpack');
    await productDetailPage.goBack();
    
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
