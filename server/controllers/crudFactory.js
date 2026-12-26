import asyncHandler from 'express-async-handler';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Builds a standard set of list/get/create/update/delete handlers for a
 * simple Mongoose model. Used for Category and Brand, which are plain
 * admin-managed lookup tables with no special business logic.
 */
const createCrudController = (Model, resourceName, pluralName = `${resourceName}s`) => ({
  list: asyncHandler(async (req, res) => {
    const items = await Model.find({ isActive: true }).sort('name');
    new ApiResponse(200, `${pluralName} fetched successfully`, { [pluralName]: items }).send(res);
  }),

  getOne: asyncHandler(async (req, res) => {
    const item = await Model.findOne({ slug: req.params.slug, isActive: true });
    if (!item) throw ApiError.notFound(`${resourceName} not found`);
    new ApiResponse(200, `${resourceName} fetched successfully`, { [resourceName]: item }).send(res);
  }),

  create: asyncHandler(async (req, res) => {
    const existing = await Model.findOne({ name: req.body.name });
    if (existing) throw ApiError.conflict(`A ${resourceName} with this name already exists`);
    const item = await Model.create(req.body);
    new ApiResponse(201, `${resourceName} created successfully`, { [resourceName]: item }).send(res);
  }),

  update: asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) throw ApiError.notFound(`${resourceName} not found`);
    new ApiResponse(200, `${resourceName} updated successfully`, { [resourceName]: item }).send(res);
  }),

  remove: asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!item) throw ApiError.notFound(`${resourceName} not found`);
    new ApiResponse(200, `${resourceName} removed successfully`).send(res);
  }),
});

export default createCrudController;
