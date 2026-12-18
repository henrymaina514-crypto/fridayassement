import createController from './createController.js';
import categoryService from '../services/categoryService.js';

export default createController(categoryService, 'Category');
