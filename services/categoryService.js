const model = require('../models/categoryModel');
const { createService, text, bodyObject } = require('./createService');
module.exports = createService(model, body => {
  bodyObject(body);
  return { name: text(body.name, 'name', 120), description: text(body.description, 'description', 5000, false) };
});
