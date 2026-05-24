// Shared AJV instance. Schemas are compiled once and cached per object;
// validate(schema, payload) returns { valid, errors }.

const Ajv = require('ajv');

const ajv = new Ajv({ allErrors: true, strict: false });
const compiled = new WeakMap();

function validate(schema, payload) {
  let validator = compiled.get(schema);
  if (!validator) {
    validator = ajv.compile(schema);
    compiled.set(schema, validator);
  }
  const valid = validator(payload);
  return { valid, errors: validator.errors || [] };
}

module.exports = { ajv, validate };
