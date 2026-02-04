import { test, expect } from '@playwright/test';

test('checkout flow uses mocked Stripe and backend endpoints', async ({ page }) => {
  // Stub stripe.js to provide a minimal Stripe implementation
  await page.route('**/js.stripe.com/**', async (route) => {
    console.log('Intercepted stripe.js request:', route.request().url());
    const body = `window.Stripe = function(){
      return {
        elements: function(){
          return {
            create: function(type, opts){
              return {
                mount: function(el){ el.innerHTML = '<input placeholder="card" />'; }
              }
            }
          }
        },
        confirmPayment: async function(){
          return { paymentIntent: { id: 'pi_test_123', status: 'succeeded' } };
        }
      }
    }`;

    await route.fulfill({ status: 200, contentType: 'application/javascript', body });
  });

  // Mock create-intent endpoint
  await page.route('**/api/payment/create-intent', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ clientSecret: 'test_secret_123', amount: 1000 }),
    });
  });

  // Mock confirm endpoint
  let confirmCalled = false;
  await page.route('**/api/payment/confirm', async (route) => {
    confirmCalled = true;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    });
  });

  // Mock booking lookup so the page has data to render
  await page.route('**/api/bookings/*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          id: 4,
          type: 'experience',
          totalPrice: 1000,
          formatted: { totalPrice: 10 }
        }
      }),
    });
  });

  // Navigate to checkout page for a known booking id and type
  const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000';
  await page.goto(`${base}/checkout/4?type=experience`);

  // DEBUG: capture current page HTML and screenshot to help diagnose why the Pay button isn't visible
  const fs = require('fs');
  const html = await page.content();
  fs.mkdirSync('test-output', { recursive: true });
  fs.writeFileSync('test-output/checkout.html', html);
  await page.screenshot({ path: 'test-output/checkout.png', fullPage: true });

  // Wait for the Pay button to be enabled and click it
  try {
    const payButton = page.getByRole('button', { name: /Pay/i });
    await expect(payButton).toBeVisible({ timeout: 10000 });
    await payButton.click();

    // Expect success message to appear and backend confirm to have been called
    await expect(page.locator('text=Payment successful!')).toBeVisible({ timeout: 5000 });
    test.expect(confirmCalled).toBeTruthy();
  } catch (err) {
    // Diagnostic: print partial page HTML to test output so we can inspect what's rendered
    const html = await page.content();
    console.log('--- PAGE HTML (truncated 8k) ---\n', html.slice(0, 8000));
    throw err;
  }
});