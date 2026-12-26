import axiosInstance from './axiosInstance';

export const getProductReviewsRequest = (productId) =>
  axiosInstance.get(`/products/${productId}/reviews`);
export const createReviewRequest = (productId, payload) =>
  axiosInstance.post(`/products/${productId}/reviews`, payload);
export const deleteReviewRequest = (productId, reviewId) =>
  axiosInstance.delete(`/products/${productId}/reviews/${reviewId}`);
