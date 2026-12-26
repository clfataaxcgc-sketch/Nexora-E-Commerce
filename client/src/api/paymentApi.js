import axiosInstance from './axiosInstance';

export const createPaymentIntentRequest = () => axiosInstance.post('/payments/create-intent');
