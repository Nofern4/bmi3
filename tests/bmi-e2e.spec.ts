import { test, expect } from '@playwright/test';

test.describe('BMI Application E2E Flow', () => {
  // Run tests serially because they depend on the same user being registered
  test.describe.configure({ mode: 'serial' });

  // Use a unique username for each run to avoid conflicts
  const username = `user_${Date.now()}`;
  const password = 'Password123!';

  test('Case 1: User Registration', async ({ page }) => {
    await page.goto('/register');
    
    // Fill registration form
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Should redirect to login page
    await expect(page).toHaveURL(/\/login/);
  });

  test('Case 2: User Login', async ({ page }) => {
    await page.goto('/login');
    
    // Fill login form
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
  });

  test('Case 3: Record BMI', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Go to record page
    await page.goto('/dashboard/record');
    
    // Fill BMI form
    await page.fill('input[name="weight"]', '70'); // 70 kg
    await page.fill('input[name="height"]', '175'); // 175 cm
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard or show success
    await expect(page).toHaveURL('/dashboard');
  });

  test('Case 4: Verify History', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Go to history page
    await page.goto('/dashboard/history');
    
    // Check if the record exists
    // 70kg, 1.75m => BMI = 70 / (1.75*1.75) = 22.86
    await expect(page.locator('body')).toContainText('70');
    await expect(page.locator('body')).toContainText('22.86');
  });

  test('Case 5: Verify MIS Report', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Go to report page
    await page.goto('/dashboard/report');
    
    // Verify page title
    await expect(page.locator('h1')).toContainText('MIS Report');
    
    // Verify chart is present (using a class often used by Recharts or a generic container)
    // We can also check for the Export button
    await expect(page.locator('button', { hasText: 'Export CSV' })).toBeVisible();
  });
});
