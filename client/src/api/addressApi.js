import axiosInstance from './axiosInstance';

export const getAddressesRequest = () => axiosInstance.get('/addresses');
export const createAddressRequest = (payload) => axiosInstance.post('/addresses', payload);
export const updateAddressRequest = (id, payload) => axiosInstance.patch(`/addresses/${id}`, payload);
export const deleteAddressRequest = (id) => axiosInstance.delete(`/addresses/${id}`);
