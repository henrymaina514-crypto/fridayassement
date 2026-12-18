import express from 'express';
import categoryController from '../controllers/categoryController.js';
import productController from '../controllers/productController.js';
import reviewController from '../controllers/reviewController.js';

const router = express.Router();
for (const [path, controller] of [
  ['/categories', categoryController],
  ['/products', productController],
  ['/reviews', reviewController]
]) {
  router.get(path, controller.getAll);
  router.get(`${path}/:id`, controller.getOne);
  router.post(path, controller.create);
  router.put(`${path}/:id`, controller.update);
  router.delete(`${path}/:id`, controller.remove);
}

export default router;
