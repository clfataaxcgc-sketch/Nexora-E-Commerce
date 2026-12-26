import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/** @route PATCH /api/users/me @access Private */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  await user.save();

  new ApiResponse(200, 'Profile updated successfully', { user }).send(res);
});

/**
 * @route   POST /api/users/me/avatar
 * @access  Private
 * Requires real CLOUDINARY_* credentials in .env.
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('An image file is required');

  const user = await User.findById(req.user._id);

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'ecommerce/avatars' },
      (error, res) => (error ? reject(error) : resolve(res))
    );
    stream.end(req.file.buffer);
  });

  if (user.avatar?.publicId) {
    await cloudinary.uploader.destroy(user.avatar.publicId).catch(() => {});
  }

  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save();

  new ApiResponse(200, 'Avatar updated successfully', { user }).send(res);
});
