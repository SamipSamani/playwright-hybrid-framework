// Thin wrapper around Playwright's APIRequestContext.
// Every method wraps itself in test.step() so the HTML report and
// Trace Viewer render a business flow instead of raw HTTP calls.

const { test, expect } = require('@playwright/test');
const endpoints = require('../endpoints');

class DummyJsonClient {
  constructor(request) {
    this.request = request;
    this.token = null;
    this.userId = null;
  }

  async login(username, password) {
    return await test.step(`Authenticate as "${username}"`, async () => {
      const response = await this.request.post(endpoints.AUTH_LOGIN, {
        data: { username, password },
      });

      const status = response.status();
      const body = await response.json();

      expect(response.ok(), `Login failed (HTTP ${status}): ${JSON.stringify(body)}`).toBeTruthy();
      expect(body, 'Login response missing accessToken').toHaveProperty('accessToken');
      expect(body, 'Login response missing id').toHaveProperty('id');

      this.token = body.accessToken;
      this.userId = body.id;

      return { token: this.token, userId: this.userId, status, body };
    });
  }

  async getCartByUserId(userId) {
    return await test.step(`Fetch cart for userId=${userId}`, async () => {
      const response = await this.request.get(endpoints.CARTS_BY_USER(userId), {
        headers: this.#authHeaders(),
      });

      const status = response.status();
      const body = await response.json();

      expect(response.ok(), `GET cart failed (HTTP ${status})`).toBeTruthy();

      return { status, body };
    });
  }

  /**
   * @param {number} userId
   * @param {Array<{ id: number, quantity: number }>} products
   */
  async addToCart(userId, products) {
    const summary = products.map((p) => `productId=${p.id} qty=${p.quantity}`).join(', ');
    return await test.step(`Add to cart for userId=${userId} (${summary})`, async () => {
      const response = await this.request.post(endpoints.CARTS_ADD, {
        headers: this.#authHeaders(),
        data: { userId, products },
      });

      const status = response.status();
      const body = await response.json();

      expect(
        [200, 201].includes(status),
        `Add-to-cart returned unexpected HTTP ${status}: ${JSON.stringify(body)}`,
      ).toBeTruthy();

      return { status, body };
    });
  }

  #authHeaders() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }
}

module.exports = { DummyJsonClient };
