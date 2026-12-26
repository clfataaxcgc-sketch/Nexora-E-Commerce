import { Router } from 'express';
import { uploadProductImages } from '../controllers/upload.controller.js';
import upload from '../middleware/upload.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import authorize from '../middleware/authorize.middleware.js';

const router = Router();

router.post(
  '/products',
  protect,
  authorize('admin'),
  upload.array('images', 6),
  uploadProductImages
);

export default router;
