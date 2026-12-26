import { Router } from 'express';
import { getProductReviews, createReview, deleteReview } from '../controllers/review.controller.js';
import { createReviewValidator } from '../validators/review.validator.js';
import validate from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router({ mergeParams: true }); // mergeParams to access :productId from the parent router

router.get('/', getProductReviews);
router.post('/', protect, createReviewValidator, validate, createReview);
router.delete('/:reviewId', protect, deleteReview);

export default router;
