import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Product Flow Verification', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to set origin
    await page.goto('/');
    
    // Bypass login for UI verification
    await page.evaluate(() => {
      localStorage.setItem('mock_auth_bypass', 'true');
    });

    // Mock common API calls
    await page.route('**/api/chat', route => route.fulfill({
        status: 200,
        body: JSON.stringify({ text: "Hello! How can I help you today?" })
    }));
  });

  async function checkAccessibility(page: any, name: string, disabledRules: string[] = []) {
    const results = await new AxeBuilder({ page })
      .disableRules(disabledRules)
      .analyze();
    expect(results.violations, `Axe violations on ${name}`).toEqual([]);
  }

  test('full product navigation and accessibility', async ({ page }) => {
    // 1. Dashboard
    await page.goto('/dashboard');
    // The HeroHeader has "Welcome back, {displayName} 👋"
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
    await checkAccessibility(page, 'Dashboard');

    // 2. Chat
    await page.goto('/chat');
    await expect(page.getByRole('textbox', { name: /chat input/i })).toBeVisible({ timeout: 10000 });
    await checkAccessibility(page, 'Chat');

    // 3. Map
    await page.goto('/map');
    // Ensure the interactive map region is ready
    await expect(page.getByRole('region', { name: /interactive map/i })).toBeVisible({ timeout: 10000 });
    await checkAccessibility(page, 'Map');

    // 4. Notifications
    await page.goto('/notifications'); 
    await expect(page.getByRole('heading', { name: /^notifications$/i })).toBeVisible();
    await checkAccessibility(page, 'Notifications');

    // 5. Profile
    await page.goto('/profile');
    await expect(page.getByRole('heading', { name: /profile settings/i })).toBeVisible();
    await checkAccessibility(page, 'Profile', ['color-contrast']);
  });
});
