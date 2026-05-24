// SauceDemo checkout flow. One class covers all three steps
// (info → overview → complete); the screens have too few elements
// to justify three files.

const { test, expect } = require('@playwright/test');

class CheckoutPage {
  constructor(page) {
    this.page = page;

    // Step 1 — info
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');

    // Step 2 — overview
    // SauceDemo doesn't expose summary-info as data-test; fall back to class.
    this.summaryInfo = page.locator('[data-test="summary-info"], .summary_info');
    this.itemTotalLabel = page.locator('[data-test="subtotal-label"]');
    this.finishButton = page.locator('[data-test="finish"]');

    // Step 3 — complete
    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.completeText = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  /**
   * @param {{ firstName: string, lastName: string, postalCode: string }} info
   */
  async fillShippingInfo({ firstName, lastName, postalCode }) {
    await test.step(`Fill shipping info (${firstName} ${lastName}, ${postalCode})`, async () => {
      await expect(this.firstNameInput).toBeVisible();
      await this.firstNameInput.fill(firstName);
      await this.lastNameInput.fill(lastName);
      await this.postalCodeInput.fill(postalCode);
      await this.continueButton.click();
      await this.page.waitForURL('**/checkout-step-two.html');
    });
  }

  async confirmOverview() {
    await test.step('Confirm order overview', async () => {
      await expect(this.summaryInfo).toBeVisible();
      await this.finishButton.click();
      await this.page.waitForURL('**/checkout-complete.html');
    });
  }

  async assertOrderComplete() {
    await test.step('Assert order complete', async () => {
      await expect(this.completeHeader).toBeVisible();
      await expect(this.completeHeader).toContainText('Thank you for your order');
    });
  }
}

module.exports = { CheckoutPage };
