import asyncHandler from 'express-async-handler';
import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/** @route GET /api/coupons @access Private/Admin */
export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  new ApiResponse(200, 'Coupons fetched successfully', { coupons }).send(res);
});

/** @route POST /api/coupons @access Private/Admin */
export const createCoupon = asyncHandler(async (req, res) => {
  const code = req.body.code?.toUpperCase();
  const existing = await Coupon.findOne({ code });
  if (existing) throw ApiError.conflict('A coupon with this code already exists');

  const coupon = await Coupon.create({ ...req.body, code, createdBy: req.user._id });
  new ApiResponse(201, 'Coupon created successfully', { coupon }).send(res);
});

/** @route PATCH /api/coupons/:id @access Private/Admin */
export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw ApiError.notFound('Coupon not found');
  new ApiResponse(200, 'Coupon updated successfully', { coupon }).send(res);
});

/** @route DELETE /api/coupons/:id @access Private/Admin */
export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw ApiError.notFound('Coupon not found');
  new ApiResponse(200, 'Coupon deleted successfully').send(res);
});
