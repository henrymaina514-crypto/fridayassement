function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}
function text(value, field, maxLength, required = true) {
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || (required && !value.trim()) || value.trim().length > maxLength) {
    badRequest(`${field} must be ${required ? 'a nonempty' : 'a'} string of at most ${maxLength} characters`);
  }
  return value.trim();
}
function positiveInteger(value, field) {
  if (!Number.isSafeInteger(value) || value < 1 || value > 2147483647) badRequest(`${field} must be a positive integer`);
  return value;
}
function id(value) {
  if (!/^[1-9]\d*$/.test(String(value))) badRequest('id must be a positive integer');
  return positiveInteger(Number(value), 'id');
}
function createService(model, validate) {
  return {
    getAll: () => model.getAll(),
    getOne: value => model.getOne(id(value)),
    create: body => model.create(validate(body)),
    update: (value, body) => model.update(id(value), validate(body)),
    remove: value => model.remove(id(value))
  };
}
function bodyObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) badRequest('JSON object body is required');
}
module.exports = { createService, text, positiveInteger, bodyObject, badRequest };
