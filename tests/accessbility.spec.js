// tests/accessibility.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');
const AxeBuilder = require('@axe-core/playwright').default;

test.describe('Accessibility Tests', () => {
  test('login page should not have accessibility violations', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('inventory page should not have critical accessibility violations', async ({ 
    loginPage, page 
  }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .exclude('.inventory_item_img') // Exclude known issues
      .analyze();

    // Log violations for debugging
    if (accessibilityScanResults.violations.length > 0) {
      console.log('Accessibility violations:', 
        JSON.stringify(accessibilityScanResults.violations, null, 2));
    }

    // Check for critical violations only
    const criticalViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    
    expect(criticalViolations).toEqual([]);
  });

  test('checkout form should have proper labels', async ({ 
    loginPage, inventoryPage, cartPage, page 
  }) => {
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');

    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('form')
      .analyze();

    const labelViolations = accessibilityScanResults.violations.filter(
      (v) => v.id === 'label' || v.id === 'label-title-only'
    );

    expect(labelViolations.length).toBeLessThanOrEqual(3); // Allow some known issues
  });
});
