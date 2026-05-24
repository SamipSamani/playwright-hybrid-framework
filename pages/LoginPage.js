// SauceDemo login page.

const { test, expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async goto() {
    await test.step('Open login page', async () => {
      await this.page.goto('/');
      await expect(this.usernameInput).toBeVisible();
    });
  }

  async loginAs(username, password) {
    await test.step(`Login as "${username}"`, async () => {
      await this.usernameInput.fill(username);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
    });
  }
}

module.exports = { LoginPage };
