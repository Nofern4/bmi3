import { test, expect } from '@playwright/test';

test.describe('Negative Scenarios & Validation', () => {
  test.describe.configure({ mode: 'serial' });

  const username = `negative_user_${Date.now()}`;
  const password = 'Password123!';

  test('Case 1: Setup - Register User', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/login/);
  });

  test('Case 2: Duplicate Registration (TC-AUTH-02)', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="username"]', username); // Use same username
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    
    // Should show error message
    await expect(page.locator('text=Username already exists')).toBeVisible();
  });

  test('Case 3: Login with Wrong Password (TC-AUTH-04)', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', 'WrongPass123!');
    await page.click('button[type="submit"]');
    
    // Should show error message
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });

  test('Case 4: BMI Invalid Input (TC-BMI-02)', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Go to record
    await page.goto('/dashboard/record');
    
    // Try negative weight
    await page.fill('input[name="weight"]', '-5');
    await page.fill('input[name="height"]', '170');
    await page.click('button[type="submit"]');
    
    // Check validation (HTML5 validation or server error)
    // Since we handle it in server action:
    // "Please enter valid weight and height"
    await expect(page.locator('text=Please enter valid weight and height')).toBeVisible();
  });
});
