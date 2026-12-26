import axiosInstance from './axiosInstance';

export const getCouponsRequest = () => axiosInstance.get('/coupons');
export const createCouponRequest = (payload) => axiosInstance.post('/coupons', payload);
export const deleteCouponRequest = (id) => axiosInstance.delete(`/coupons/${id}`);
