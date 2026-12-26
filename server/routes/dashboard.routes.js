import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();

router.get('/stats', protect, authorize('admin'), getDashboardStats);

export default router;
