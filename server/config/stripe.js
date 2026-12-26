import Stripe from 'stripe';

// Falls back to a placeholder so the app can boot without a real key in
// development; actual charge/session calls will fail until you set
// STRIPE_SECRET_KEY in your .env.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2024-06-20',
});

export default stripe;
