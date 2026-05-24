// JSON Schema for DummyJSON cart responses. Covers both
// POST /carts/add and GET /carts/user/{id}.
//
// additionalProperties is intentionally omitted — we want to catch drift
// on fields we depend on, not break when DummyJSON adds new ones.

const cartProductSchema = {
  type: 'object',
  required: ['id', 'title', 'price', 'quantity', 'total', 'discountPercentage', 'discountedPrice'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    title: { type: 'string', minLength: 1 },
    price: { type: 'number', minimum: 0 },
    quantity: { type: 'integer', minimum: 1 },
    total: { type: 'number', minimum: 0 },
    discountPercentage: { type: 'number', minimum: 0 },
    discountedPrice: { type: 'number', minimum: 0 },
  },
};

const cartSchema = {
  type: 'object',
  required: ['id', 'products', 'total', 'discountedTotal', 'userId', 'totalProducts', 'totalQuantity'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    products: {
      type: 'array',
      minItems: 1,
      items: cartProductSchema,
    },
    total: { type: 'number', minimum: 0 },
    discountedTotal: { type: 'number', minimum: 0 },
    userId: { type: 'integer', minimum: 1 },
    totalProducts: { type: 'integer', minimum: 1 },
    totalQuantity: { type: 'integer', minimum: 1 },
  },
};

module.exports = { cartSchema, cartProductSchema };
