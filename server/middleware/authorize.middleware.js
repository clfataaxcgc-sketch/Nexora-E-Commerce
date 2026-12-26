import ApiError from '../utils/ApiError.js';

/**
 * Restricts a route to the given list of roles. Must run after
 * `protect`, since it relies on req.user having already been set.
 *
 * Usage: router.post('/products', protect, authorize('admin'), createProduct)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw ApiError.unauthorized('Not authorized, please log in');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError.forbidden(
        `Role '${req.user.role}' is not permitted to perform this action`
      );
    }

    next();
  };
};

export default authorize;
