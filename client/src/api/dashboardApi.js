import axiosInstance from './axiosInstance';

export const getDashboardStatsRequest = () => axiosInstance.get('/dashboard/stats');
