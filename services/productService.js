const model = require('../models/productModel');
const { createService, text, positiveInteger, bodyObject, badRequest } = require('./createService');
module.exports = createService(model, body => {
  bodyObject(body);
  if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0 || body.price > 99999999.99 || Math.abs(body.price * 100 - Math.round(body.price * 100)) > 1e-7) {
    badRequest('price must be a non-negative number with at most two decimal places');
  }
  return {
    name: text(body.name, 'name', 200),
    description: text(body.description, 'description', 5000, false),
    price: body.price,
    categoryId: positiveInteger(body.categoryId, 'categoryId')
  };
});
