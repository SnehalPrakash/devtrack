import * as dashboardService from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardSummary(req.user._id);
  return sendSuccess(res, 200, data);
});
