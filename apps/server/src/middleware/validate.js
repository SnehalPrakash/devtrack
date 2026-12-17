import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

/**
 * Validates that each named route parameter is a valid MongoDB ObjectId.
 */
export function validateObjectIdParams(...paramNames) {
  return (req, _res, next) => {
    const details = [];
    for (const name of paramNames) {
      const value = req.params[name];
      if (!mongoose.Types.ObjectId.isValid(value)) {
        details.push({ field: name, message: `Invalid ${name} identifier` });
      }
    }
    if (details.length > 0) {
      return next(ApiError.badRequest('Invalid route parameter', details, 'VALIDATION_ERROR'));
    }
    return next();
  };
}

/**
 * Runs a validator function against req[source] ('body' or 'query') and replaces
 * req[source] with the sanitized/normalized value on success.
 */
export function validateRequest(validatorFn, source = 'body') {
  return (req, _res, next) => {
    const result = validatorFn(req[source] || {});
    if (!result.valid) {
      return next(
        ApiError.badRequest('Request validation failed', result.errors, 'VALIDATION_ERROR')
      );
    }
    req[source] = result.value;
    return next();
  };
}
