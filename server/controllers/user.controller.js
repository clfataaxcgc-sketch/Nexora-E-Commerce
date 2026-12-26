import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/** @route GET /api/users @access Private/Admin */
export const getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const [users, total] = await Promise.all([
    User.find()
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(),
  ]);

  new ApiResponse(200, 'Users fetched successfully', {
    users,
    pagination: { total, page, pages: Math.ceil(total / limit) || 1, limit },
  }).send(res);
});

/** @route PATCH /api/users/:id/role @access Private/Admin */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['customer', 'admin'].includes(role)) throw ApiError.badRequest('Role must be "customer" or "admin"');

  if (req.params.id === req.user._id.toString()) {
    throw ApiError.badRequest('You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw ApiError.notFound('User not found');

  new ApiResponse(200, 'User role updated successfully', { user }).send(res);
});

/** @route PATCH /api/users/:id/status @access Private/Admin */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  user.isActive = !user.isActive;
  await user.save();

  new ApiResponse(200, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, { user }).send(res);
});
