import model from '../models/categoryModel.js';
import { createService, text, bodyObject } from './createService.js';
export default createService(model, body => {
  bodyObject(body);
  return {
    name: text(body.name, 'name', 120),
    description: text(body.description, 'description', 5000, false)
  };
});
