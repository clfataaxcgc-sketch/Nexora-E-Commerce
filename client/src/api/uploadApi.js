import axiosInstance from './axiosInstance';

/**
 * Uploads product images to Cloudinary via the backend. Requires real
 * CLOUDINARY_* credentials in server/.env — otherwise this rejects
 * with a Cloudinary auth error, surfaced to the admin as a toast.
 */
export const uploadProductImagesRequest = (files) => {
  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append('images', file));
  return axiosInstance.post('/uploads/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
