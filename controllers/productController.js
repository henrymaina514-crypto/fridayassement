import createController from './createController.js';
import productService from '../services/productService.js';

export default createController(productService, 'Product');
