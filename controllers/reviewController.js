import createController from './createController.js';
import reviewService from '../services/reviewService.js';

export default createController(reviewService, 'Review');
