import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING = 5.99;
const TAX_RATE = 0.08;

/**
 * Populates cart items with live product data and computes a summary
 * (subtotal, discount, shipping, tax, total). Recomputing from the DB
 * on every read keeps prices honest even if a product's price changed
 * after it was added to the cart.
 */
const buildCartSummary = async (cart) => {
  const populated = await cart.populate('items.product');

  const activeItems = populated.items.filter((i) => !i.savedForLater && i.product);
  const savedItems = populated.items.filter((i) => i.savedForLater && i.product);

  const subtotal = activeItems.reduce((sum, item) => {
    const price = item.product.price * (1 - (item.product.discount || 0) / 100);
    return sum + price * item.quantity;
  }, 0);

  let couponDiscount = 0;
  let couponError = null;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
    if (!coupon || coupon.expiresAt < new Date() || subtotal < coupon.minPurchase) {
      couponError = 'Coupon is no longer valid for this cart';
    } else {
      couponDiscount =
        coupon.discountType === 'percentage'
          ? subtotal * (coupon.discountValue / 100)
          : Math.min(coupon.discountValue, subtotal);
    }
  }

  const afterDiscount = subtotal - couponDiscount;
  const shipping = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = Math.round(afterDiscount * TAX_RATE * 100) / 100;
  const total = Math.round((afterDiscount + shipping + tax) * 100) / 100;

  return {
    _id: cart._id,
    items: activeItems,
    savedItems,
    couponCode: cart.couponCode,
    couponError,
    summary: {
      subtotal: Math.round(subtotal * 100) / 100,
      couponDiscount: Math.round(couponDiscount * 100) / 100,
      shipping,
      tax,
      total,
    },
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

/** @route GET /api/cart @access Private */
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  new ApiResponse(200, 'Cart fetched successfully', await buildCartSummary(cart)).send(res);
});

/** @route POST /api/cart/items @access Private */
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw ApiError.notFound('Product not found');
  if (product.stock < quantity) throw ApiError.badRequest('Not enough stock available');

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId && !i.savedForLater);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  new ApiResponse(200, 'Item added to cart', await buildCartSummary(cart)).send(res);
});

/** @route PATCH /api/cart/items/:productId @access Private */
export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity, savedForLater } = req.body;

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) throw ApiError.notFound('Item not found in cart');

  if (quantity !== undefined) {
    if (quantity < 1) throw ApiError.badRequest('Quantity must be at least 1');
    item.quantity = quantity;
  }
  if (savedForLater !== undefined) item.savedForLater = savedForLater;

  await cart.save();
  new ApiResponse(200, 'Cart item updated', await buildCartSummary(cart)).send(res);
});

/** @route DELETE /api/cart/items/:productId @access Private */
export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  new ApiResponse(200, 'Item removed from cart', await buildCartSummary(cart)).send(res);
});

/** @route POST /api/cart/coupon @access Private */
export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase(), isActive: true });
  if (!coupon || coupon.expiresAt < new Date()) {
    throw ApiError.badRequest('Invalid or expired coupon code');
  }

  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = coupon.code;
  await cart.save();
  new ApiResponse(200, 'Coupon applied', await buildCartSummary(cart)).send(res);
});

/** @route DELETE /api/cart/coupon @access Private */
export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = null;
  await cart.save();
  new ApiResponse(200, 'Coupon removed', await buildCartSummary(cart)).send(res);
});

/** @route DELETE /api/cart @access Private */
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  new ApiResponse(200, 'Cart cleared', await buildCartSummary(cart)).send(res);
});

export { buildCartSummary, getOrCreateCart };
