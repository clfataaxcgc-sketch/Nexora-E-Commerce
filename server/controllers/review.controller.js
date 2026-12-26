import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Recomputes and persists a product's ratingsAverage/ratingsCount from
 * its current set of reviews. Called after any review is created,
 * updated, or deleted so the product document always reflects reality.
 */
const syncProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const { avg = 0, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, {
    ratingsAverage: Math.round(avg * 10) / 10,
    ratingsCount: count,
  });
};

/** @route GET /api/products/:productId/reviews @access Public */
export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort('-createdAt');
  new ApiResponse(200, 'Reviews fetched successfully', { reviews }).send(res);
});

/**
 * @route   POST /api/products/:productId/reviews
 * @access  Private
 * Requires the reviewer to have a delivered order containing this
 * product — the "verified purchase" pattern every serious storefront
 * uses to keep reviews trustworthy.
 */
export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound('Product not found');

  const hasPurchased = await Order.exists({
    user: req.user._id,
    status: 'delivered',
    'items.product': productId,
  });
  if (!hasPurchased) {
    throw ApiError.forbidden('You can only review products from a delivered order');
  }

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) throw ApiError.conflict('You have already reviewed this product');

  const review = await Review.create({ product: productId, user: req.user._id, rating, title, comment });
  await syncProductRating(productId);

  new ApiResponse(201, 'Review submitted successfully', { review }).send(res);
});

/** @route DELETE /api/products/:productId/reviews/:reviewId @access Private (owner or admin) */
export const deleteReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if (!review) throw ApiError.notFound('Review not found');

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You cannot delete this review');
  }

  await review.deleteOne();
  await syncProductRating(productId);

  new ApiResponse(200, 'Review deleted successfully').send(res);
});
