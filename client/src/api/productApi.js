import axiosInstance from './axiosInstance';

export const getProductsRequest = (params) => axiosInstance.get('/products', { params });

export const getProductRequest = (idOrSlug) => axiosInstance.get(`/products/${idOrSlug}`);

export const createProductRequest = (payload) => axiosInstance.post('/products', payload);

export const updateProductRequest = (id, payload) => axiosInstance.patch(`/products/${id}`, payload);

export const deleteProductRequest = (id) => axiosInstance.delete(`/products/${id}`);

export const getAdminProductsRequest = (params) => axiosInstance.get('/products/admin/all', { params });
