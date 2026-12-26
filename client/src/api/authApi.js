import axiosInstance from './axiosInstance';

export const registerRequest = (payload) => axiosInstance.post('/auth/register', payload);

export const loginRequest = (payload) => axiosInstance.post('/auth/login', payload);

export const logoutRequest = () => axiosInstance.post('/auth/logout');

export const refreshRequest = () => axiosInstance.post('/auth/refresh');

export const getMeRequest = () => axiosInstance.get('/auth/me');
