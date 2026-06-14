// tests/cart.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Shopping Cart', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
  });

  test('should add single product to cart', async ({ inventoryPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    
    const badgeCount = await inventoryPage.getCartBadgeCount();
    expect(badgeCount).toBe(1);
  });

  test('should add multiple products to cart', async ({ inventoryPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    await inventoryPage.addProductToCartByName('Sauce Labs Bolt T-Shirt');
    
    const badgeCount = await inventoryPage.getCartBadgeCount();
    expect(badgeCount).toBe(3);
  });

  test('should remove product from cart on inventory page', async ({ inventoryPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.removeProductByName('Sauce Labs Backpack');
    
    const badgeCount = await inventoryPage.getCartBadgeCount();
    expect(badgeCount).toBe(0);
  });

  test('should update cart badge when adding/removing products', async ({ inventoryPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    expect(await inventoryPage.getCartBadgeCount()).toBe(2);

    await inventoryPage.removeProductByName('Sauce Labs Backpack');
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);
  });

  test('should display added products in cart page', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    await inventoryPage.goToCart();
    
    const itemNames = await cartPage.getItemNames();
    expect(itemNames).toContain('Sauce Labs Backpack');
    expect(itemNames).toContain('Sauce Labs Bike Light');
  });

  test('should remove product from cart page', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    await inventoryPage.goToCart();

    await cartPage.removeItemByName('Sauce Labs Backpack');
    
    const itemNames = await cartPage.getItemNames();
    expect(itemNames).not.toContain('Sauce Labs Backpack');
    expect(itemNames).toContain('Sauce Labs Bike Light');
  });

  test('should calculate correct subtotal', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack'); // $29.99
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light'); // $9.99
    await inventoryPage.goToCart();
    
    const subtotal = await cartPage.calculateSubtotal();
    expect(subtotal).toBeCloseTo(39.98, 2);
  });

  test('should continue shopping from cart', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.continueShopping();
    
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('cart should be empty initially', async ({ cartPage }) => {
    await cartPage.navigate();
    
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(0);
  });
});
