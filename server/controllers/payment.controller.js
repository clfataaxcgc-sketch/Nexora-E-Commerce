import asyncHandler from 'express-async-handler';
import stripe from '../config/stripe.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { buildCartSummary, getOrCreateCart } from './cart.controller.js';

/**
 * @route   POST /api/payments/create-intent
 * @access  Private
 * Creates a Stripe PaymentIntent for the user's current cart total.
 * The frontend uses the returned client_secret with Stripe Elements
 * to collect card details; the order itself is created via
 * POST /api/orders (paymentMethod: "stripe") after payment succeeds.
 *
 * Requires a real STRIPE_SECRET_KEY in .env — with the placeholder
 * value this call will fail with a Stripe auth error, by design.
 */
export const createPaymentIntent = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const summary = await buildCartSummary(cart);

  if (summary.items.length === 0) throw ApiError.badRequest('Your cart is empty');
  if (summary.couponError) throw ApiError.badRequest(summary.couponError);

  const amountInCents = Math.round(summary.summary.total * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: 'usd',
    metadata: { userId: req.user._id.toString() },
    automatic_payment_methods: { enabled: true },
  });

  new ApiResponse(200, 'Payment intent created', {
    clientSecret: paymentIntent.client_secret,
    amount: summary.summary.total,
  }).send(res);
});

/**
 * @route   POST /api/payments/webhook
 * @access  Public (verified via Stripe signature, not auth)
 * Stripe calls this directly — must be mounted with the raw body
 * parser (see app.js), not express.json(), or signature verification
 * will fail.
 */
export const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      // The order is created client-side after this succeeds (see
      // createOrder). For a fully server-driven flow, look up the
      // pending order by paymentIntent.id here and mark it paid instead.
      console.log('Payment succeeded:', event.data.object.id);
      break;
    default:
      break;
  }

  res.json({ received: true });
});
