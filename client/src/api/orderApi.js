import axiosInstance from './axiosInstance';

export const createOrderRequest = (payload) => axiosInstance.post('/orders', payload);
export const getMyOrdersRequest = () => axiosInstance.get('/orders/mine');
export const getOrderRequest = (id) => axiosInstance.get(`/orders/${id}`);
export const cancelOrderRequest = (id) => axiosInstance.patch(`/orders/${id}/cancel`);

// Admin
export const getAllOrdersRequest = (params) => axiosInstance.get('/orders', { params });
export const updateOrderStatusRequest = (id, status) =>
  axiosInstance.patch(`/orders/${id}/status`, { status });
