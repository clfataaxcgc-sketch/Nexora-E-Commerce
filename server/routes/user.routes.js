import { Router } from 'express';
import { getUsers, updateUserRole, toggleUserStatus } from '../controllers/user.controller.js';
import { updateProfile, uploadAvatar } from '../controllers/profile.controller.js';
import upload from '../middleware/upload.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();

// Self-service profile routes (any authenticated user).
router.patch('/me', protect, updateProfile);
router.post('/me/avatar', protect, upload.single('avatar'), uploadAvatar);

// Admin-only user management.
router.use(protect, authorize('admin'));
router.get('/', getUsers);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', toggleUserStatus);

export default router;
