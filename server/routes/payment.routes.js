import { Router } from 'express';
import { createPaymentIntent } from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Note: the webhook route is NOT here — it's mounted separately in
// app.js, before express.json(), because Stripe requires the raw
// request body for signature verification.
router.post('/create-intent', protect, createPaymentIntent);

export default router;
