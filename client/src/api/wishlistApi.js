import axiosInstance from './axiosInstance';

export const getWishlistRequest = () => axiosInstance.get('/wishlist');
export const addToWishlistRequest = (productId) => axiosInstance.post(`/wishlist/${productId}`);
export const removeFromWishlistRequest = (productId) => axiosInstance.delete(`/wishlist/${productId}`);
