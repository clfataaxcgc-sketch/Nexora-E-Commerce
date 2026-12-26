import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import stripe from '../config/stripe.js';
import { buildCartSummary, getOrCreateCart } from './cart.controller.js';
import { notifyUser } from './notification.controller.js';

const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'processing'];

/**
 * @route   POST /api/orders
 * @access  Private
 * Builds the order from the user's current cart (server-computed prices,
 * never trusting client-sent totals), decrements stock, and clears the
 * cart. Wrapped in a transaction so a failure partway through can't
 * leave stock decremented without an order existing.
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, billingAddress, paymentMethod, paymentIntentId } = req.body;

  if (!shippingAddress) throw ApiError.badRequest('Shipping address is required');
  if (!['stripe', 'cod'].includes(paymentMethod)) {
    throw ApiError.badRequest('Payment method must be "stripe" or "cod"');
  }

  const cart = await getOrCreateCart(req.user._id);
  const cartSummary = await buildCartSummary(cart);

  if (cartSummary.items.length === 0) throw ApiError.badRequest('Your cart is empty');
  if (cartSummary.couponError) throw ApiError.badRequest(cartSummary.couponError);

  // For card payments, never trust the client's say-so that payment
  // succeeded — verify the PaymentIntent directly with Stripe and check
  // its amount matches this cart's total before marking the order paid.
  if (paymentMethod === 'stripe') {
    if (!paymentIntentId) throw ApiError.badRequest('paymentIntentId is required for card payments');

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== 'succeeded') {
      throw ApiError.badRequest('Payment has not succeeded yet');
    }
    if (intent.metadata?.userId !== req.user._id.toString()) {
      throw ApiError.forbidden('This payment does not belong to your account');
    }
    const expectedAmount = Math.round(cartSummary.summary.total * 100);
    if (intent.amount !== expectedAmount) {
      throw ApiError.badRequest('Payment amount does not match the current cart total');
    }
  }

  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      // Re-check stock and decrement it atomically per item.
      const orderItems = [];
      for (const item of cartSummary.items) {
        const product = await Product.findById(item.product._id).session(session);
        if (!product || product.stock < item.quantity) {
          throw ApiError.badRequest(`"${item.product.name}" no longer has enough stock`);
        }
        product.stock -= item.quantity;
        await product.save({ session });

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0]?.url || '',
          price: Math.round(product.price * (1 - product.discount / 100) * 100) / 100,
          quantity: item.quantity,
        });
      }

      if (cart.couponCode) {
        await Coupon.updateOne({ code: cart.couponCode }, { $inc: { usedCount: 1 } }).session(session);
      }

      const created = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            billingAddress: billingAddress || shippingAddress,
            paymentMethod,
            couponCode: cart.couponCode,
            itemsPrice: cartSummary.summary.subtotal,
            discountAmount: cartSummary.summary.couponDiscount,
            shippingPrice: cartSummary.summary.shipping,
            taxPrice: cartSummary.summary.tax,
            totalPrice: cartSummary.summary.total,
            status: 'pending',
            isPaid: paymentMethod === 'stripe', // already verified against Stripe above
            paidAt: paymentMethod === 'stripe' ? new Date() : undefined,
            stripePaymentIntentId: paymentMethod === 'stripe' ? paymentIntentId : undefined,
          },
        ],
        { session }
      );
      order = created[0];

      cart.items = [];
      cart.couponCode = null;
      await cart.save({ session });
    });
  } finally {
    session.endSession();
  }

  new ApiResponse(201, 'Order placed successfully', { order }).send(res);

  // Fire-and-forget: a notification failure should never fail the order.
  notifyUser({
    userId: req.user._id,
    type: order.paymentMethod === 'stripe' ? 'payment_success' : 'order_placed',
    title: order.paymentMethod === 'stripe' ? 'Payment received' : 'Order placed',
    message: `Your order for $${order.totalPrice.toFixed(2)} has been received.`,
    link: `/orders/${order._id}`,
  }).catch((err) => console.warn('Failed to create order notification:', err.message));
});

/** @route GET /api/orders/mine @access Private */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  new ApiResponse(200, 'Orders fetched successfully', { orders }).send(res);
});

/** @route GET /api/orders/:id @access Private (owner or admin) */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You do not have access to this order');
  }

  new ApiResponse(200, 'Order fetched successfully', { order }).send(res);
});

/** @route PATCH /api/orders/:id/cancel @access Private (owner) */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (order.user.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('You do not have access to this order');
  }
  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    throw ApiError.badRequest(`Order cannot be cancelled once it is "${order.status}"`);
  }

  // Restock items.
  await Promise.all(
    order.items.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }))
  );

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  await order.save();

  new ApiResponse(200, 'Order cancelled successfully', { order }).send(res);
});

/** @route GET /api/orders @access Private/Admin */
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  new ApiResponse(200, 'Orders fetched successfully', {
    orders,
    pagination: { total, page, pages: Math.ceil(total / limit) || 1, limit },
  }).send(res);
});

const VALID_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
];

/** @route PATCH /api/orders/:id/status @access Private/Admin */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) throw ApiError.badRequest('Invalid order status');

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  order.status = status;
  if (status === 'delivered') order.deliveredAt = new Date();
  if (status === 'cancelled') {
    order.cancelledAt = new Date();
    await Promise.all(
      order.items.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }))
    );
  }

  await order.save();
  new ApiResponse(200, 'Order status updated', { order }).send(res);

  const statusMessages = {
    shipped: { type: 'shipping_update', title: 'Order shipped', message: 'Your order is on its way.' },
    out_for_delivery: { type: 'shipping_update', title: 'Out for delivery', message: 'Your order will arrive today.' },
    delivered: { type: 'delivery_update', title: 'Order delivered', message: 'Your order has been delivered.' },
  };
  const note = statusMessages[status];
  if (note) {
    notifyUser({
      userId: order.user,
      type: note.type,
      title: note.title,
      message: note.message,
      link: `/orders/${order._id}`,
    }).catch((err) => console.warn('Failed to create status notification:', err.message));
  }
});
