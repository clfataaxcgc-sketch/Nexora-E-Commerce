import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * @route   GET /api/products
 * @access  Public
 * Supports pagination, sorting, category/brand filtering, price range,
 * and free-text search — the building blocks the frontend product
 * list page needs for Phase 1.
 */
export const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  const filter = { isActive: true };

  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand) filter.brand = req.query.brand;

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }

  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  const sortMap = {
    newest: '-createdAt',
    priceAsc: 'price',
    priceDesc: '-price',
    rating: '-ratingsAverage',
  };
  const sort = sortMap[req.query.sort] || '-createdAt';

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  new ApiResponse(200, 'Products fetched successfully', {
    products,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit,
    },
  }).send(res);
});

/**
 * @route   GET /api/products/:idOrSlug
 * @access  Public
 * Accepts either a Mongo ObjectId or a slug so product detail pages
 * can use clean URLs.
 */
export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);

  const product = await Product.findOne(
    isObjectId ? { _id: idOrSlug } : { slug: idOrSlug }
  );

  if (!product || !product.isActive) {
    throw ApiError.notFound('Product not found');
  }

  new ApiResponse(200, 'Product fetched successfully', { product }).send(res);
});

/**
 * @route   POST /api/products
 * @access  Private/Admin
 */
export const createProduct = asyncHandler(async (req, res) => {
  const { sku } = req.body;

  const existing = await Product.findOne({ sku: sku.toUpperCase() });
  if (existing) {
    throw ApiError.conflict('A product with this SKU already exists');
  }

  const product = await Product.create({
    ...req.body,
    createdBy: req.user._id,
  });

  new ApiResponse(201, 'Product created successfully', { product }).send(res);
});

/**
 * @route   PATCH /api/products/:id
 * @access  Private/Admin
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');

  if (req.body.sku && req.body.sku.toUpperCase() !== product.sku) {
    const existing = await Product.findOne({ sku: req.body.sku.toUpperCase() });
    if (existing) throw ApiError.conflict('A product with this SKU already exists');
  }

  Object.assign(product, req.body);
  await product.save();

  new ApiResponse(200, 'Product updated successfully', { product }).send(res);
});

/**
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 * Soft delete — keeps the record (and its order history references)
 * but hides it from customer-facing listings.
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) throw ApiError.notFound('Product not found');
  new ApiResponse(200, 'Product removed successfully').send(res);
});

/**
 * @route   GET /api/products/admin/all
 * @access  Private/Admin
 * Same as getProducts but includes inactive/out-of-stock items, for
 * the admin inventory table.
 */
export const getAdminProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const [products, total] = await Promise.all([
    Product.find()
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(),
  ]);

  new ApiResponse(200, 'Products fetched successfully', {
    products,
    pagination: { total, page, pages: Math.ceil(total / limit) || 1, limit },
  }).send(res);
});
