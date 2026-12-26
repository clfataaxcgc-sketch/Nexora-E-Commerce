import { Router } from 'express';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../controllers/coupon.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/', getCoupons);
router.post('/', createCoupon);
router.patch('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);

export default router;
