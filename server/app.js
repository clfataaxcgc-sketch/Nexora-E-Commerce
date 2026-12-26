import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';

import env from './config/env.js';
import routes from './routes/index.js';
import { stripeWebhook } from './controllers/payment.controller.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

// --- Security & parsing middleware -----------------------------------
app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);

// Stripe webhook needs the RAW request body for signature verification,
// so it must be registered before express.json() and is excluded from
// the JSON body parser below.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.cookieSecret));
app.use(mongoSanitize()); // strips $ and . operators from user input
app.use(xss()); // sanitizes user input against basic XSS

// Rate limit repeated requests, particularly useful on auth routes.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', apiLimiter);

// --- Logging -----------------------------------------------------------
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// --- Routes --------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Electronics E-commerce API is running' });
});

app.use('/api', routes);

// --- Error handling (must be last) --------------------------------------
app.use(notFound);
app.use(errorHandler);
export default app;
