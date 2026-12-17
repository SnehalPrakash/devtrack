import * as issueService from '../services/issue.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listProjectIssues = asyncHandler(async (req, res) => {
  const data = await issueService.listProjectIssues(req.params.projectId, req.user._id, req.query);
  return sendSuccess(res, 200, data);
});

export const createIssue = asyncHandler(async (req, res) => {
  const data = await issueService.createIssue(req.params.projectId, req.user._id, req.body);
  return sendSuccess(res, 201, data);
});

export const getIssue = asyncHandler(async (req, res) => {
  const data = await issueService.getIssueForMember(req.params.issueId, req.user._id);
  return sendSuccess(res, 200, data);
});

export const updateIssue = asyncHandler(async (req, res) => {
  const data = await issueService.updateIssue(req.params.issueId, req.user._id, req.body);
  return sendSuccess(res, 200, data);
});

export const deleteIssue = asyncHandler(async (req, res) => {
  const data = await issueService.deleteIssue(req.params.issueId, req.user._id);
  return sendSuccess(res, 200, data);
});
