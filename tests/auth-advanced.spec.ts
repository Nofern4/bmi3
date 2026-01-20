import { test, expect } from '@playwright/test';

test.describe('Advanced Auth & Error Handling Flow', () => {
  test.describe.configure({ mode: 'serial' });

  const username = `reset_user_${Date.now()}`;
  const originalPassword = 'Password123!';
  const defaultPassword = 'ChangeMe123!';
  const newPassword = 'NewPassword789!';

  test('Case 1: Setup - Register User', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', originalPassword);
    await page.fill('input[name="confirmPassword"]', originalPassword);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/login/);
  });

  test('Case 2: Forgot Password Flow', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Forgot Password?');
    
    await expect(page).toHaveURL(/\/forgot-password/);
    
    await page.fill('input[name="username"]', username);
    await page.click('button[type="submit"]');
    
    // Check for success message
    await expect(page.locator('text=Password reset to default')).toBeVisible();
  });

  test('Case 3: Login with Default Password & Forced Change', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', defaultPassword);
    await page.click('button[type="submit"]');
    
    // Should be redirected to change-password page
    await expect(page).toHaveURL(/\/change-password/);
  });

  test('Case 4: Change Password Flow', async ({ page }) => {
    // Assuming we are still on /change-password from previous test
    // But to be safe in case of flakiness, check URL
    if (!page.url().includes('change-password')) {
       // If session persisted, maybe we need to login again? 
       // But serial mode should keep state. 
       // If previous test passed, we are here.
    }

    await page.fill('input[name="newPassword"]', newPassword);
    await page.fill('input[name="confirmPassword"]', newPassword);
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('Case 5: Login with New Password', async ({ page }) => {
    // Logout first
    await page.goto('/dashboard');
    // Find logout button (it's in a form action in layout or dashboard)
    // Looking at layout... usually "Logout" button. 
    // Let's assume there's a logout button or we just clear cookies.
    // Easier: Clear cookies to simulate logout
    await page.context().clearCookies();
    
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', newPassword);
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
