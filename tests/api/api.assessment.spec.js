// Part 1 — DummyJSON cart flow.
// login → extract token + userId → GET /carts/user/{id}
//        → POST /carts/add → assert status, totals, and schema.

const { test, expect } = require('@playwright/test');
const { DummyJsonClient } = require('../../api/clients/dummyJsonClient');
const { cartSchema } = require('../../api/schemas/cartSchema');
const { validate } = require('../../utils/schemaValidator');
const logger = require('../../utils/logger');

const PRODUCT_ID = 1;
const QUANTITY = 2;

test.describe('DummyJSON — Cart flow', () => {
  test('login → fetch cart → add product → assert (status, totals, schema)', async ({ request }) => {
    const client = new DummyJsonClient(request);

    // Authenticate
    const { token, userId } = await client.login(
      process.env.API_USERNAME,
      process.env.API_PASSWORD,
    );

    expect(token, 'token should be a non-empty string').toEqual(expect.any(String));
    expect(token.length).toBeGreaterThan(0);
    expect(userId, 'userId should be a positive integer').toBeGreaterThan(0);
    logger.info(`Authenticated. userId=${userId}, token length=${token.length}`);

    // Fetch existing cart for this user
    const { status: fetchStatus, body: existingCarts } = await client.getCartByUserId(userId);
    expect(fetchStatus).toBe(200);
    logger.info(`Existing carts for userId=${userId}: ${existingCarts.total ?? 0} record(s)`);

    // Add a product
    const { status: addStatus, body: cart } = await client.addToCart(userId, [
      { id: PRODUCT_ID, quantity: QUANTITY },
    ]);

    // Status
    expect([200, 201], `expected 200 or 201, got ${addStatus}`).toContain(addStatus);

    // Chaining — response must be tied to the user we logged in as
    expect(cart.userId, 'response.userId should match logged-in user').toBe(userId);

    // Product reflects what we sent
    expect(cart.products).toHaveLength(1);
    const product = cart.products[0];
    expect(product.id).toBe(PRODUCT_ID);
    expect(product.quantity).toBe(QUANTITY);

    // Math — line total = price * qty
    const expectedLineTotal = Number((product.price * QUANTITY).toFixed(2));
    expect(product.total, `line total should equal price (${product.price}) * qty (${QUANTITY})`)
      .toBeCloseTo(expectedLineTotal, 2);

    // Math — cart total = sum of line totals
    const expectedCartTotal = cart.products.reduce((sum, p) => sum + p.total, 0);
    expect(cart.total, 'cart.total should equal sum of product line totals')
      .toBeCloseTo(expectedCartTotal, 2);

    // Aggregate counts
    const expectedQuantity = cart.products.reduce((sum, p) => sum + p.quantity, 0);
    expect(cart.totalQuantity).toBe(expectedQuantity);
    expect(cart.totalProducts).toBe(cart.products.length);

    // Schema
    const { valid, errors } = validate(cartSchema, cart);
    expect(valid, `Schema validation failed:\n${JSON.stringify(errors, null, 2)}`).toBe(true);

    logger.info(
      `Cart asserted: cartId=${cart.id}, total=${cart.total}, products=${cart.totalProducts}, qty=${cart.totalQuantity}`,
    );
  });
});
