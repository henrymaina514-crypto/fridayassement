const createModel = require('./createModel');
module.exports = createModel('reviews', { productId: 'product_id', author: 'author', rating: 'rating', comment: 'comment' });
