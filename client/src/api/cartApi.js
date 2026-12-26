import axiosInstance from './axiosInstance';

export const getCartRequest = () => axiosInstance.get('/cart');
export const addToCartRequest = (payload) => axiosInstance.post('/cart/items', payload);
export const updateCartItemRequest = (productId, payload) =>
  axiosInstance.patch(`/cart/items/${productId}`, payload);
export const removeCartItemRequest = (productId) => axiosInstance.delete(`/cart/items/${productId}`);
export const applyCouponRequest = (code) => axiosInstance.post('/cart/coupon', { code });
export const removeCouponRequest = () => axiosInstance.delete('/cart/coupon');
export const clearCartRequest = () => axiosInstance.delete('/cart');
