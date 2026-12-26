import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Runs after an array of express-validator checks. Collects any
 * validation failures and throws a single 400 ApiError with the
 * full list of field-level messages.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => e.msg);
    throw ApiError.badRequest('Validation failed', formatted);
  }

  next();
};

export default validate;
