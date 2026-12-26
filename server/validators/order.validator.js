import { body } from 'express-validator';

export const createOrderValidator = [
  body('shippingAddress.fullName').notEmpty().withMessage('Full name is required'),
  body('shippingAddress.phone').notEmpty().withMessage('Phone is required'),
  body('shippingAddress.street').notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city').notEmpty().withMessage('City is required'),
  body('shippingAddress.postalCode').notEmpty().withMessage('Postal code is required'),
  body('shippingAddress.country').notEmpty().withMessage('Country is required'),
  body('paymentMethod').isIn(['stripe', 'cod']).withMessage('Payment method must be "stripe" or "cod"'),
  body('paymentIntentId')
    .if(body('paymentMethod').equals('stripe'))
    .notEmpty()
    .withMessage('paymentIntentId is required for card payments'),
];

export const updateOrderStatusValidator = [
  body('status')
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'])
    .withMessage('Invalid order status'),
];
