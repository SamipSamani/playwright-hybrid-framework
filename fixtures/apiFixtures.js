// Placeholder for future authenticated-client fixtures.
// Today the API spec instantiates DummyJsonClient directly — fine while
// there's one spec. When a second one lands, move login() into a fixture
// here so each spec gets an already-authenticated client.

const { test, expect } = require('@playwright/test');

module.exports = { test, expect };
