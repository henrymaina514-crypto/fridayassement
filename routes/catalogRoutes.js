const express = require('express');
const router = express.Router();
for (const [path, controller] of [
  ['/categories', require('../controllers/categoryController')],
  ['/products', require('../controllers/productController')],
  ['/reviews', require('../controllers/reviewController')]
]) {
  router.get(path, controller.getAll);
  router.get(`${path}/:id`, controller.getOne);
  router.post(path, controller.create);
  router.put(`${path}/:id`, controller.update);
  router.delete(`${path}/:id`, controller.remove);
}
module.exports = router;
