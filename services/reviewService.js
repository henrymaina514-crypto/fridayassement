const model = require('../models/reviewModel');
const { createService, text, positiveInteger, bodyObject, badRequest } = require('./createService');
module.exports = createService(model, body => {
  bodyObject(body);
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) badRequest('rating must be an integer from 1 to 5');
  return {
    productId: positiveInteger(body.productId, 'productId'),
    author: text(body.author, 'author', 120),
    rating: body.rating,
    comment: text(body.comment, 'comment', 5000, false)
  };
});
