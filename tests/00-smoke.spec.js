const { test, expect } = require('@playwright/test');

test('SauceDemo basic login add cart checkout smoke test', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');

  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory.html/);
  await expect(page.locator('.inventory_list')).toBeVisible();

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

  await page.locator('.shopping_cart_link').click();
  await expect(page).toHaveURL(/cart.html/);
  await expect(page.locator('.cart_item')).toHaveCount(1);

  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="firstName"]').fill('Hemangi');
  await page.locator('[data-test="lastName"]').fill('Ahire');
  await page.locator('[data-test="postalCode"]').fill('411033');
  await page.locator('[data-test="continue"]').click();

  await expect(page).toHaveURL(/checkout-step-two.html/);

  await page.locator('[data-test="finish"]').click();

  await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
});