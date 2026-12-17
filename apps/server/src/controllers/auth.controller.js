import * as authService from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const register = asyncHandler(async (req, res) => {
  const data = await authService.registerUser(req.body);
  return sendSuccess(res, 201, data);
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.loginUser(req.body);
  return sendSuccess(res, 200, data);
});

export const getMe = asyncHandler(async (req, res) => {
  const data = authService.getCurrentUser(req.user);
  return sendSuccess(res, 200, data);
});
