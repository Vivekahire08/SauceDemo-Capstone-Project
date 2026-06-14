// tests/login.spec.js
const { expect } = require('@playwright/test');
const { test } = require('../src/fixtures/testFixtures');

test.describe('Login Functionality', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should login successfully with valid credentials', async ({ loginPage, page }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('should display error for invalid credentials', async ({ loginPage }) => {
    await loginPage.login('invalid_user', 'wrong_password');
    
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Username and password do not match');
  });

  test('should display error for locked out user', async ({ loginPage }) => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('locked out');
  });

  test('should display error for empty username', async ({ loginPage }) => {
    await loginPage.login('', 'secret_sauce');
    
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Username is required');
  });

  test('should display error for empty password', async ({ loginPage }) => {
    await loginPage.login('standard_user', '');
    
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Password is required');
  });

  test('should display error for both empty fields', async ({ loginPage }) => {
    await loginPage.login('', '');
    
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Username is required');
  });

  // Data-driven login tests
  const loginTestCases = [
    { username: 'standard_user', password: 'secret_sauce', shouldSucceed: true },
    { username: 'problem_user', password: 'secret_sauce', shouldSucceed: true },
    { username: 'performance_glitch_user', password: 'secret_sauce', shouldSucceed: true },
    { username: 'error_user', password: 'secret_sauce', shouldSucceed: true },
    { username: 'visual_user', password: 'secret_sauce', shouldSucceed: true },
  ];

  for (const { username, password, shouldSucceed } of loginTestCases) {
    test(`should ${shouldSucceed ? 'succeed' : 'fail'} login for ${username}`, async ({ loginPage, page }) => {
      await loginPage.login(username, password);
      if (shouldSucceed) {
        await expect(page).toHaveURL(/inventory\.html/);
      } else {
        await expect(loginPage.errorMessage).toBeVisible();
      }
    });
  }
});
