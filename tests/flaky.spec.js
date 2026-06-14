// tests/flaky.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Known Flaky Tests', () => {
  // Mark individual tests as flaky with retries
  test('performance glitch user login - known to be slow', async ({ loginPage, page }) => {
    test.info().annotations.push({ type: 'flaky', description: 'Performance user is intentionally slow' });
    
    await loginPage.navigate();
    await loginPage.login('performance_glitch_user', 'secret_sauce');
    
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 15000 });
  });

  // Use test.fixme for tests that are broken and need fixing
  test.fixme('problem user images are broken', async ({ loginPage, page }) => {
    await loginPage.navigate();
    await loginPage.login('problem_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');

    // This test documents a known issue with problem_user
    const firstImage = page.locator('.inventory_item_img img').first();
    const src = await firstImage.getAttribute('src');
    expect(src).not.toContain('sl-404');
  });
});

// Configure retries for specific test file
test.describe.configure({ retries: 2 });
