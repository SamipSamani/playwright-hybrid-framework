// Deterministic shipping payload for SauceDemo checkout.
// Function (not constant) so specs can override per-test without
// mutating a shared object.

function buildCheckoutInfo(overrides = {}) {
  return {
    firstName: 'Ada',
    lastName: 'Lovelace',
    postalCode: '10001',
    ...overrides,
  };
}

module.exports = { buildCheckoutInfo };
