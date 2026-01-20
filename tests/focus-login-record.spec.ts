import { test, expect } from '@playwright/test';

test.describe('Focus: Login & BMI Recording', () => {
  // Run serially since we need the logged-in state or reused user
  test.describe.configure({ mode: 'serial' });

  let username = '';
  const password = 'Password123!';

  // Setup: Register a user via UI (since API route doesn't exist)
  test.beforeAll(async ({ browser }) => {
    // Generate a unique username for this run
    username = `ui_test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    console.log(`[Setup] Creating user via UI: ${username}`);
    
    const page = await browser.newPage();
    try {
      await page.goto('/register');
      await page.fill('input[name="username"]', username);
      await page.fill('input[name="password"]', password);
      // confirmPassword field does not exist in the register form
      await page.click('button[type="submit"]');
      
      // Wait for redirect to home page (auto-login after register)
      await expect(page).toHaveURL(/\/$/, { timeout: 10000 });
      console.log('[Setup] User created successfully');
    } catch (e) {
      console.error('[Setup] Failed to register user:', e);
      throw e;
    } finally {
      await page.close();
    }
  });

  test('Test 1: User Login', async ({ page }) => {
    test.setTimeout(60000); // Give more time for slow environments
    console.log('[Test 1] Starting Login Test');

    await test.step('Navigate to Login Page', async () => {
      console.log('[Test 1] Navigating to /login');
      await page.goto('/login');
    });
    
    await test.step('Fill Credentials', async () => {
      await page.fill('input[name="username"]', username);
      await page.fill('input[name="password"]', password);
    });
    
    await test.step('Submit Login Form', async () => {
      await page.click('button[type="submit"]');
    });
    
    await test.step('Verify Successful Login', async () => {
      await expect(page).toHaveURL('/dashboard');
      await expect(page.locator('nav')).toContainText(`Hello, ${username}`);
    });
  });

  test('Test 2: Record BMI (Weight & Height Input)', async ({ page }) => {
    // Quick Login Step to ensure authenticated state
    await test.step('Pre-condition: Login', async () => {
      await page.goto('/login');
      await page.fill('input[name="username"]', username);
      await page.fill('input[name="password"]', password);
      await page.click('button[type="submit"]');
      await expect(page).toHaveURL('/dashboard');
    });

    await test.step('Navigate to Record Page', async () => {
      await page.goto('/dashboard/record');
      await expect(page.locator('input[name="weight"]')).toBeVisible();
      await expect(page.locator('input[name="height"]')).toBeVisible();
    });

    await test.step('Fill Weight and Height', async () => {
      await page.fill('input[name="weight"]', '75'); // 75 kg
      await page.fill('input[name="height"]', '180'); // 180 cm
    });
    
    await test.step('Submit BMI Record', async () => {
      await page.click('button[type="submit"]');
    });

    await test.step('Verify Redirect/Success', async () => {
      // The action redirects to /dashboard/history on success
      await expect(page).toHaveURL(/\/dashboard\/history/, { timeout: 10000 });
    });
  });
});
