import { test, expect } from '@playwright/test';

test.describe('User Journey: Login -> BMI Record -> MIS Report -> Logout', () => {
  test.describe.configure({ mode: 'serial' });

  let username = '';
  const password = 'Password123!';

  test.beforeAll(async ({ browser }) => {
    // Generate a unique username for this run
    username = `journey_user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    // Register a new user
    const page = await browser.newPage();
    await page.goto('/register');
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    
    // Wait for redirect to home page (auto-login after register is NOT implemented in some versions, but let's check layout)
    // Actually, looking at previous test, register redirects to /, but doesn't auto-login? 
    // Wait, actions/auth.ts says: cookieStore.set("session", session...); redirect("/");
    // So it DOES auto-login.
    await expect(page).toHaveURL(/\/$/);
    await page.close();
  });

  test('Complete User Journey', async ({ page }) => {
    // 1. Login (or verify already logged in if we reused state? No, let's explicit login to be safe/clear)
    await test.step('Login', async () => {
      await page.goto('/login');
      // If already logged in, it might redirect to dashboard? 
      // app/actions/auth.ts login function redirects to /dashboard if success.
      // But if we visit /login while logged in? Middleware?
      // Let's assume we need to login if session not persisted across contexts in this test setup unless configured.
      // Playwright creates new context per test by default.
      
      await page.fill('input[name="username"]', username);
      await page.fill('input[name="password"]', password);
      await page.click('button[type="submit"]');
      await expect(page).toHaveURL('/dashboard');
    });

    // 2. Navigate to BMI Record
    await test.step('Navigate to BMI Record', async () => {
      await page.click('text=Record New BMI');
      await expect(page).toHaveURL('/dashboard/record');
    });

    // 3. Record BMI
    await test.step('Record BMI Data', async () => {
      await page.fill('input[name="weight"]', '75');
      await page.fill('input[name="height"]', '180');
      await page.click('button[type="submit"]');
      
      // Expect redirect to history
      await expect(page).toHaveURL(/\/dashboard\/history/);
      
      // Verify record exists in history
      await expect(page.locator('table')).toContainText('75');
      await expect(page.locator('table')).toContainText('180');
    });

    // 4. Navigate to MIS Report
    await test.step('Navigate to MIS Report', async () => {
      // Go back to dashboard first or find link
      await page.click('text=Dashboard'); // Link in History page
      await expect(page).toHaveURL('/dashboard');
      
      await page.click('text=View MIS Report');
      await expect(page).toHaveURL('/dashboard/report');
    });

    // 5. Verify MIS Report Content
    await test.step('Verify MIS Report', async () => {
      // Check for summary cards
      await expect(page.locator('text=Total Records')).toBeVisible();
      await expect(page.locator('text=Average BMI')).toBeVisible();
      // Check for charts (rough check if container exists)
      await expect(page.locator('text=BMI Trend')).toBeVisible();
    });

    // 6. Logout
    await test.step('Logout', async () => {
      await page.click('button:has-text("Logout")');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
