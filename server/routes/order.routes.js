import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { createOrderValidator, updateOrderStatusValidator } from '../validators/order.validator.js';
import validate from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();

router.use(protect);

router.post('/', createOrderValidator, validate, createOrder);
router.get('/mine', getMyOrders);
router.get('/', authorize('admin'), getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/status', authorize('admin'), updateOrderStatusValidator, validate, updateOrderStatus);

export default router;
