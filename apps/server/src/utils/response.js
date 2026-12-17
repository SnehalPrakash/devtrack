/**
 * Sends a standardized success JSON payload per _shared/API_CONTRACT.md.
 */
export function sendSuccess(res, statusCode, data) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}
