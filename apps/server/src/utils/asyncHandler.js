/**
 * Wraps an async Express route handler and forwards rejected promises to next().
 * @param {Function} fn - Async Express handler (req, res, next).
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
