import * as commentService from '../services/comment.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listIssueComments = asyncHandler(async (req, res) => {
  const data = await commentService.listIssueComments(req.params.issueId, req.user._id);
  return sendSuccess(res, 200, data);
});

export const createComment = asyncHandler(async (req, res) => {
  const data = await commentService.createComment(req.params.issueId, req.user._id, req.body);
  return sendSuccess(res, 201, data);
});

export const deleteComment = asyncHandler(async (req, res) => {
  const data = await commentService.deleteComment(req.params.commentId, req.user._id);
  return sendSuccess(res, 200, data);
});
