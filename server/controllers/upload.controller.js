import asyncHandler from 'express-async-handler';
import cloudinary from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

const streamUpload = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });

/**
 * @route   POST /api/uploads/products
 * @access  Private/Admin
 * Accepts up to 6 images (multipart field name "images") and uploads
 * each to Cloudinary, returning the { url, publicId } pairs the
 * Product model's images array expects.
 *
 * Requires real CLOUDINARY_* credentials in .env — with placeholders
 * this call will fail with a Cloudinary auth error, by design.
 */
export const uploadProductImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('At least one image file is required');
  }

  const uploads = await Promise.all(
    req.files.map((file) => streamUpload(file.buffer, 'ecommerce/products'))
  );

  const images = uploads.map((result) => ({
    url: result.secure_url,
    publicId: result.public_id,
  }));

  new ApiResponse(200, 'Images uploaded successfully', { images }).send(res);
});
