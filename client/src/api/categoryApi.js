import axiosInstance from './axiosInstance';

export const getCategoriesRequest = () => axiosInstance.get('/categories');
export const createCategoryRequest = (payload) => axiosInstance.post('/categories', payload);
export const deleteCategoryRequest = (id) => axiosInstance.delete(`/categories/${id}`);
