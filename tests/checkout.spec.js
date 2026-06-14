// tests/checkout.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ loginPage, inventoryPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
  });

  test('should complete checkout successfully (happy path)', async ({ 
    inventoryPage, cartPage, checkoutPage, page 
  }) => {
    // Add products
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    await inventoryPage.goToCart();

    // Start checkout
    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // Fill shipping info
    await checkoutPage.fillShippingInfo('John', 'Doe', '12345');
    await checkoutPage.continue();
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    // Verify overview and finish
    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete\.html/);

    // Verify completion
    const header = await checkoutPage.getCompleteHeader();
    expect(header).toBe('Thank you for your order!');
  });

  test('should display error for empty first name', async ({ 
    inventoryPage, cartPage, checkoutPage 
  }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();

    await checkoutPage.fillShippingInfo('', 'Doe', '12345');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('First Name is required');
  });

  test('should display error for empty last name', async ({ 
    inventoryPage, cartPage, checkoutPage 
  }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();

    await checkoutPage.fillShippingInfo('John', '', '12345');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('Last Name is required');
  });

  test('should display error for empty postal code', async ({ 
    inventoryPage, cartPage, checkoutPage 
  }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();

    await checkoutPage.fillShippingInfo('John', 'Doe', '');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('Postal Code is required');
  });

  test('should display correct totals on checkout overview', async ({ 
    inventoryPage, cartPage, checkoutPage, page 
  }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack'); // $29.99
    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light'); // $9.99
    await inventoryPage.goToCart();
    await cartPage.checkout();

    await checkoutPage.fillShippingInfo('John', 'Doe', '12345');
    await checkoutPage.continue();

    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();

    expect(subtotal).toBeCloseTo(39.98, 2);
    expect(tax).toBeGreaterThan(0);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  test('should not allow checkout with empty cart', async ({ cartPage, page }) => {
    await cartPage.navigate();
    await cartPage.checkout();
    
    // Should still be on checkout step one, but with no items
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('should return to products after completing order', async ({ 
    inventoryPage, cartPage, checkoutPage, page 
  }) => {
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();
    await checkoutPage.fillShippingInfo('John', 'Doe', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();
    await checkoutPage.backToProducts();

    await expect(page).toHaveURL(/inventory\.html/);
  });
});
