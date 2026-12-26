import asyncHandler from 'express-async-handler';
import Notification from '../models/Notification.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Creates a notification document. Called from order/payment flows
 * (see order.controller.js) rather than exposed as its own public
 * endpoint. Failures here are swallowed by the caller so a
 * notification issue never blocks the underlying order/payment action.
 */
export const notifyUser = async ({ userId, type, title, message, link = '' }) => {
  return Notification.create({ user: userId, type, title, message, link });
};

/** @route GET /api/notifications @access Private */
export const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });

  new ApiResponse(200, 'Notifications fetched successfully', { notifications, unreadCount }).send(res);
});

/** @route PATCH /api/notifications/:id/read @access Private */
export const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.updateOne(
    { _id: req.params.id, user: req.user._id },
    { isRead: true }
  );
  new ApiResponse(200, 'Notification marked as read').send(res);
});

/** @route PATCH /api/notifications/read-all @access Private */
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  new ApiResponse(200, 'All notifications marked as read').send(res);
});
