import axiosInstance from './axiosInstance';

export const getUsersRequest = (params) => axiosInstance.get('/users', { params });
export const updateUserRoleRequest = (id, role) => axiosInstance.patch(`/users/${id}/role`, { role });
export const toggleUserStatusRequest = (id) => axiosInstance.patch(`/users/${id}/status`);
