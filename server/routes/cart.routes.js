import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyCoupon,
  removeCoupon,
  clearCart,
} from '../controllers/cart.controller.js';
import { addToCartValidator, updateCartItemValidator } from '../validators/cart.validator.js';
import validate from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect); // every cart route requires a logged-in user

router.get('/', getCart);
router.post('/items', addToCartValidator, validate, addToCart);
router.patch('/items/:productId', updateCartItemValidator, validate, updateCartItem);
router.delete('/items/:productId', removeCartItem);
router.post('/coupon', applyCoupon);
router.delete('/coupon', removeCoupon);
router.delete('/', clearCart);

export default router;
