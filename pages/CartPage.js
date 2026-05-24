// SauceDemo cart page.

const { test, expect } = require('@playwright/test');

class CartPage {
  constructor(page) {
    this.page = page;
    // exposed so specs can call toHaveCount() directly
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  async waitForLoaded() {
    await test.step('Wait for cart', async () => {
      await expect(this.cartItems.first()).toBeVisible();
    });
  }

  async proceedToCheckout() {
    await test.step('Proceed to checkout', async () => {
      await this.checkoutButton.click();
      await this.page.waitForURL('**/checkout-step-one.html');
    });
  }
}

module.exports = { CartPage };
