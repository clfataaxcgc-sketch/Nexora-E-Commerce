import asyncHandler from 'express-async-handler';
import Address from '../models/Address.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/** @route GET /api/addresses @access Private */
export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort('-isDefault -createdAt');
  new ApiResponse(200, 'Addresses fetched successfully', { addresses }).send(res);
});

/** @route POST /api/addresses @access Private */
export const createAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  const address = await Address.create({ ...req.body, user: req.user._id });
  new ApiResponse(201, 'Address saved successfully', { address }).send(res);
});

/** @route PATCH /api/addresses/:id @access Private */
export const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) throw ApiError.notFound('Address not found');

  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  Object.assign(address, req.body);
  await address.save();

  new ApiResponse(200, 'Address updated successfully', { address }).send(res);
});

/** @route DELETE /api/addresses/:id @access Private */
export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) throw ApiError.notFound('Address not found');
  new ApiResponse(200, 'Address deleted successfully').send(res);
});
