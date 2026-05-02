import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Core User Flow', () => {
  // Mock the Firebase auth state by injecting into localStorage or intercepting
  test.beforeEach(async ({ page }) => {
    // Navigate to a valid page on the same origin first to set storage
    await page.goto('/');
    
    // Set a dummy auth state so ProtectedRoute lets us through
    await page.evaluate(() => {
      localStorage.setItem('mock_auth_bypass', 'true');
    });
    
    // Intercept network requests to block actual API calls during E2E UI verification
    await page.route('**/api/geocode', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ address: "123 Mock Street" })
    }));
  });

  test('login to chat to location map with accessibility checks', async ({ page }) => {
    // 1. Visit Chat Interface (bypassing login due to mock_auth_bypass)
    // We'd normally use page.goto('/login') and fill credentials, but for this CI E2E 
    // we just want to verify the protected routes and UI state.
    await page.goto('/chat');
    
    const chatInput = page.getByRole('textbox', { name: /chat input/i });
    await expect(chatInput).toBeVisible();
    
    const locationBtn = page.getByRole('button', { name: /share location/i });
    await expect(locationBtn).toBeVisible();

    // Run Axe accessibility scan on the Chat page
    const chatAxeResults = await new AxeBuilder({ page }).analyze();
    // We expect 0 violations on the critical UI paths
    expect(chatAxeResults.violations).toEqual([]);

    // 2. Map / Location Search
    await page.goto('/map');
    
    // Verify Location Search input
    const searchInput = page.getByRole('textbox', { name: /search for polling booths/i });
    await expect(searchInput).toBeVisible();
    
    // Verify the MapView container is present
    const mapRegion = page.getByRole('region', { name: /interactive map/i });
    await expect(mapRegion).toBeVisible();

    // Run Axe accessibility scan on the Map page
    const mapAxeResults = await new AxeBuilder({ page }).analyze();
    expect(mapAxeResults.violations).toEqual([]);
  });
});
