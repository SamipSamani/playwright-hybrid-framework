// Part 2 — SauceDemo purchase flow.
// login → sort high-to-low → assert sort → add top 2 → cart → checkout
//       → assert "Thank you for your order".

const { test, expect } = require('../../fixtures/pageFixtures');
const { buildCheckoutInfo } = require('../../test-data/checkoutData');
const logger = require('../../utils/logger');

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required env var ${name}. ` +
        `Copy .env.example to .env and populate it, or export ${name} in your shell.`,
    );
  }
  return value;
}

test.describe('SauceDemo — Purchase flow', () => {
  test('Place an order for the top two most expensive items', async ({
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    const username = requireEnv('STANDARD_USER');
    const password = requireEnv('STANDARD_PASSWORD');

    // Login
    await loginPage.goto();
    await loginPage.loginAs(username, password);

    // Sort and verify descending order
    await inventoryPage.waitForLoaded();
    await inventoryPage.sortBy('Price (high to low)');

    const prices = await inventoryPage.getProductPrices();
    expect(prices.length, 'inventory should have products').toBeGreaterThan(0);
    expect(prices[0], 'first item must be the most expensive').toBe(Math.max(...prices));
    expect(prices, 'prices must be in descending order').toEqual(
      [...prices].sort((a, b) => b - a),
    );
    logger.info(`Prices after sort: ${prices.join(', ')}`);

    // Add top two, check badge
    await inventoryPage.addTopNToCart(2);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Cart shows exactly 2
    await inventoryPage.goToCart();
    await cartPage.waitForLoaded();
    await expect(cartPage.cartItems, 'cart should contain exactly 2 items').toHaveCount(2);

    // Checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.fillShippingInfo(buildCheckoutInfo());
    await checkoutPage.confirmOverview();

    // Order complete
    await checkoutPage.assertOrderComplete();
    logger.info('Order completed successfully.');
  });
});
