import { Router } from 'express';
import {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
} from '../controllers/product.controller.js';
import {
  createProductValidator,
  getProductsValidator,
} from '../validators/product.validator.js';
import validate from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';
import reviewRoutes from './review.routes.js';

const router = Router();

router.use('/:productId/reviews', reviewRoutes);

router.get('/admin/all', protect, authorize('admin'), getAdminProducts);
router.get('/', getProductsValidator, validate, getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);
router.post('/', protect, authorize('admin'), createProductValidator, validate, createProduct);
router.patch('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;

