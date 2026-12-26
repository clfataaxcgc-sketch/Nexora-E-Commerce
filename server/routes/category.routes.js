import { Router } from 'express';
import Category from '../models/Category.js';
import createCrudController from '../controllers/crudFactory.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();
const controller = createCrudController(Category, 'category', 'categories');

router.get('/', controller.list);
router.get('/:slug', controller.getOne);
router.post('/', protect, authorize('admin'), controller.create);
router.patch('/:id', protect, authorize('admin'), controller.update);
router.delete('/:id', protect, authorize('admin'), controller.remove);

export default router;
