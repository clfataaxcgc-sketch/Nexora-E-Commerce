import axiosInstance from './axiosInstance';

export const getNotificationsRequest = () => axiosInstance.get('/notifications');
export const markNotificationReadRequest = (id) => axiosInstance.patch(`/notifications/${id}/read`);
export const markAllNotificationsReadRequest = () => axiosInstance.patch('/notifications/read-all');
