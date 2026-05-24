// DummyJSON endpoint paths. Keeps magic strings out of specs.

module.exports = {
  AUTH_LOGIN: '/auth/login',
  CARTS_BY_USER: (userId) => `/carts/user/${userId}`,
  CARTS_ADD: '/carts/add',
};
