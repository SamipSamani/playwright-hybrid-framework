// SauceDemo inventory listing. data-test locators only —
// the "Add to cart" button flips text to "Remove" after a click,
// so text-based selectors break mid-test.

const { test, expect } = require('@playwright/test');

class InventoryPage {
  constructor(page) {
    this.page = page;
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.productCards = page.locator('[data-test="inventory-item"]');
    this.productPrices = page.locator('[data-test="inventory-item-price"]');
    // prefix match — each add button is data-test="add-to-cart-<sku>"
    this.addToCartButtons = page.locator('[data-test^="add-to-cart"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  async waitForLoaded() {
    await test.step('Wait for inventory', async () => {
      await expect(this.productCards.first()).toBeVisible();
    });
  }

  async sortBy(label) {
    await test.step(`Sort products by "${label}"`, async () => {
      await this.sortDropdown.selectOption({ label });
      await expect(this.productPrices.first()).toBeVisible();
    });
  }

  /** @returns {Promise<number[]>} prices in DOM order */
  async getProductPrices() {
    return await test.step('Read product prices', async () => {
      const priceTexts = await this.productPrices.allInnerTexts();
      return priceTexts.map((t) => parseFloat(t.replace('$', '').trim()));
    });
  }

  async addTopNToCart(n) {
    await test.step(`Add top ${n} product(s)`, async () => {
      // re-resolve the locator each iteration — the button list is stable
      // (buttons don't disappear, they swap to "Remove"), so nth(i) always
      // hits the i-th product in the current sort order.
      for (let i = 0; i < n; i++) {
        await this.addToCartButtons.nth(i).click();
      }
      await expect(this.cartBadge).toHaveText(String(n));
    });
  }

  async goToCart() {
    await test.step('Open cart', async () => {
      await this.cartLink.click();
      await this.page.waitForURL('**/cart.html');
    });
  }
}

module.exports = { InventoryPage };
