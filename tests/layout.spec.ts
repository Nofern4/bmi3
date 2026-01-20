import { test, expect } from '@playwright/test';

test.describe('Layout & Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  const username = `layout_user_${Date.now()}`;
  const password = 'Password123!';

  test('Guest View: Header and Footer should display correctly', async ({ page }) => {
    await page.goto('/');

    // 1. Verify Header
    const header = page.locator('header');
    await expect(header).toBeVisible();
    await expect(header.locator('text=BMI Tracker')).toBeVisible();
    
    // Navigation links for guest
    await expect(page.locator('nav a[href="/login"]')).toBeVisible();
    await expect(page.locator('nav a[href="/register"]')).toBeVisible();
    
    // Should NOT show user info or logout
    await expect(page.locator('nav button:has-text("Logout")')).not.toBeVisible();
    await expect(page.locator(`nav:has-text("Hello")`)).not.toBeVisible();

    // 2. Verify Footer
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer).toContainText('BMI Tracker');
    await expect(footer).toContainText('Student ID: 67162110549-7');
  });

  test('Setup: Register User', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    
    // Should redirect to login page
    await expect(page).toHaveURL(/\/login/);
  });

  test('Authenticated View: Header should update navigation', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await expect(page).toHaveURL('/dashboard');

    // 1. Verify Header updates
    // Should show user info
    await expect(page.locator('nav')).toContainText(`Hello, ${username}`);
    
    // Should show Logout button
    await expect(page.locator('nav button:has-text("Logout")')).toBeVisible();
    
    // Should NOT show Login/Register links
    await expect(page.locator('nav a[href="/login"]')).not.toBeVisible();
    await expect(page.locator('nav a[href="/register"]')).not.toBeVisible();

    // 2. Verify Footer remains
    const footer = page.locator('footer');
    await expect(footer).toContainText('Student ID: 67162110549-7');
  });

  test('Navigation Links work correctly', async ({ page }) => {
    // This test can be independent or continue from previous state.
    // If we assume a fresh page, we are guest.
    // If we reuse context (serial mode often reuses if configured, but default playwright creates fresh context per test).
    // In default Playwright, each test gets a fresh context/page. So we are back to Guest.
    
    await page.goto('/');
    
    // Click Login
    await page.click('nav a[href="/login"]');
    await expect(page).toHaveURL(/\/login/);
    
    // Go back home
    await page.click('header a[href="/"]');
    await expect(page).toHaveURL('/');
    
    // Click Register
    await page.click('nav a[href="/register"]');
    await expect(page).toHaveURL(/\/register/);
  });
});
