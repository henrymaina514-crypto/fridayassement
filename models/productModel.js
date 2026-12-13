const createModel = require('./createModel');
module.exports = createModel('products', { name: 'name', description: 'description', price: 'price', categoryId: 'category_id' });
